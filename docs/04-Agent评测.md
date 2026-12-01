# 查天气和修代码，各测什么？

假设用户说“帮我查北京天气”，面前有天气和日历两个工具。模型要选中天气函数，还要把城市填成北京。**BFCL 检查的就是模型打算调用哪个函数、传哪些参数。** 读一条失败记录时，先看题目提供了什么工具，再看原始回复和解析出的调用。

| 回复中发生了什么 | 这道题暴露了什么 |
| --- | --- |
| 调了日历函数 | 选错工具 |
| 调了天气函数，城市填上海 | 工具选对，参数填错 |
| 文字里说“查北京”，却没解析出调用 | 要检查模型回复的格式以及解析器收到的原文 |
| 用户要北京和上海，模型只查北京 | 漏掉一个调用 |

上面是说明读法的例子。这次实验计划用 AISBench 的 BFCL v3 跑三类题：simple 给一个工具，multiple 让模型从多个工具里选，parallel 要它给出多个可并行的调用。两组每类先取相同的 3 题，看整套流程能否正确判分。报告时分别写每类答对几题、实际评了几题。

![BFCL 三类任务的工具供给与预期调用](visuals/guide/tools.svg)

**读一条失败答卷。** 假设题目要求查北京和上海，原文有两次天气函数调用，评分明细只解析出一次。先对照调用列表与原文，检查第二次调用在哪一步消失。如果原文自己就少了上海，下一步才转向模型生成与输出上限。这条排查路径也适用于两组得分不同的同一道题。

## DeepSWE 为什么还需要一台能跑任务镜像的机器？

把题目换成“修好仓库里的一个 bug”。这次得给 agent 一个真实工作目录，让它读代码、改文件、运行测试，再由任务程序验收。**模型跑在哪里，和这个工作目录跑在哪里，可以分开。** 模型可以继续在 ARM 昇腾机上提供 API，另一台机器运行装有题目环境的容器。

本次查到的 AISBench DeepSWE 预构建镜像标注为 x86_64，这个架构要求落在运行任务容器的机器上。已有 ARM 环境可以先测上述 BFCL，也可以针对多步任务查看提供 aarch64 镜像的 Terminal-Bench 2.0。多步任务要同时记下 agent、任务镜像、题目、步数上限和超时；环境启动失败也要单列。[AISBench 环境与架构支持表](https://ais-bench-benchmark.readthedocs.io/en/latest/base_tutorials/scenes_intro/agent_benchmark.html)

![DeepSWE 的模型服务与任务容器分工](visuals/guide/hosts.svg)

<details>
<summary>运行 BFCL 小样本时展开</summary>

在本仓库根目录先执行 `export BFCL_CONFIG_DIR="$PWD/configs"`。将 `AISBENCH_SRC` 指向 AISBench 源码，`BFCL_AISBENCH_BIN` 指向装有 BFCL 依赖的 ais_bench 可执行文件，`BFCL_OUT` 指向新的绝对输出路径。这份配置设了 `returns_tool_calls=False`，从回复文本中解析函数调用。[模型配置](../configs/models/bfcl_prompt_chat.py)

~~~bash
cd "$AISBENCH_SRC"
"$BFCL_AISBENCH_BIN" --config-dir "$BFCL_CONFIG_DIR" --models bfcl_prompt_chat \
  --datasets BFCL_gen_simple --host-ip 127.0.0.1 --host-port 8000 --model-name dsv41 \
  --num-prompts 3 --num-warmups 0 --batch-size 3 --max-num-workers 1 --max-out-len 512 \
  --generation-kwargs '{"temperature":0,"top_p":1,"chat_template_kwargs":{"thinking_mode":"chat"}}' \
  --dump-eval-details --work-dir "$BFCL_OUT"
~~~

另外两类分别使用 `BFCL_gen_multiple`、`BFCL_gen_parallel`，每次换新的输出目录。原生和 HiF4 保持相同题号、thinking_mode 和 512-token 输出预算。实验目录已有 `bfcl-pilot.sh`；分数从 evaluator 的逐题结果读取。

</details>
