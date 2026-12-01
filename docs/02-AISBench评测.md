# 用 AISBench 跑精度

以 GPQA 为例：AISBench 读取题干和四个选项，按模板要求模型在最后输出 `Answer: B` 这样的答案。数据集后处理取最后一个符合格式的选项，评分器把它与标准答案比较。最终准确率为答对数除以参与评分的题数。

## 跑一道题

服务启动后，在能访问服务的容器里执行。以下路径变量按本机部署填写；评测进程需要读到对应的数据集。

~~~bash
export AISBENCH_SRC=/path/to/experiment/src/aisbench
export AISBENCH_BIN=/path/to/experiment/aisbench-venv/bin/ais_bench
export MODEL_HOST=127.0.0.1 MODEL_PORT=8000 MODEL_NAME=dsv41
curl -fsS "http://${MODEL_HOST}:${MODEL_PORT}/v1/models"
# 从本仓库根目录运行
BATCH_SIZE=1 ./scripts/run-aisbench.sh gpqa results/try-gpqa 1
~~~

`--models vllm_api_general_chat` 选择聊天 API 客户端，`--model-name dsv41` 指定服务端已注册的模型名，`--datasets` 决定题库、模板和评分器。用 `--num-prompts 1` 可以先走通一题，`--num-warmups 0` 避免额外请求。脚本要求新输出目录，以保留每次实验。

## 三套题全量

正式 A/B 要逐题记录结束原因。本项目已有的审计代理默认监听 8001 并转发到 8000。示例在每套题期间启动一个代理，让每个数据集单独保留 http.jsonl。运行以下代码前，把 EXP_ROOT 设为含 audit_api.py 的实验目录，并确保本机这两个端口的用途与示例一致。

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
    MODEL_PORT=8001 ./scripts/run-aisbench.sh "$task" "$out/aisbench"
    kill "$proxy"
    wait "$proxy" || true
    trap - EXIT
  done
)
~~~

GPQA Diamond 应有 198 题，AIME 2026 有 30 题，MATH-500 有 500 题。两组固定权重来源、数据文件校验值、提示模板、采样设置、批量、上下文和输出上限。温度 0 也应保留逐题明细，便于解释变化。

## 读结果

- `predictions/` 保存模型回答。先读一题，看推理和最终答案是否完整。
- `results/` 下数据集 JSON 的 details 包含逐题参考答案和判分，`summary/` 包含汇总成绩。
- 代理写的 `http.jsonl` 记录提示词哈希、HTTP 状态、finish_reason、token 用量和 max_tokens。它独立于 AISBench 输出。
- 只有 HTTP 200 仍不足以证明答对。请求可能正常结束但答错，也可能触及长度上限。请求失败、返回截断和正常完成分别统计。

源码阅读顺序：先开 AISBench 的 `ais_bench/benchmark/configs/datasets/gpqa/gpqa_gen_0_shot_cot_chat_prompt.py` 看如何组题，再开 `ais_bench/benchmark/datasets/gpqa.py` 看 GPQA_Simple_Eval_postprocess 和 GPQAEvaluator.score。

## 跟一份答卷走完全程

第一次跑完一题，在**刚刚指定的输出目录**执行下面的命令。它列出这个 run 实际生成的路径，免去猜测 AISBench 中间那层时间戳目录。

~~~bash
find results/try-gpqa -type f \( -path '*/predictions/*' -o -path '*/results/*' -o -name command.txt \) | sort
~~~

1. 打开 command.txt，确认数据集、模型名、端口、题数上限和输出预算。这里能确认客户端请求了什么。原生 / HiF4 身份要再对服务启动配置。
2. 在 predictions 中读原始回答，记下最后一个符合模板的选项。在对应 results JSON 的 details 中找同一题，比较评分器提取值与参考选项。如果只跑了一题，总分就应与该题判分相符。
3. 要追问“为什么回答停在这里”，用上节的审计代理为该次运行保存 http.jsonl。直接请求 8000 的单题示例只保存 AISBench 产物。连续运行多题时按数据集和提示词标识关联记录，避免把请求返回的先后顺序当题号。

例如同一题的参考答案为 B，原始回答写“先考虑 A……最后得到 B。Answer: B”。若明细取到 B，这题应计对。若明细取到空值，先看最终答案的格式和提取函数；若原文中途断在“最后得到”，再到同一次请求看 finish_reason 与 token 用量。三种观察分别落在模型回答、答案提取和生成预算，下一步排查的位置也不同。这个例子用来说明读法，实际成绩以运行生成的明细为准。
