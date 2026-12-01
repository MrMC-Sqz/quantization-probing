# Agent 能力怎么测

普通问答评测比较模型答案与参考答案。工具调用评测还要检查模型是否选对函数、填对参数。软件工程任务则会让 agent 在任务环境里操作仓库并运行验证程序。这三种任务分别记录成绩。

## 当前 ARM 环境的 BFCL 小样本

采用 AISBench 的 BFCL v3 配置，覆盖 simple（单工具）、multiple（多个候选工具中选择）和 parallel（一个请求中并行调用）。实验方案先取每类相同的 3 道题，做原生 / 完整 HiF4 对照。样本用于检验链路，单独报告每类题数。

已有实验目录提供 `bfcl-pilot.sh` 和 `bfcl-configs/models/bfcl_prompt_chat.py`。模型配置使用提示词模式（returns_tool_calls=False），从回复内容解析函数调用。下例展示其中一类；请将 BFCL_CONFIG_DIR 设为包含 models 子目录的配置根目录，本仓库提供了同一份配置，可在仓库根目录执行 `export BFCL_CONFIG_DIR="$PWD/configs"`。BFCL_AISBENCH_BIN 指向安装了 BFCL 依赖的 ais_bench 命令，BFCL_OUT 指向新的结果目录。

~~~bash
cd "$AISBENCH_SRC"
"$BFCL_AISBENCH_BIN" --config-dir "$BFCL_CONFIG_DIR" --models bfcl_prompt_chat \
  --datasets BFCL_gen_simple --host-ip 127.0.0.1 --host-port 8000 --model-name dsv41 \
  --num-prompts 3 --num-warmups 0 --batch-size 3 --max-num-workers 1 --max-out-len 512 \
  --generation-kwargs '{"temperature":0,"top_p":1,"chat_template_kwargs":{"thinking_mode":"chat"}}' \
  --dump-eval-details --work-dir "$BFCL_OUT"
~~~

其余两类分别替换成 BFCL_gen_multiple、BFCL_gen_parallel，并使用新的输出目录。两组沿用相同 thinking_mode、题号和 512-token 预算。建好配置或取得 HTTP 200 都不能替代 evaluator 的逐题结果；本手册不提供未经核实的 BFCL 得分。

## 需要多步任务时

AISBench 的 DeepSWE 预构建任务镜像标注为 x86_64。模型可以继续在 ARM 昇腾机上服务，x86 评测端通过 API 访问它。现有 ARM 机器也可考虑官方提供 aarch64 任务镜像的 Terminal-Bench 2.0。两组需使用相同的 agent、镜像、任务集合、步数和时间预算，单列环境失败及超时。[AISBench Agent 环境与架构支持表](https://ais-bench-benchmark.readthedocs.io/en/latest/base_tutorials/scenes_intro/agent_benchmark.html)
