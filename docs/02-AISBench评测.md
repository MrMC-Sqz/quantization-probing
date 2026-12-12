# 用 AISBench 发一道题，再看它为什么得这个分

假设一道选择题的标准答案是 B。模型写了一大段推理，最后一句是 `Answer: B`。AISBench 发出题目，收到整段文字，按这套 GPQA 配置提取最后一个符合格式的选项，再和标准答案比。**评分器看到的那个字母，决定了这一题得几分。**

![GPQA 的模型原话、答案提取与评分](visuals/guide/score.svg)

第一次见 AISBench，可以把一次评测拆成三个角色：模型服务接收提示词并生成文本；评测客户端负责发题、收答卷；评分器从答卷提取可比较的答案。沿图找一下参考答案 B 在哪一步参与比较。服务器成功返回一段文字，只完成了中间一步。

## 先跑这一题

模型服务先启动。在能访问服务、也能读到题库的环境中，从本仓库根目录执行。把前两个路径换成已有实验里的实际位置。

~~~bash
export AISBENCH_SRC=/path/to/experiment/src/aisbench
export AISBENCH_BIN=/path/to/experiment/aisbench-venv/bin/ais_bench
export MODEL_HOST=127.0.0.1 MODEL_PORT=8000 MODEL_NAME=dsv41
curl -fsS "http://${MODEL_HOST}:${MODEL_PORT}/v1/models"
# 从本仓库根目录运行
BATCH_SIZE=1 ./scripts/run-aisbench.sh gpqa results/try-gpqa 1
~~~

第一条 curl 的返回里应当能找到服务名 `dsv41`。最后一条命令里的 `gpqa` 选题库、提示模板和评分器；末尾的 `1` 只发一道题。脚本通过聊天接口访问服务，把实际命令和日志保存在新的输出目录。服务到底是原生还是 HiF4，看[服务启动开关](01-建立对照.md)。[运行脚本](../scripts/run-aisbench.sh)

![怎样从一次请求追到逐题得分？](visuals/figures/records.svg)

## 答错了，先读哪份文件？

仍在仓库根目录运行下面的命令，就能找到刚才那一道题的文件。

~~~bash
find results/try-gpqa -type f \( -path '*/predictions/*' -o -path '*/results/*' -o -name command.txt \) | sort
~~~

先在 `predictions/` 读模型原话，再打开 `results/` 下评分 JSON 的 `details`，对照同一题的提取结果、参考选项和判分。还是那道答案为 B 的题，下面三种情况都值得分开看：

| 模型最后写了什么 | 下一步看哪里 |
| --- | --- |
| `Answer: A` | 明细也取到 A、参考是 B，这题就是模型选错了 |
| `Answer: B` | 明细若没取到 B，检查这道题的输出格式和提取函数 |
| “所以我最后选择……” | 看服务记录的 `finish_reason`。如果是 `length`，模型用完了这次允许生成的 token，可能还没来得及写最后一行 |

![同一道题判错后，沿三种答卷分别查看证据](visuals/guide/diagnose.svg)

这解释了为什么要保存原文。HTTP 200 只说明收到了响应。模型有没有答完、评分器取到了什么、答案对不对，还要分别看。直连 8000 的单题命令保存 AISBench 结果；下面的代理会额外记录 HTTP 状态、提示词哈希、结束原因、token 用量和输出上限。

<details>
<summary>开始全量评测时，展开三套题的命令</summary>

GPQA Diamond 有 198 题，AIME 2026 有 30 题，MATH-500 有 500 题。原生和 HiF4 使用相同的题库文件、模板、采样设置、批量、上下文及输出上限。每组各留一份逐题结果和数据文件校验值。

沿用单题示例的环境变量，从仓库根目录执行。去掉末尾的题数参数即可跑全量。先确认 8000 端口对应原生服务。换到 HiF4 服务后，将 `PHASE` 改为 `hif4` 再运行。这个变量只决定输出目录，服务配置由启动命令决定。

~~~bash
(
  set -eu
  PHASE=baseline
  export MAX_OUT_LEN=16384 BATCH_SIZE=4
  for task in gpqa aime math500; do
    ./scripts/run-aisbench.sh "$task" "results/16k/$PHASE/$task/aisbench"
  done
)
~~~

脚本会拒绝复用已有输出目录。直接请求模型服务能保留预测与评分明细，但不会生成下面的 HTTP 记录。需要核对原始请求时，在首轮开始前就选用代理方案。

**可选的请求记录方案。** 以下命令依赖原实验环境的 `audit_api.py`，仓库未收录该脚本。在本仓库根目录用 Bash 运行，服务监听 8000，并给代理留出 8001。每套题单独生成一份 `http.jsonl`。切到另一组时，先切换服务，再改 `PHASE` 作为输出目录名。

~~~bash
export EXP_ROOT=/path/to/experiment
export PHASE=baseline  # 切到完整 HiF4 服务后改为 hif4
(
  set -eu
  for task in gpqa aime math500; do
    out="results/16k/$PHASE/$task"
    mkdir -p "$out"
    test ! -e "$out/http.jsonl"
    python3 "$EXP_ROOT/audit_api.py" "$out/http.jsonl" > "$out/proxy.log" 2>&1 &
    proxy=$!
    trap 'kill "$proxy" 2>/dev/null || true' EXIT
    for _ in {1..10}; do
      curl -fsS http://127.0.0.1:8001/v1/models >/dev/null 2>&1 && break
      sleep 1
    done
    kill -0 "$proxy"
    curl -fsS http://127.0.0.1:8001/v1/models >/dev/null
    MODEL_HOST=127.0.0.1 MODEL_PORT=8001 MAX_OUT_LEN=16384 BATCH_SIZE=4 ./scripts/run-aisbench.sh "$task" "$out/aisbench"
    kill "$proxy"
    wait "$proxy" || true
    trap - EXIT
  done
)
~~~

`command.txt` 保存客户端参数，`summary/` 是汇总成绩。把请求和答卷对应起来时，看题号和提示词哈希；并发时返回顺序可能变化。想核对 GPQA 的判分细节，在 AISBench 源目录中查看组题文件 `ais_bench/benchmark/configs/datasets/gpqa/gpqa_gen_0_shot_cot_chat_prompt.py`，以及 `ais_bench/benchmark/datasets/gpqa.py` 里的 `GPQA_Simple_Eval_postprocess` 和 `GPQAEvaluator.score`。

</details>

只要任一组有题没写完，接着看[哪些题该给双方再答一次](03-成对补测.md)。
