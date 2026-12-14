const passages = [
 [
  "index.html#",
  "阅读路线",
  "量化穿刺"
 ],
 [
  "index.html#",
  "阅读路线",
  "在 DeepSeek-V4.1-Flash-1017 上，从一次点积走到两组可配对的答卷。 先找出路由专家和 Indexer 各自改动的数值，再用相同的题目检查这些改动对答案的影响。"
 ],
 [
  "index.html#从哪里开始",
  "阅读路线",
  "从哪里开始"
 ],
 [
  "index.html#从哪里开始",
  "阅读路线",
  "只有普通电脑　从一个 token读起，先手算点积，再用 CPU 算例核对四种权重和激活组合。"
 ],
 [
  "index.html#从哪里开始",
  "阅读路线",
  "已有四卡推理环境　打开从插件到配对答卷，完成插件接入、回放、服务启动、发题和补测。还缺容器或模型目录时，先做环境准备。"
 ],
 [
  "index.html#从哪里开始",
  "阅读路线",
  "想自己写实现　先读两次投影的源码，再手写离线加载与前向，最后尝试只改 down 的输入。"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "先选要比较的两组"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "打开模型结构图，找到注意力里的 Indexer 和 MoE 里的路由专家。默认与 native 对照。验证在线和离线是否等价时，直接比较两条 HiF4 路径。"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "想回答的问题"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "配方"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "要检查的变化"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "专家数值格式改变后，哪些题的判分变化？"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "expert-offline"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "w13 和 w2 的权重及各自输入都按 HiF4 舍入"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "把权重转换提前，结果还能对齐吗？"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "expert-online 对 expert-offline"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "用同一专家、同一输入回放，比较两次投影输出"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "只改历史位置的选择会怎样？"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "indexer"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "改 Indexer 的 Q 与缓存 K，保留原生专家"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "两处一起改会怎样？"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "joint"
 ],
 [
  "index.html#先选要比较的两组",
  "阅读路线",
  "离线专家与 Indexer 同时开启，单独报告联合影响"
 ],
 [
  "index.html#做完怎样验收",
  "阅读路线",
  "做完怎样验收"
 ],
 [
  "index.html#做完怎样验收",
  "阅读路线",
  "核对运行配置。 保存两组启动参数、模型版本和分支日志。按建立对照查清服务实际执行了哪些分支。"
 ],
 [
  "index.html#做完怎样验收",
  "阅读路线",
  "核对数值。 按离线权重检查分片，再比较抽样专家的输出。文件校验、投影数值和模型答题表现分别记录。"
 ],
 [
  "index.html#做完怎样验收",
  "阅读路线",
  "核对答卷。 按单题判分把原文、提取答案和标准答案对齐。遇到截断时按成对补测处理，分别列出变对与变错的题号。"
 ],
 [
  "index.html#延伸练习",
  "阅读路线",
  "延伸练习"
 ],
 [
  "index.html#延伸练习",
  "阅读路线",
  "四卡容量与算子 · 主机缓存 · NPU 局部图 · Agent 评测"
 ],
 [
  "workflow.html#",
  "从插件到配对答卷",
  "从干净插件到两组可配对的答卷"
 ],
 [
  "workflow.html#",
  "从插件到配对答卷",
  "本章用 DeepSeek-V4.1-Flash-1017 对比 native 和 joint。先看模型结构图，找到两个要改的位置。只研究专家时，把第二组换成 expert-offline。"
 ],
 [
  "workflow.html#",
  "从插件到配对答卷",
  "普通电脑　准备 PyTorch 和 pytest，从仓库根目录完成第一节。"
 ],
 [
  "workflow.html#",
  "从插件到配对答卷",
  "Linux 四卡环境　先按环境准备取得模型、插件和题库。回到本章后，用下方命令启动服务，两个启动入口选一个即可。"
 ],
 [
  "workflow.html#",
  "从插件到配对答卷",
  "运行顺序　准备插件 → 回放专家 → 检查 Indexer → 分组发题。每组在终端 A 启动服务，在终端 B 冒烟并采集答卷，结束后再停掉 A。"
 ],
 [
  "workflow.html#第一次动手先让一次乘法产生可预测的变化",
  "从插件到配对答卷",
  "第一次动手，先让一次乘法产生可预测的变化"
 ],
 [
  "workflow.html#第一次动手先让一次乘法产生可预测的变化",
  "从插件到配对答卷",
  "PYTHONPATH=implementation/vllm-ascend python examples/one_projection.py\nPYTHONPATH=implementation/vllm-ascend python -m pytest -q \\\n  implementation/vllm-ascend/tests/ut/quantization/test_hif4_fake_quant.py"
 ],
 [
  "workflow.html#第一次动手先让一次乘法产生可预测的变化",
  "从插件到配对答卷",
  "跟着 CPU 算例 看一行输入。激活是 [7, 1.5, 0, …]，解码后的专家权重是 [6, 1.5, 0, …]。先算两项乘积之和，得到 44.25。给激活做 HiF4 舍入后得到 [7, 2]，给权重舍入得到 [6.125, 1.75]。两行各自计算分块尺度，因此同一个 1.5 落到不同的刻度。程序依次打印原值、只改 W、只改 A、两边都改的结果，应为 44.25、45.5、45.0、46.5。最后一个数包括 BF16 写回的舍入。这个脚本给接下来写的插件提供一个可以独立验算的答案。"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "专家应该改哪里"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "一行 token 隐藏状态\n  → Router 选中专家，框架将 token 分发到本地专家槽\n  → x[5120]      → HiF4(x) × HiF4(w13) → gate[2304] 和 up[2304]\n  → 框架执行门控 → 得到这次新产生的 h[2304]，按分支乘入路由系数\n  → h[2304]      → HiF4(h) × HiF4(w2)  → 输出[5120]\n  → 框架合并专家输出"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "顺序决定了改动位置。第一次乘法开始时还没有 h，所以第二处激活舍入要放在 down 的乘法入口。上图的乘号表示线性投影；在线参考把舍入后的数放在 BF16 张量里执行 F.linear。本例测的是从发布的 MXFP4 专家权重出发，替换权重和激活数值格式后，模型答题如何变化。"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "自己写的顺序"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在干净源码里找什么"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "要写出的行为"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "1. 给目标层选方法"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在 quantization/configs/fp8_config.py 找 ds_w4a8_moe"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在 FP4 路由专家分支读取默认关闭的 enable_dsv41_hif4_routed_w4a4，打开时返回包装了新类的 AscendFusedMoEMethod。完整分派"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "2. 接管两个乘法入口"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在 ops/fused_moe/moe_mlp.py 找 apply_gmm1 和 apply_gmm2"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "新类沿用 BF16 分发，清空融合激活集合，让框架依次调用 w13、门控、可选系数、w2。两次投影传不同的输入和权重名。专家方法"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "3. 写单个专家，再写分组"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在 grouped_linear 看一段 token 对应哪个本地槽"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "激活在本次投影入口舍入一次。按专家段取出原打包权重和尺度，解码 MXFP4，再舍入为 HiF4，完成线性投影。收到零行的专家直接跳过。解码与分组乘法"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "4. 把静态权重移到离线阶段"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在专家方法找 process_weights_after_loading"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "转换时保存新编码和尺度。加载时用全局专家号读取，用本地槽号安装，前向只展开命中的权重。同一专家每次输入的激活仍要现场舍入。打包 · 加载与展开"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "没有完整插件时，先按四卡实操第 2 步克隆仓库并切到指定提交，回到这里用 prepare 接入。若已按该章应用完整专家补丁，prepare 会检查已应用的部分并补齐 Indexer。两个终端都在 /work/course 设置下面的变量，只需在终端 A 执行一次 prepare。"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "想练习手写，打开从上游接口写出加载和前向。要得到可对照的完整实现，在实验插件副本上执行下面的命令。prepare 将专家补丁、Indexer 补丁和新模块应用到指定 checkout；同一份实现可以重复检查。用 git diff 看已有文件的改动，用 git status --short 找新增文件。"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "export COURSE=\"$PWD\"\nexport PLUGIN=/work/vllm-ascend\nexport MODEL=/model\nexport PACKED=/packed\nexport RUNS=/work/hif4-runs\nexport KIT=\"$COURSE/implementation/offline_hif4\"\nexport JOINT=\"$COURSE/implementation/joint_hif4\"\npython scripts/probe.py prepare \"$PLUGIN\"\ngit -C \"$PLUGIN\" status --short\nexport PYTHONPATH=\"$PLUGIN${PYTHONPATH:+:$PYTHONPATH}\"\nexport ASCEND_RT_VISIBLE_DEVICES=0,1,2,3"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "在已有的 A5 推理 Python 环境中，python 应能导入 torch_npu 和配套 vLLM；完整插件还要能找到对应的编译产物。单专家回放使用模型自带的 inference/convert.py 作为原格式解码对照，并用固定输入分别试四种 W/A 组合。"
 ],
 [
  "workflow.html#专家应该改哪里",
  "从插件到配对答卷",
  "python implementation/validation/validate_routed_hif4.py --model \"$MODEL\" --device npu"
 ],
 [
  "workflow.html#先准备离线权重并回放",
  "从插件到配对答卷",
  "先准备离线权重并回放"
 ],
 [
  "workflow.html#先准备离线权重并回放",
  "从插件到配对答卷",
  "已有离线包时跳过转换。若容器按四卡实操只读挂载了 /packed，先回宿主机完成第 3 步转换和校验，再回容器执行回放。若使用可写的独立输出目录并预留约 306 GB 和临时空间，可在 Linux 环境直接运行以下转换命令。"
 ],
 [
  "workflow.html#先准备离线权重并回放",
  "从插件到配对答卷",
  "g++ -std=c++17 -O3 -march=native -shared -fPIC -pthread \"$KIT/pack.cpp\" -o \"$KIT/pack.so\"\npython \"$KIT/convert.py\" \"$MODEL\" \"$PACKED\" --library \"$KIT/pack.so\""
 ],
 [
  "workflow.html#先准备离线权重并回放",
  "从插件到配对答卷",
  "在推理环境确认四卡空闲，运行回放。"
 ],
 [
  "workflow.html#先准备离线权重并回放",
  "从插件到配对答卷",
  "python -m torch.distributed.run --standalone --nproc-per-node=4 \\\n  \"$KIT/verify_loading.py\" \"$MODEL\" \"$PACKED\""
 ],
 [
  "workflow.html#先准备离线权重并回放",
  "从插件到配对答卷",
  "验收时查每个 rank 的 both_projection_outputs_exact。脚本在第 0、20、39 层用真实权重核对在线重建、离线展开及两次投影，并故意打乱全局专家号与本地槽号的顺序。"
 ],
 [
  "workflow.html#indexer-多了一条跨-token-的数据流",
  "从插件到配对答卷",
  "Indexer 多了一条跨 token 的数据流"
 ],
 [
  "workflow.html#indexer-多了一条跨-token-的数据流",
  "从插件到配对答卷",
  "当前 Q → 投影、RoPE → HiF4 舍入 ─────────────┐\n历史 K → 归一化、RoPE → 按页写入 → 按请求页表读回 ─┴→ 打分 → 选历史位置 → 稀疏注意力"
 ],
 [
  "workflow.html#indexer-多了一条跨-token-的数据流",
  "从插件到配对答卷",
  "新模块里的 quantize_query 处理当前 Q。write_keys 将 128 维 K 写为 64 字节元素码和 8 字节元数据。read_keys 取回请求自己的物理页并展开，select 应用可见范围和候选块再选位置。对应的三个已有文件各承担一项责任：cache_config.py 分配正确的缓存宽度，indexer.py 切换 Q 和 K 的读写及选择路径，dsa_v41.py 在跨层使用时选择相应的缓存。Indexer 投影和主注意力缓存继续使用模型原配置。新增函数 · 三个文件的逐行改动"
 ],
 [
  "workflow.html#indexer-多了一条跨-token-的数据流",
  "从插件到配对答卷",
  "python \"$JOINT/check_indexer.py\"\npython \"$JOINT/check_native_scores.py\""
 ],
 [
  "workflow.html#indexer-多了一条跨-token-的数据流",
  "从插件到配对答卷",
  "第一个脚本检查分页乱序、无效槽位、因果掩码和候选过滤。第二个脚本给新旧评分路径相同的、原格式能精确表示的数，核对分数和所选位置。短提示可能使所有历史位置都落入 top-k，专门的选择测试可以覆盖真正需要排序的情况。"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "启动一组服务并检查日志"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "两个终端都进入仓库根目录，设置前面的路径变量和推理环境。终端 A 先启动原生组。加 --dry-run 可预览命令。每次启动使用新的运行目录。"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "python scripts/probe.py serve native --plugin \"$PLUGIN\" --model \"$MODEL\" \\\n  --context 65536 --run \"$RUNS/native\""
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "终端 B 用 tail -f \"$RUNS/native/serve.log\" 观察日志，就绪后按 Ctrl+C 退出跟踪。执行 python scripts/probe.py smoke \"$RUNS/native\"，检查 recipe.json、serve.log 和 smoke.json。冒烟会核对服务别名、分支标记和生成结果。保持 A 运行，先做下一节的原生组采集。"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "配方"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "专家"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "Indexer"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "核对项"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "native"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "原生 W4A8"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "原生"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "两处穿刺开关都关闭"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "expert-online"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "在线 HiF4"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "原生"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "日志出现 reference projection w13 和 w2"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "expert-offline"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "离线 HiF4"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "原生"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "加 --packed \"$PACKED\"，核对每个 rank 的 40 层加载记录"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "indexer"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "原生 W4A8"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "HiF4 Q/K"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "日志出现 Joint HiF4 indexer selection active"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "joint"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "离线 HiF4"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "HiF4 Q/K"
 ],
 [
  "workflow.html#启动一组服务并检查日志",
  "从插件到配对答卷",
  "加 --packed \"$PACKED\"，核对加载和 Indexer 两类标记"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "让两种配方答同一套题"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "先在每组服务通过冒烟后，用它自己的运行目录发题。在有 AISBench 和 GPQA Diamond 数据的客户端执行；客户端与服务共享回环地址。固定 AISBENCH_SRC、AISBENCH_BIN、数据、种子、上下文和预算。采样协议为 temperature=1、top_p=1，代理逐请求核验种子、输出预算并记录真实结束原因。"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "export AISBENCH_SRC=/work/aisbench\nexport AISBENCH_BIN=/work/bench-venv/bin/ais_bench\npython scripts/gpqa_probe.py run \"$RUNS/native\" \"$RUNS/native-one\" --questions 1\n# native 服务运行时采集原生组\npython scripts/gpqa_probe.py run \"$RUNS/native\" \"$RUNS/native-16k\" --seed 1024"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "原生组完成后在终端 A 按 Ctrl+C，确认端口和设备释放，再在 A 执行："
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "python scripts/probe.py serve joint --plugin \"$PLUGIN\" --model \"$MODEL\" \\\n  --packed \"$PACKED\" --context 65536 --run \"$RUNS/joint\""
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "在终端 B 等待服务就绪，检查联合组后发题："
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "python scripts/probe.py smoke \"$RUNS/joint\"\npython scripts/gpqa_probe.py run \"$RUNS/joint\" \"$RUNS/joint-16k\" --seed 1024\npython scripts/gpqa_probe.py compare \"$RUNS/native-16k\" \"$RUNS/joint-16k\" > \"$RUNS/fixed.json\""
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "比较程序用实际请求的提示哈希和评分器的标准答案配对。报告中的 newly_correct、newly_wrong 是以第一组为参照的题号，delta_pp 是第二组减第一组的百分点差。要归因到单个模块，把第二组分别换成 expert-offline 或 indexer。可将种子换成 2026，给各组使用新目录，分别报告同一种子下的差值，再取两轮均值。"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "若完整首轮的 retry_ids 非空，两组使用同一份清单。切回已停止的配方时，以相同参数启动一个新服务，将 serve --run 分别设为 \"$RUNS/native-retry-service\" 或 \"$RUNS/joint-retry-service\"，再对新的运行目录执行 smoke。下面两条 run 命令分别在对应服务运行期间执行。补测取原题表的行，复用原评分器；合并时再按提示、标准答案核验具体是哪道题。固定预算成绩仍保存在报告的 fixed 中。"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "python scripts/gpqa_probe.py run \"$RUNS/native-retry-service\" \"$RUNS/native-32k\" \\\n  --cap 32768 --retry-from \"$RUNS/fixed.json\"\npython scripts/gpqa_probe.py run \"$RUNS/joint-retry-service\" \"$RUNS/joint-32k\" \\\n  --cap 32768 --retry-from \"$RUNS/fixed.json\"\npython scripts/gpqa_probe.py compare \"$RUNS/native-16k\" \"$RUNS/joint-16k\" \\\n  --retries \"$RUNS/native-32k\" \"$RUNS/joint-32k\" > \"$RUNS/merged.json\""
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "完成采集后，在终端 A 用 Ctrl+C 停止自己的服务，确认端口和设备已释放。保留两组运行目录及比较文件。"
 ],
 [
  "workflow.html#让两种配方答同一套题",
  "从插件到配对答卷",
  "本仓另有固定 temperature=0 的 AISBench 单题脚本。做同一份成对报告时，两组都使用上面同一套采样入口。"
 ],
 [
  "intro.html#",
  "从 token 到专家",
  "从一句话，到专家里的一次乘法"
 ],
 [
  "intro.html#",
  "从 token 到专家",
  "模型收到“中国的首都是”这几个字，要算出接下来各个 token 的分数。token 是分词器使用的文字片段，可能是一个字，也可能更长。分词器给片段一个整数编号。编号适合查表，但两个编号相减并不能告诉模型两个词有多像。模型先用编号从词嵌入表取出一行数，再一层层更新它。这个案例中，一行有 5120 个数。"
 ],
 [
  "intro.html#",
  "从 token 到专家",
  "从 token ID 查到一行向量，经过前序网络，再进入路由专家"
 ],
 [
  "intro.html#",
  "从 token 到专家",
  "跟读图时先问“谁随这句话变化？” 查出的那行数经过前面各层，变成当前 token 的隐藏状态。在某一层里，把这次拿来计算的数据叫作激活（A）。模型训练后保存下来、供不同句子反复使用的参数叫作权重（W）。同一个 token 出现在不同上下文，进入专家的激活可以不同。模型推理时使用的那份专家权重可以相同。"
 ],
 [
  "intro.html#一次乘法怎样把一行数变成另一行",
  "从 token 到专家",
  "一次乘法怎样把一行数变成另一行？"
 ],
 [
  "intro.html#一次乘法怎样把一行数变成另一行",
  "从 token 到专家",
  "先把宽度从 5120 缩到 2。假设当前激活是 [7, 1.5]，某个输出位置的权重是 [6, 1.5]。对应位置相乘再相加，得到 7 × 6 + 1.5 × 1.5 = 44.25。这叫点积。换一行权重就能算出第二个输出。把许多行权重排在一起，就是矩阵；一次算出许多输出，就是这里说的线性投影。形状 [4608, 5120] 表示 4608 行权重，每行读取 5120 个输入，输出共 4608 个数。"
 ],
 [
  "intro.html#一次乘法怎样把一行数变成另一行",
  "从 token 到专家",
  "为什么同一个专家要乘两次？ MoE 是“混合专家”。Router 根据输入选择参与计算的专家。被选中的专家先从同一份输入算出两排数，叫 gate 和 up；门控用前一排调节后一排，合成一排新数。第二次投影 down 再把宽度变回 5120。请用手指沿图读一遍：第一次吃的是刚分来的 token，第二次吃的是门控刚算出的数。"
 ],
 [
  "intro.html#一次乘法怎样把一行数变成另一行",
  "从 token 到专家",
  "w13 从 5120 算出两排 2304，门控合成一排，再由 w2 投影回 5120"
 ],
 [
  "intro.html#量化究竟改了哪一个数",
  "从 token 到专家",
  "量化究竟改了哪一个数？"
 ],
 [
  "intro.html#量化究竟改了哪一个数",
  "从 token 到专家",
  "4 位最多能编码 16 种位模式。为了用有限的编码覆盖不同大小的数，会让一组数共用刻度。想象一把只能落在特定格点上的尺：格距是 1 时，1.5 正好在 1 和 2 的中间；本例的元素舍入规则会取 2。换一组邻居后，格距可以变成 0.875，于是离 1.5 最近的格点变成 1.75。这就是为什么读一种量化格式，要同时问“哪些数同组”“刻度怎么算”“正好在中间时选哪边”。"
 ],
 [
  "intro.html#量化究竟改了哪一个数",
  "从 token 到专家",
  "同一个 1.5 在两组刻度中的位置"
 ],
 [
  "intro.html#量化究竟改了哪一个数",
  "从 token 到专家",
  "在这个项目里，穿刺指选定计算位置，改变那里使用的数值表示，再看影响。W4A4 表示选定乘法的权重和激活都按 4 位格式处理。实验代码先按 HiF4 规则算出舍入值，再用 BF16（一种 16 位浮点格式）承载结果。例如 1.5 已经变成 2，写进 BF16 张量的就是 2。这种伪量化让我们能先研究数值影响。部署表中还会遇到 C，例如 KV cache 的 C8 描述留给后续 token 读取的缓存精度。"
 ],
 [
  "intro.html#用一行算式检验理解",
  "从 token 到专家",
  "用一行算式检验理解"
 ],
 [
  "intro.html#用一行算式检验理解",
  "从 token 到专家",
  "仍取开头的两行数。这次保持权重不动，只把激活中的 1.5 改成 2。纸上先写出新的点积，顺手标出哪一项保持了原值。"
 ],
 [
  "intro.html#用一行算式检验理解",
  "从 token 到专家",
  "第一项仍是 7 × 6 = 42；第二项从 1.5 × 1.5 = 2.25 变成 2 × 1.5 = 3。新输出是 45，增加了 0.75。如果算出了 46.5，回头检查是否把权重也换成了另一组数。接下来的 CPU 实验会把两侧的开关分别打开，并打印四种结果。"
 ],
 [
  "intro.html#用一行算式检验理解",
  "从 token 到专家",
  "下一课 · 用 CPU 观察同一个 1.5 的两种去向"
 ],
 [
  "cpu.html#",
  "在 CPU 上验算舍入",
  "同一个 1.5，为什么一边变成 2，另一边变成 1.75？"
 ],
 [
  "cpu.html#",
  "在 CPU 上验算舍入",
  "假设一个专家只算一道乘法题。它从当前 token 读到两个数 7、1.5，又从模型权重里读到 6、1.5。对应位置相乘，再把结果加起来："
 ],
 [
  "cpu.html#",
  "在 CPU 上验算舍入",
  "当前输入（激活）      7       1.5\n模型参数（权重）  ×   6   ×   1.5\n                    42   +   2.25  =  44.25"
 ],
 [
  "cpu.html#",
  "在 CPU 上验算舍入",
  "这就是一个点积。真实专家一次要算很多个点积，这里先盯住其中一个。为了沿用真实的分组方式，程序给每行留了 64 个位置，剩下 62 个都填零。"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "换用 HiF4 后，乘法看到了什么？"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "HiF4 能表示的数是离散的，两个刻度之间的值要舍入。先看激活里的 1.5。 这一行最大的数是 7，代码给前两个数算出的刻度间隔是 1。可选值有 0、1、2……。1.5 正好在 1 和 2 的中间，代码在这里选 2。"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "再看权重里的 1.5。 这次同组最大的数是 6，算出的间隔是 0.875。可选值变成 0、0.875、1.75……。离 1.5 最近的是 1.75。同一行的 6 也要舍入，落在第七个间隔处，变成 6.125。"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "同一横轴上，激活的 1.5 取 2，权重的 1.5 取 1.75"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "这就是这里的伪量化：先算出这些数用 HiF4 表示后会变成什么，再把得到的值交给浮点乘法。模型文件里仍可以存着原来的权重。"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "实际送给乘法的数"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "激活"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "权重"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "程序输出"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "都沿用原值"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "7、1.5"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "6、1.5"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "44.25"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "只换权重"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "7、1.5"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "6.125、1.75"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "45.5"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "只换激活"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "7、2"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "6、1.5"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "45.0"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "两边都换"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "7、2"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "6.125、1.75"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "46.5"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "如果你最后一行手算出了 46.375，你算对了。乘完后，程序要把结果写回 BF16；这个位置相邻的两个 BF16 数是 46.25 和 46.5，正中间取偶，写回的是 46.5。前面的 1.5 是在进入乘法前变的，这最后一步发生在保存乘法结果时。"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "一次点积先舍入输入，再将结果写回 BF16"
 ],
 [
  "cpu.html#换用-hif4-后乘法看到了什么",
  "在 CPU 上验算舍入",
  "为什么只改一边的误差不能直接相加？ 暂时忽略最后的 BF16 写回。设一个输入变了 Δx，一项权重变了 Δw，两者一起动时，乘积除了增加 x·Δw 和 w·Δx，还多出 Δx·Δw。本例第二项的交叉项就是 (2 − 1.5) × (1.75 − 1.5) = 0.125。先看这项，再看最后写回时的舍入，就能解释为什么要实际计算“两边都换”这一组。"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "在电脑上跑一遍"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "在仓库根目录运行。已有 PyTorch 环境可以直接执行最后一行。打开示例代码"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "python3.12 -m venv .venv\nsource .venv/bin/activate\npython -m pip install torch pytest\nPYTHONPATH=implementation/vllm-ascend python examples/one_projection.py"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "先看程序打印的两行输入，应该分别看到 [7.0, 2.0] 和 [6.125, 1.75]，再和表里的四个输出对照。只看最后的 46.5，你看不出误差是从哪边来的。"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "示例用一个字节 0x37 存前两个权重。先读低四位 7，查表得 6；再读高四位 3，查表得 1.5。每 32 个权重共用一个缩放字节，两组都取 127，对应倍率 1。把 0x37 换成 0x73，两个数就交换了位置。第一行参考点积应当变成 7 × 1.5 + 1.5 × 6 = 19.5。权重解码函数"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "MXFP4 编码、原有刻度与 HiF4 权重重建"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "HiF4 先给 64 个数算一个公共尺度 S，再给局部的 8 个、4 个数各算一个倍率。在本例的前两个位置，这两个倍率都是 2，间隔等于 S × 2 × 2 / 4。激活行的 S 为 1，权重行的 S 为 0.875。程序也用标量参考逐项检查了尾块、临界值和很小的数。尺度计算 · 对照单测"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "PYTHONPATH=implementation/vllm-ascend python -m pytest -q implementation/vllm-ascend/tests/ut/quantization/test_hif4_fake_quant.py"
 ],
 [
  "cpu.html#在电脑上跑一遍",
  "在 CPU 上验算舍入",
  "刚才我们只动了一次点积。真实模型里，一个专家先做 gate/up 投影，中间算出一组新数，再做 down 投影。接着看这两次乘法分别在哪里舍入。"
 ],
 [
  "precision.html#",
  "模型结构与量化位置",
  "DeepSeek-V4.1-Flash-1017 的两处量化位置"
 ],
 [
  "precision.html#",
  "模型结构与量化位置",
  "先看图中的两个问题。右下方紫色的 Indexer 要决定读哪些历史位置，右上方粉色的路由专家要决定怎样加工当前输入。图中显示的是 joint 配方。沿左下方 Token ID 向上读，虚线把一个解码层展开到右侧。"
 ],
 [
  "precision.html#",
  "模型结构与量化位置",
  "DeepSeek-V4.1-Flash-1017 的解码层、Indexer 与路由专家"
 ],
 [
  "precision.html#",
  "模型结构与量化位置",
  "切换五种配方 · 放大查看矢量图 · 下载 PNG"
 ],
 [
  "precision.html#从模块追到算子",
  "模型结构与量化位置",
  "从模块追到算子"
 ],
 [
  "precision.html#从模块追到算子",
  "模型结构与量化位置",
  "右上，路由专家。 apply_gmm1 和 apply_gmm2 分别传入 w13 和 w2，共用 _project → grouped_linear。在离线分支里，fake_quant_hif4_bf16 处理当前输入，expand 展开权重，F.linear 用两份 BF16 张量做投影。两次调用之间的 npu_swiglu 产生第二次投影的输入。"
 ],
 [
  "precision.html#从模块追到算子",
  "模型结构与量化位置",
  "右下，Indexer。 select 在需要排序时调用 scores，用 torch.mm 做点积，再逐头加权。过滤不可见位置后，best 用 torch.argsort 选出位置，交给主注意力。若可见位置都能选入且满足候选块条件，可以跳过打分。"
 ],
 [
  "precision.html#跟着一个-token-走过一层",
  "模型结构与量化位置",
  "跟着一个 token 走过一层"
 ],
 [
  "precision.html#跟着一个-token-走过一层",
  "模型结构与量化位置",
  "输入。 用 token ID 从词嵌入表取出 5,120 个 BF16 数，展开为多路残差。进入带 Engram 的层时，先融合查表结果。"
 ],
 [
  "precision.html#跟着一个-token-走过一层",
  "模型结构与量化位置",
  "注意力。 图中这一层使用压缩历史。Indexer 用当前查询 Q 与缓存的 K 打分，选出位置编号。主注意力按编号读取压缩 KV，同时使用滑动窗口内的 KV。不同层的职责由配置决定，有的层会复用前面层的缓存或索引结果。"
 ],
 [
  "precision.html#跟着一个-token-走过一层",
  "模型结构与量化位置",
  "混合专家。 按层配置，通过 token ID 查表或门控选出路由专家。每个选中的专家先做 w13，经门控再做 w2。共享专家也处理这个 token，两路结果合并后更新残差。"
 ],
 [
  "precision.html#跟着一个-token-走过一层",
  "模型结构与量化位置",
  "输出。 注意力和专家子层各有一对 hc_pre、hc_post，分别组合输入和写回结果。走完 40 层，hc_collapse 合并多路残差，经过归一化再计算词表分数。"
 ],
 [
  "precision.html#跟着一个-token-走过一层",
  "模型结构与量化位置",
  "层间缓存来源 · 解码层前向 · Engram 与末层输出"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "读懂 W、A、C"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "W 是固定权重，A 是本次计算的输入激活，C 是留给后续读取的缓存。数字表示元素位宽，括号中的格式决定数值怎样编码。"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "位置"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "原生"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "对应穿刺"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "路由专家"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "W4（MXFP4）与 A8（MXFP8）"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "W4A4（HiF4），用 BF16 承载舍入值做线性计算"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "Indexer"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "Q 与缓存 K 为 A4C4（MXFP4）"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "A4C4（HiF4），改变格式，位宽不变"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "主注意力缓存、共享专家"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "使用模型原生配置"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "五种配方都保留原配置"
 ],
 [
  "precision.html#读懂-wac",
  "模型结构与量化位置",
  "试着判断。 把 expert-offline 切成 joint 后，为什么 w13 的代码没变，收到的输入却可能不同？沿图回到注意力，检查选中的历史位置是否变化，再比较进入专家前的隐藏状态。"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "论文与交互算例"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "打开三级缩放与论文算例，可离线操作。论文原文链接需要联网。"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "64 元素块 · 调整一个离群值，观察三级刻度、4 位码值和重建误差。"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "分位数校准 · 切换最大值与 P90，检查通道缩放以及 W4A4 点积误差。"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "双路 GEMM · 将离群通道切换为高精度，观察两路点积如何合并。"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "64 元素块逐层细分为 8 元素组和 4 元素组"
 ],
 [
  "precision.html#论文与交互算例",
  "模型结构与量化位置",
  "第一次读论文，可以从一个可核对的问题切入。例如“若一个元素突然变大，哪些邻居的格距可能改变？”先在 64 元素块算例里只改一个峰值，记录它所在的 4 元素组、8 元素组和整块的刻度。再打开推理论文图 5 和附录 D，把三个观察值对应到公式。某一级刻度可能仍落在原来的格点，改变输入后也要实际检查。读实验表时则另记模型、量化范围、基准和指标，才能判断某个得分能否用于自己的比较。"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "论文索引"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "建议顺序"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "论文与版本"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "重点"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "数值格式与 LLM 推理"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "Unleashing Low-Bit Inference on Ascend NPUs"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "图 5 和附录 D 讲三级缩放。表 3、4、7、8 对照线性层、KV cache 和 attention 量化。"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "LLM 校准"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "Calibration of Large Model Quantization based on HiFloat4 Format"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "图 2 和算法 1–3 讲 HiGPTQ、HiAutoRound、HiFlatQuant。"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "Ascend 预训练"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "HiFloat4 Format for Language Model Pre-training on Ascend NPUs"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "图 2 拆解三个 GEMM，图 4 展示稳定化消融。实验在 Ascend 910B3 上模拟 FP4 输入。"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "Wan2.2 分位数路线"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "Tail-Aware HiFloat4"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "算法 1 和表 III 讲逐通道分位数校准与生成质量。"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "Wan2.2 双路路线"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "W4A4 Quantization for Inference on Wan2.2-I2V-A14B"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "式 5 和表 I 讲 SmoothQuant 折叠、MixQ 式通道拆分与 VBench I2V 评测。"
 ],
 [
  "precision.html#论文索引",
  "模型结构与量化位置",
  "教程沿用以上论文版本的公式和图表编号。手算与交互算例使用教学输入，评测协议与原始数据请查阅对应论文。"
 ],
 [
  "memory.html#",
  "四卡容量与算子",
  "四卡容量与专家算子"
 ],
 [
  "memory.html#",
  "四卡容量与算子",
  "DeepSeek-V4.1-Flash-1017 的路由专家能放在四张卡上，为什么不直接把所有权重都展开成 BF16？先估算存储，再跟一次投影，看什么时候需要临时张量。"
 ],
 [
  "memory.html#",
  "四卡容量与算子",
  "切换位宽和卡数，验算单卡容量"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "552B 模型为什么能装进四张 96 GiB 的卡？"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "552B 是 5520 亿个参数，BF16 每个数 2 字节。假设全部参数同时以 BF16 常驻卡上，单权重就要 1,104 GB，约 1,028.2 GiB；即使均分到八卡，也要每卡 128.5 GiB，超过示例中的 96 GiB 单卡容量。"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "容量口径"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "全部"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "四卡平均"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "假设所有权重用 BF16，仅计算权重"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "1,104 GB"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "257.0 GiB/卡"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "假设所有权重用标准 MXFP4，含每 32 个值一个 8 位 scale"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "293.25 GB"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "68.3 GiB/卡"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "两行都是理想估算；实际部署有混合精度、跨卡重复的部分和主机卸载，不能用第二行去推算 KV 缓存的大小。GB 按十进制字节换算，GiB 按 2³⁰ 字节换算。"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "四卡容量的权重均分估算"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "第一次读部署日志时，先把单位换齐。5520 亿个权重乘以 2 字节，再除以 4 张卡和每 GiB 的 2³⁰ 字节，得到约 257 GiB/卡。这里假设权重均分。实际要按模型怎样切分逐项核算：DP 是数据并行，TP 是张量并行，专家并行则把不同专家放到不同卡。看到 DP=4、TP=1 时，还要查专家并行和主机卸载配置，才能解释每张卡存了什么。"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "四卡装得下有三个具体原因："
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "权重怎么存。 路由专家原生权重是 MXFP4，一个字节装两个 4 位编码，另存共享刻度。在线 HiF4 参考组保留原始编码，投影前再转换。离线组把本地专家的编码替换为 HiF4，尺度放在主机，计算时才展开为 BF16。"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "权重放在哪张卡。 服务配置为 DP=4、TP=1，启用专家并行。不同卡负责不同路由专家。每个 token 只选几个专家参与计算；没被选中的本地专家仍然占用存储。"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "哪些数据放在卡外。 Engram 查找表启用了主机内存卸载和 DP 共享。检查共享表的注册信息。同一张表由四个 worker 共享时，主机内存只计一次。"
 ],
 [
  "memory.html#552b-模型为什么能装进四张-96-gib-的卡",
  "四卡容量与算子",
  "四张 Ascend 950DT 每张 96 GiB。用 npu-smi info 记录推理期间的整卡占用，再查各 worker 的模型加载日志。前者还包含运行时分配，不能直接当作权重大小。"
 ],
 [
  "memory.html#专家权重占多少空间",
  "四卡容量与算子",
  "专家权重占多少空间？"
 ],
 [
  "memory.html#专家权重占多少空间",
  "四卡容量与算子",
  "单个路由专家的 gate、up、down 各有 5120 × 2304 个权重。展开成 BF16 后，每个专家占 3 × 5120 × 2304 × 2 = 67.5 MiB。每卡每层负责 96 个专家，40 层全展开需要约 253.1 GiB，已经超过单卡容量。"
 ],
 [
  "memory.html#专家权重占多少空间",
  "四卡容量与算子",
  "离线方案保留紧凑编码，前向只展开命中的专家。可以继续算编码与尺度占用，或比较把 BF16 权重缓存到主机需要多少空间。"
 ],
 [
  "memory.html#权重编码怎样还原",
  "四卡容量与算子",
  "权重编码怎样还原？"
 ],
 [
  "memory.html#权重编码怎样还原",
  "四卡容量与算子",
  "从数学上看，必须把编码和刻度一起解释。例如 MXFP4 元素代表 1.5，这一组的 scale 为 0.5，有效权重就是 0.75。真实运算需要体现 0.75 对点积的贡献。"
 ],
 [
  "memory.html#权重编码怎样还原",
  "四卡容量与算子",
  "同一个编码配上不同共享刻度时，对点积的贡献不同"
 ],
 [
  "memory.html#权重编码怎样还原",
  "四卡容量与算子",
  "从软件接口看，基准允许把打包的权重和刻度一起送入量化算子，调用方无需先建一张完整的 BF16 权重矩阵。算子内部可以结合点积应用刻度。已核对的是算子入口，芯片内部的指令顺序没有做追踪。"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "原生与在线参考调用哪些算子？"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "先让两组走相同的四卡分发路径。下面比较 native 和 expert-online 在 eager 模式下的调用。使用 expert-offline 时，表中的权重重建改为读取提前转换的编码与尺度，再调用 expand 展开。两处激活仍在前向舍入。"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "执行位置"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "原生专家 W4A8"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "HiF4 专家 W4A4 伪量化"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "权重加载，一次性准备"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "process_weights_after_loading 整理 MXFP4 权重及刻度，为原生分组乘法准备 NZ 布局和转置视图"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "同名方法检查打包权重与刻度的形状，保留 checkpoint 布局。用到某个专家的投影时才调用权重重建内核"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "第一次乘法的输入 A"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "以 MXFP8 激活和动态刻度进入乘法。上游分发已经带来刻度时直接复用；缺少刻度时，_quant_hidden_states 调 torch_npu.npu_dynamic_mx_quant"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "以 BF16 分发；grouped_linear 在乘法入口对本次输入调 fake_quant_hif4_bf16。这个 Python 函数用 amax、round、floor 等张量操作模拟 HiF4，输出 BF16"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "第一次矩阵乘，w13"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "torch_npu.npu_grouped_matmul 按专家分组，用 MXFP8 输入、打包的 MXFP4 权重及双方刻度做 gate/up 投影，输出 BF16"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "grouped_linear 遍历有 token 的专家。每个专家先调 reconstruct_hif4_weight（内部启动 Triton 内核 _reconstruct），再调 torch.nn.functional.linear。乘法的输入和权重都用 BF16 承载 HiF4 舍入值"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "门控，以及准备第二次乘法的 A"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "torch.ops._C_ascend.npu_swiglu_group_quant 将带限幅的 SwiGLU 和输出量化合做一次，返回 MXFP8 中间激活和新的刻度。本配置传入 quant_mode=2 和模型限幅 10"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "先把 gate 上限截到 10、up 截到 [−10, 10]（clamp_），再调 torch_npu.npu_swiglu。若该分支提供 topk_scales，按源码乘入。到第二次 grouped_linear 入口才调 fake_quant_hif4_bf16"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "第二次矩阵乘，w2"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "再调 torch_npu.npu_grouped_matmul，使用门控算子给出的 MXFP8 激活及其刻度、另一组 MXFP4 down 权重及其刻度"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "再对当前专家的 w2 调 reconstruct_hif4_weight → _reconstruct，再调一次 torch.nn.functional.linear 做 down 投影"
 ],
 [
  "memory.html#原生与在线参考调用哪些算子",
  "四卡容量与算子",
  "原生分组乘法一次处理一批专家，在线参考逐个处理收到 token 的专家。计时会同时反映数值格式、权重重建和算子组织方式。要确定底层内核和调用次数，需采集对应请求的 profiler 轨迹。"
 ],
 [
  "memory.html#自己核对",
  "四卡容量与算子",
  "自己核对"
 ],
 [
  "memory.html#自己核对",
  "四卡容量与算子",
  "在模型目录查看 config.json 和 model.safetensors.index.json，核对层数、专家数、张量位置及分片里的真实形状。"
 ],
 [
  "memory.html#自己核对",
  "四卡容量与算子",
  "在启动配置中核对设备、并行方式和专家开关。用投影源码把日志里的 w13、w2 对应到两次乘法。"
 ],
 [
  "memory.html#自己核对",
  "四卡容量与算子",
  "做四卡回放时，分别保留加载日志、抽样输出和推理期间的设备快照。"
 ],
 [
  "memory.html#自己核对",
  "四卡容量与算子",
  "MXFP4 的容量算例按每 32 个 4 位元素共享一个 8 位刻度计算，平均每个元素 4.25 位。OCP MX 格式规范，表 1"
 ],
 [
  "baseline.html#",
  "建立原生对照",
  "同样叫 dsv41，怎样知道测的是哪一组？"
 ],
 [
  "baseline.html#",
  "建立原生对照",
  "原生服务和 HiF4 服务对外都叫 dsv41。过几天翻到一份成绩单，光凭这个名字认不出模型当时用了哪种精度。最可靠的办法是把那次的服务启动命令和成绩放在一起。"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "这次只动专家里的两次乘法"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "模型先挑出处理这个 token 的专家。专家拿到输入后，第一笔乘法算 gate 和 up；经过门控，得到一份新输入，再做第二笔乘法 down。两笔乘法各有一份权重、一份输入激活。表里的 W 指权重，A 指激活。"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "同一份 MXFP4 专家权重在两套服务中的计算路径"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "乘法"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "原生组"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "完整 HiF4 组"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "第一次，gate/up（w13）"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "权重 MXFP4，输入 MXFP8"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "这份权重和刚分给专家的输入，都按 HiF4 舍入"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "第二次，down（w2）"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "权重 MXFP4，输入 MXFP8"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "换成 w2 权重，拿门控后的新输入，两者都按 HiF4 舍入"
 ],
 [
  "baseline.html#这次只动专家里的两次乘法",
  "建立原生对照",
  "两组从同一份发布权重开始。这里量到的变化包含“已经用 MXFP4 存过的数，再改用 HiF4”这一步。Router、共享专家、Attention 和缓存用两组共有的配置。如果同时开启 Indexer 量化，需把成绩单独列为联合实验。"
 ],
 [
  "baseline.html#从启动命令认出原生和-hif4",
  "建立原生对照",
  "从启动命令认出原生和 HiF4"
 ],
 [
  "baseline.html#从启动命令认出原生和-hif4",
  "建立原生对照",
  "在 --additional-config 里找 enable_dsv41_hif4_routed_w4a4。它默认是 false，框架为路由专家选择原生 W4A8 方法。设为 true 后，符合条件的 DeepSeek V4.1 路由专家会改用 HiF4RoutedReference。开关定义 · 选择专家方法的代码"
 ],
 [
  "baseline.html#从启动命令认出原生和-hif4",
  "建立原生对照",
  "区分在线和离线。 两种 HiF4 实现共用投影入口。要确认离线权重生效，先在启动日志中按进程和层号核对 Loaded offline routed HiF4 weights for。只设置权重目录或看到投影日志都不足以确认加载成功。"
 ],
 [
  "baseline.html#从启动命令认出原生和-hif4",
  "建立原生对照",
  "看完配置，再发一条短请求。在完整 HiF4 组的四个 worker 日志里分别找 reference projection w13 和 reference projection w2。配置告诉你打算启用什么，日志中的首次命中告诉你这个 worker 在该服务进程生命周期里走过这段代码。实现使用 info_once，同一条日志可以只出现一次；要追到某个请求，需要能与该请求关联的记录。要检查数值，再看单专家回放。"
 ],
 [
  "baseline.html#从启动命令认出原生和-hif4",
  "建立原生对照",
  "服务别名相同，启动配置和运行日志分别说明什么"
 ],
 [
  "baseline.html#从启动命令认出原生和-hif4",
  "建立原生对照",
  "怎样检验两组是否可比？ 假设成绩单上只写着“dsv41：80 分”。先给成绩补上模型权重版本、服务启动命令、题集版本和生成预算。如果一边允许生成 16K token、另一边允许 32K，即使两组开关都符合计划，分差里仍混有答题长度的影响。"
 ],
 [
  "baseline.html#先检查两条启动命令",
  "建立原生对照",
  "先检查两条启动命令"
 ],
 [
  "baseline.html#先检查两条启动命令",
  "建立原生对照",
  "按动手流程设置路径并准备插件。在仓库根目录运行下面的命令，先只打印配置。"
 ],
 [
  "baseline.html#先检查两条启动命令",
  "建立原生对照",
  "for arm in native expert-online; do\n  python scripts/probe.py serve \"$arm\" --plugin \"$PLUGIN\" --model \"$MODEL\" \\\n    --context 65536 --run \"$RUNS/$arm\" --dry-run\ndone"
 ],
 [
  "baseline.html#先检查两条启动命令",
  "建立原生对照",
  "对照两份输出中的模型目录、设备、并行配置、上下文和种子。确认只有目标专家开关发生变化后，按动手流程逐组启动、冒烟和发题。每次换组前释放设备与端口。保留各自的 recipe.json、serve.log 和 smoke.json，同时记录模型、插件和数据版本。"
 ],
 [
  "baseline.html#先检查两条启动命令",
  "建立原生对照",
  "如果以后只想改 down 的输入激活，就只圈第二行里的“门控后的新输入”。两次乘法共用同一个舍入函数，直接改公共函数会同时改到第一行。在源码中先找到传入 w2 的调用处，再决定改在哪里。两次投影的调用处"
 ],
 [
  "baseline.html#先检查两条启动命令",
  "建立原生对照",
  "认清服务以后，就可以给它发第一道题。"
 ],
 [
  "aisbench.html#",
  "追踪一次判分",
  "用 AISBench 发一道题，再看它为什么得这个分"
 ],
 [
  "aisbench.html#",
  "追踪一次判分",
  "假设一道选择题的标准答案是 B。模型写了一大段推理，最后一句是 Answer: B。AISBench 发出题目，收到整段文字，按这套 GPQA 配置提取最后一个符合格式的选项，再和标准答案比。评分器看到的那个字母，决定了这一题得几分。"
 ],
 [
  "aisbench.html#",
  "追踪一次判分",
  "GPQA 的模型原话、答案提取与评分"
 ],
 [
  "aisbench.html#",
  "追踪一次判分",
  "第一次见 AISBench，可以把一次评测拆成三个角色：模型服务接收提示词并生成文本；评测客户端负责发题、收答卷；评分器从答卷提取可比较的答案。沿图找一下参考答案 B 在哪一步参与比较。服务器成功返回一段文字，只完成了中间一步。"
 ],
 [
  "aisbench.html#先跑这一题",
  "追踪一次判分",
  "先跑这一题"
 ],
 [
  "aisbench.html#先跑这一题",
  "追踪一次判分",
  "模型服务先启动。在能访问服务、也能读到题库的环境中，从本仓库根目录执行。把前两个路径换成本机的源码目录和可执行文件路径。"
 ],
 [
  "aisbench.html#先跑这一题",
  "追踪一次判分",
  "export AISBENCH_SRC=/path/to/experiment/src/aisbench\nexport AISBENCH_BIN=/path/to/experiment/aisbench-venv/bin/ais_bench\nexport MODEL_HOST=127.0.0.1 MODEL_PORT=8000 MODEL_NAME=dsv41\ncurl -fsS \"http://${MODEL_HOST}:${MODEL_PORT}/v1/models\"\n# 从本仓库根目录运行\nBATCH_SIZE=1 ./scripts/run-aisbench.sh gpqa results/try-gpqa 1"
 ],
 [
  "aisbench.html#先跑这一题",
  "追踪一次判分",
  "第一条 curl 的返回里应当能找到服务名 dsv41。最后一条命令里的 gpqa 选题库、提示模板和评分器；末尾的 1 只发一道题。脚本通过聊天接口访问服务，把实际命令和日志保存在新的输出目录。服务到底是原生还是 HiF4，看服务启动开关。运行脚本"
 ],
 [
  "aisbench.html#先跑这一题",
  "追踪一次判分",
  "怎样从一次请求追到逐题得分？"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "答错了，先读哪份文件？"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "仍在仓库根目录运行下面的命令，就能找到刚才那一道题的文件。"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "find results/try-gpqa -type f \\( -path '*/predictions/*' -o -path '*/results/*' -o -name command.txt \\) | sort"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "先在 predictions/ 读模型原话，再打开 results/ 下评分 JSON 的 details，对照同一题的提取结果、参考选项和判分。还是那道答案为 B 的题，下面三种情况都值得分开看："
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "模型最后写了什么"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "下一步看哪里"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "Answer: A"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "明细也取到 A、参考是 B，这题就是模型选错了"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "Answer: B"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "明细若没取到 B，检查这道题的输出格式和提取函数"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "“所以我最后选择……”"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "看服务记录的 finish_reason。如果是 length，模型用完了这次允许生成的 token，可能还没来得及写最后一行"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "同一道题判错后，沿三种答卷分别查看证据"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "这解释了为什么要保存原文。HTTP 200 只说明收到了响应。模型有没有答完、评分器取到了什么、答案对不对，还要分别看。直连 8000 的单题命令保存 AISBench 结果；下面的代理会额外记录 HTTP 状态、提示词哈希、结束原因、token 用量和输出上限。"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "GPQA Diamond 有 198 题，AIME 2026 有 30 题，MATH-500 有 500 题。原生和 HiF4 使用相同的题库文件、模板、采样设置、批量、上下文及输出上限。每组各留一份逐题结果和数据文件校验值。"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "沿用单题示例的环境变量，从仓库根目录执行。去掉末尾的题数参数即可跑全量。先确认 8000 端口对应原生服务。换到 HiF4 服务后，将 PHASE 改为 hif4 再运行。这个变量只决定输出目录，服务配置由启动命令决定。"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "(\n  set -eu\n  PHASE=baseline\n  export MAX_OUT_LEN=16384 BATCH_SIZE=4\n  for task in gpqa aime math500; do\n    ./scripts/run-aisbench.sh \"$task\" \"results/16k/$PHASE/$task/aisbench\"\n  done\n)"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "脚本会拒绝复用已有输出目录。直接请求服务时保留预测与评分明细。若需要逐题核对终止原因，请从首轮开始使用配对流程的 GPQA 入口，它会自动启动请求记录代理，把请求哈希和终止原因写入 http.jsonl。两种入口的采样设置不同，不能混合配对。"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "直接运行单题脚本时，command.txt 保存客户端参数，summary/ 是汇总成绩。把请求和答卷对应起来时，看题号和提示词哈希；并发时返回顺序可能变化。想核对 GPQA 的判分细节，在 AISBench 源目录中查看组题文件 ais_bench/benchmark/configs/datasets/gpqa/gpqa_gen_0_shot_cot_chat_prompt.py，以及 ais_bench/benchmark/datasets/gpqa.py 里的 GPQA_Simple_Eval_postprocess 和 GPQAEvaluator.score。"
 ],
 [
  "aisbench.html#答错了先读哪份文件",
  "追踪一次判分",
  "只要任一组有题没写完，接着看哪些题该给双方再答一次。"
 ],
 [
  "paired.html#",
  "截断与成对补测",
  "有题没答完，为什么两组都要重答？"
 ],
 [
  "paired.html#",
  "截断与成对补测",
  "假设原生模型在第 2 题写到一半用完了 16K 输出额度，HiF4 在第 3 题也遇到了同样的事。你决定放宽到 32K，给它们一次写完的机会。第 2、3 题要让两组各答一次，一共收四份新答卷。 这样比较第 2 题时，两边都拿到 32K，第 3 题也一样。"
 ],
 [
  "paired.html#",
  "截断与成对补测",
  "教学例中，取双方截断题号的并集再成对补测"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "把四份成绩摊开看"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "下面是四道虚构题。“截断、错”表示输出达到上限，而且这份回答实际被判错。最后两列只在第 2、3 题换入双方的新答卷。"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "题号"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "原生首轮 16K"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "HiF4 首轮 16K"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "补测后采用的原生答案"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "补测后采用的 HiF4 答案"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "1"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对（沿用）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对（沿用）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "2"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "截断、错"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对（新答卷）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对（新答卷）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "3"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "截断、错"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对（新答卷）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "错（新答卷）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "4"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "错"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "错（沿用）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "对（沿用）"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "先读前两列。 全部限制 16K 时，原生答对第 1、3 题，共 2/4；HiF4 答对第 1、2、4 题，共 3/4。"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "两组都答对三题，差异落在哪两题？"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "再读后两列。 放宽第 2、3 题以后，两组都是 3/4。总分看起来一样，但第 3 题只有原生答对，第 4 题只有 HiF4 答对。报告写“两组各对三题，其中两题双方判分不同”，比只写“准确率相同”交代得更清楚。这份成绩应注明“16K 首轮，任一侧截断的题双方补到 32K”。"
 ],
 [
  "paired.html#把四份成绩摊开看",
  "截断与成对补测",
  "把补测后的四行再按“同一题、两组是否都答对”归类：两组都对有 2 题，仅原生对有 1 题，仅 HiF4 对有 1 题，两组都错有 0 题。于是 HiF4 相对原生的净变化是 (1 − 1) / 4 = 0 个百分点，而答案对错发生变化的比例为 (1 + 1) / 4 = 50%。用这两个数一起读成绩，就能发现总分掩盖了什么。"
 ],
 [
  "paired.html#换成自己的答卷",
  "截断与成对补测",
  "换成自己的答卷"
 ],
 [
  "paired.html#换成自己的答卷",
  "截断与成对补测",
  "先核对两组是否覆盖同一批题。HTTP 502 或缺失答卷需要先排查服务与代理，按首轮预算补齐。不要把请求失败当作答错。"
 ],
 [
  "paired.html#换成自己的答卷",
  "截断与成对补测",
  "按提示词哈希和标准答案配对，检查 finish_reason。只要任一侧是 length 就加入补测清单，即使已经提取出正确答案。上面的虚构例子应选第 2、3 题。"
 ],
 [
  "paired.html#换成自己的答卷",
  "截断与成对补测",
  "按动手流程生成 fixed.json，检查 total 和 retry_ids。脚本使用从 0 开始的题号。自动补测要求两组各有完整的 198 题，单题练习只用来检查流程。"
 ],
 [
  "paired.html#换成自己的答卷",
  "截断与成对补测",
  "清单为空就保留首轮结果。否则用同一清单给两组提高预算，确保上下文还能容纳提示词。核对 merged.json 里的 fixed 和 merged，记录哪些题变对、变错，哪些题仍然触达上限。不要按得分挑选新旧答卷。"
 ],
 [
  "paired.html#换成自己的答卷",
  "截断与成对补测",
  "完成主线后，可以设计一次只改 down 输入的实验。要把同一套对照方法用于工具调用，转到Agent 评测。"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "查天气和修代码，各测什么？"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "假设用户说“帮我查北京天气”，面前有天气和日历两个工具。模型要选中天气函数，还要把城市填成北京。BFCL 检查的就是模型打算调用哪个函数、传哪些参数。 读一条失败记录时，先看题目提供了什么工具，再看原始回复和解析出的调用。"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "回复中发生了什么"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "这道题暴露了什么"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "调了日历函数"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "选错工具"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "调了天气函数，城市填上海"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "工具选对，参数填错"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "文字里说“查北京”，却没解析出调用"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "要检查模型回复的格式以及解析器收到的原文"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "用户要北京和上海，模型只查北京"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "漏掉一个调用"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "上面是说明读法的例子。可以用 AISBench 的 BFCL v3 跑三类题：simple 给一个工具，multiple 让模型从多个工具里选，parallel 要它给出多个可并行的调用。两组每类先取相同的 3 题，看整套流程能否正确判分。报告时分别写每类答对几题、实际评了几题。"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "BFCL 三类任务的工具供给与预期调用"
 ],
 [
  "agent.html#",
  "Agent 评测",
  "读一条失败答卷。 假设题目要求查北京和上海，原文有两次天气函数调用，评分明细只解析出一次。先对照调用列表与原文，检查第二次调用在哪一步消失。如果原文自己就少了上海，下一步才转向模型生成与输出上限。这条排查路径也适用于两组得分不同的同一道题。"
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "DeepSWE 为什么还需要一台能跑任务镜像的机器？"
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "把题目换成“修好仓库里的一个 bug”。这次得给 agent 一个真实工作目录，让它读代码、改文件、运行测试，再由任务程序验收。模型跑在哪里，和这个工作目录跑在哪里，可以分开。 模型可以继续在 ARM 昇腾机上提供 API，另一台机器运行装有题目环境的容器。"
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "若所用的 AISBench DeepSWE 预构建镜像标注为 x86_64，这个架构要求落在运行任务容器的机器上。已有 ARM 环境可以先测上述 BFCL，也可以针对多步任务查看提供 aarch64 镜像的 Terminal-Bench 2.0。多步任务要同时记下 agent、任务镜像、题目、步数上限和超时；环境启动失败也要单列。AISBench 环境与架构支持表"
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "DeepSWE 的模型服务与任务容器分工"
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "在本仓库根目录先执行 export BFCL_CONFIG_DIR=\"$PWD/configs\"。将 AISBENCH_SRC 指向 AISBench 源码，BFCL_AISBENCH_BIN 指向装有 BFCL 依赖的 ais_bench 可执行文件，BFCL_OUT 指向新的绝对输出路径。这份配置设了 returns_tool_calls=False，从回复文本中解析函数调用。模型配置"
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "cd \"$AISBENCH_SRC\"\n\"$BFCL_AISBENCH_BIN\" --config-dir \"$BFCL_CONFIG_DIR\" --models bfcl_prompt_chat \\\n  --datasets BFCL_gen_simple --host-ip 127.0.0.1 --host-port 8000 --model-name dsv41 \\\n  --num-prompts 3 --num-warmups 0 --batch-size 3 --max-num-workers 1 --max-out-len 512 \\\n  --generation-kwargs '{\"temperature\":0,\"top_p\":1,\"chat_template_kwargs\":{\"thinking_mode\":\"chat\"}}' \\\n  --dump-eval-details --work-dir \"$BFCL_OUT\""
 ],
 [
  "agent.html#deepswe-为什么还需要一台能跑任务镜像的机器",
  "Agent 评测",
  "另外两类分别使用 BFCL_gen_multiple、BFCL_gen_parallel，每次换新的输出目录。原生和 HiF4 保持相同题号、thinking_mode 和 512-token 输出预算。从 evaluator 的逐题结果分别统计各类答对的题数。"
 ],
 [
  "source.html#",
  "路由专家源码",
  "去源码里找专家的两次乘法"
 ],
 [
  "source.html#",
  "路由专家源码",
  "这一章跟踪 expert-online。在手算例子里，激活中的 1.5 变成 2，权重中的 1.5 变成 1.75。到了服务端，你要找的就是这两个时刻：哪一行改了激活？哪一行把新权重送进乘法？"
 ],
 [
  "source.html#",
  "路由专家源码",
  "可以一边读源码，一边在交互图里切换 w13 和 w2。"
 ],
 [
  "source.html#",
  "路由专家源码",
  "从模型、路由专家模块到执行投影的 Python 函数"
 ],
 [
  "source.html#",
  "路由专家源码",
  "先跟一个已经分到专家 0 的 token。下面每个数字都表示“这个 token 眼下有多少个数”。"
 ],
 [
  "source.html#",
  "路由专家源码",
  "同一个 grouped_linear 入口先后收到两种宽度的激活"
 ],
 [
  "source.html#在第-39-行停两次",
  "路由专家源码",
  "在第 39 行停两次"
 ],
 [
  "source.html#在第-39-行停两次",
  "路由专家源码",
  "打开 hif4_routed_reference.py。函数 grouped_linear 的第 39 行只有一句："
 ],
 [
  "source.html#在第-39-行停两次",
  "路由专家源码",
  "x = fake_quant_hif4_bf16(x)"
 ],
 [
  "source.html#在第-39-行停两次",
  "路由专家源码",
  "第一次到这里，上层调用的是 apply_gmm1。它传入 w13 和刚分给专家的 token，每个 token 有 5120 个数。第 39 行把每行输入按 HiF4 舍入。w13 合并了 gate 和 up 两份权重，因此一次乘法就能算出两半结果。第一次调用 · 第 39 行"
 ],
 [
  "source.html#在第-39-行停两次",
  "路由专家源码",
  "第二次到这里，上层调用的是 apply_gmm2，传入的是 w2。现在每个 token 只有 2304 个数，它们是 gate 和 up 经过门控刚算出来的，当然要重新舍入。如果你跟代码跟到了 apply_act_quant，再往下走一步。这个函数在本实现中只在有 topk_scales 时乘上路由系数；第二次 HiF4 舍入发生在 apply_gmm2 调回第 39 行时。门控后的处理和第二次调用"
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "权重在做乘法前才转换"
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "同一处断点为何命中两次？"
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "往下看第 56 行。程序给本轮收到 token 的每个专家取出自己的权重字节 packed[expert] 和缩放值 scales[expert]，然后调用 expert_linear。这里传 quantize_activation=False 的原因很简单：同一份输入刚在第 39 行舍入过。按专家取权重"
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "进入 expert_linear，NPU 路径第 25 行就是实际的乘法："
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "return F.linear(x, reconstruct_hif4_weight(packed, scales))"
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "括号里先把 MXFP4 字节解回数值，按 HiF4 舍入，再写成 BF16 权重。外层才把它和刚处理好的激活相乘。第一次取 w13，权重矩阵是 4608 行、5120 列；第二次取 w2，是 5120 行、2304 列。服务加载权重时只检查形状，模型文件保留发布时的紧凑格式。计时会包含运行中的权重重建开销。加载时的检查 · 第 25 行及 CPU 参考路径"
 ],
 [
  "source.html#权重在做乘法前才转换",
  "路由专家源码",
  "MXFP4 编码、原有刻度与 HiF4 权重重建"
 ],
 [
  "source.html#分给多个专家的三行输入怎样对应权重",
  "路由专家源码",
  "分给多个专家的三行输入怎样对应权重？"
 ],
 [
  "source.html#分给多个专家的三行输入怎样对应权重",
  "路由专家源码",
  "设分发后的 x 有三行，依次属于专家 0、0、2。当 group_list_type=1 时，计数列表可以写成 [2, 0, 1]。循环先取 x[0:2] 和专家 0 的权重；专家 1 收到零行，跳过；最后取 x[2:3] 和专家 2 的权重。三个输出仍写回原来的三个位置。换成类型 0，同样的分配写成累计结束位置 [2, 2, 3]，相邻位置相减才还原出 2、0、1。读源码时先看类型，再决定一个整数表示“几行”还是“到第几行结束”。分段逻辑"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "怎么知道服务真的走了这两处？"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "先看接入点。 服务仍用 --quantization deepseek_v4_fp8 启动。在 fp8_config.py 的 get_quant_method 中，普通线性层先返回原方法。遇到 FP4 专家层，完整实验开关打开时才选 HiF4RoutedReference。这个分支要求 DeepSeek V4.1、eager、共享专家分开并关闭 fused MC2。新类用 BF16 分发输入，并让框架分开执行两次投影和中间的门控。实际接入补丁 · 新类的定义"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "再看两种证据。 服务日志出现 w13 和 w2，说明两个投影都执行过。想知道数值对不对，就拿同一个专家、同一份输入重算。回放脚本取 layers.2.ffn.experts.0 的真实 w1、w3、w2，用固定种子 1024 生成三行 BF16 输入。先截出每份权重的 32 行 × 64 列，和模型自带的转换函数逐元素比对，再用完整权重跑两次投影和中间门控。权重切片校验 · 专家回放与对照断言"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "自己算一次相对误差。 脚本最后打印设备、是否舍入权重、是否舍入激活和相对 L2 误差。把 False False 的输出记作 y_ref，另外三组分别计算 ‖y − y_ref‖₂ / ‖y_ref‖₂。如果参考范数为零，改用绝对误差。先比较只改权重和只改激活，再看两者一起改时误差是否相加。"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "参考组使用解码后的 MXFP4 权重和 BF16 激活。整模型原生服务的专家使用 MXFP8 激活，任务表现需另做配对评测。"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "解开 MXFP4。 沿输入维度，每个字节先读低四位、再读高四位。符号位决定正负，幅值查表得到 0、0.5、1、1.5、2、3、4、6。每 32 个数共用倍率 2^(s−127)。手算例子的第一个字节是 0x37，s 是 127，所以解出 6 和 1.5。解码函数"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "求 HiF4 刻度。 对有限 BF16 输入，沿每行分成 64 个数一块，尾块补零。分别求连续 64、8、4 个数的最大绝对值。以下变量名与代码对应。分块和舍入实现"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "公共尺度 S 从 max64 × BF16(1/7) 算起。乘积先舍入到 BF16，限制在 [2^-48, 49152]，再按 E6M2 舍入，正中间取偶。倒数也要舍入，得到 r = BF16(1/S)。"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "若 max8 × r ≥ 4，则 s8 取 2，否则取 1。若 max4 × r / s8 ≥ 2，则 s4 取 2，否则取 1。"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "对每个数 x，算 code = min(7, floor(4 × abs(x) × r / (s8 × s4) + 0.5))。取回其符号，得到 sign(x) × code/4 × s8 × s4 × S，写成 BF16 并裁掉补零。给绝对值选码时正中间向上，和第一步给尺度舍入的规则不同。"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "NPU 的 Triton 内核一次读取 64 个数对应的 32 个权重字节、两个 MXFP4 缩放值，在同一内核完成解码和 HiF4 重建。它要求权重与 scale 连续，输入宽度能被 64 整除。参考解码单独处理 E8M0 缩放字节 255，优化内核直接算指数，比较时使用有限权重。NPU 权重内核"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "vLLM-Ascend 基础提交为 c12397a088f7e63ed9defae66ac98faffee88b81。接入补丁列出完整 W4A4 在配置和专家方法选择上的两处框架改动，源码快照包括新增模块和标量单测。可以在本仓库根目录核对在线参考快照的三个文件指纹。"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "(cd implementation/vllm-ascend && sha256sum -c ../serve-source.sha256)"
 ],
 [
  "source.html#怎么知道服务真的走了这两处",
  "路由专家源码",
  "在完整插件环境里用 --model 指定模型目录，--device npu 选择设备。脚本从本仓的单测读取标量参考实现。见动手流程。"
 ],
 [
  "source.html#把静态权重的转换移到加载阶段",
  "路由专家源码",
  "把静态权重的转换移到加载阶段"
 ],
 [
  "source.html#把静态权重的转换移到加载阶段",
  "路由专家源码",
  "将指定层的两份权重在加载时解码、舍入并缓存到主机锁页内存，前向时只传输命中的专家。两次投影的激活仍然要现场舍入。按主机缓存练习先算容量，再用同一份输入比较两条路径的输出与耗时。"
 ],
 [
  "source.html#把静态权重的转换移到加载阶段",
  "路由专家源码",
  "接下来从启动配置和日志认出两组服务，把源码里的调用接到实际运行证据。"
 ],
 [
  "offline.html#",
  "离线专家权重",
  "权重只舍入一次：路由专家怎样用离线 HiF4 做 BF16 乘法？"
 ],
 [
  "offline.html#",
  "离线专家权重",
  "假设两个请求先后选中了专家 7。它们带来的激活不同，但专家 7 的权重相同。在线参考在两次请求里都要解开原始 MXFP4 权重，按原 scale 还原数值，再决定每个值落在哪个 HiF4 格点。离线方案提前做好这项决定，把选中的编码和对应尺度写成一份紧凑的权重文件。两个请求都从这份结果开始算。"
 ],
 [
  "offline.html#",
  "离线专家权重",
  "播放完整流程动画：从离线权重到专家输出（下载后用浏览器打开）。"
 ],
 [
  "offline.html#",
  "离线专家权重",
  "离线生成 HiF4 编码与尺度，每次投影只对命中专家展开 BF16，激活仍按当前输入舍入"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "算一个值，分清“舍入”和“展开”"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "沿用 CPU 课里的权重 1.5。假设这一组的 HiF4 格距为 0.875，离 1.5 最近的是第 2 个格点。离线舍入决定保存幅值码 2，以及能重建该格距的尺度信息。运行时展开只需按已存信息算出 2 × 0.875 = 1.75，把 1.75 写入临时 BF16 张量。下次用这份权重时，仍能展开出 1.75，无须再次扫描这组权重来决定刻度。回看同一组数的手算"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "什么时候"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "权重在什么地方、用什么形式"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "这一步做什么"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "生成离线权重"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "磁盘上的原始 MXFP4 checkpoint → HiF4 分片"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "用原始尺度解码，按 HiF4 规则分组、舍入，把编码和尺度一起写盘。覆盖路由专家的 gate、up、down。"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "加载模型"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "HiF4 编码进入本卡路由专家的权重缓冲区；HiF4 尺度在主机锁页内存"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "现有加载器先准备原始权重，核对本地专家槽位和源权重指纹，随后用离线编码覆盖原缓冲区，释放原 MXFP4 尺度。"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "执行投影"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "当前专家、当前投影的尺度传到 NPU，与卡上的编码合用"
 ],
 [
  "offline.html#算一个值分清舍入和展开",
  "离线专家权重",
  "将这份投影权重展开成临时 BF16，交给 F.linear。w13 使用分发来的输入，w2 使用经过门控的新输入；两处激活仍各自实时舍入。"
 ],
 [
  "offline.html#怎样估算容量并测量耗时",
  "离线专家权重",
  "怎样估算容量并测量耗时？"
 ],
 [
  "offline.html#怎样估算容量并测量耗时",
  "离线专家权重",
  "每 64 个权重用 32 字节存 4 位编码，另用 4 字节存共享尺度和局部标志，共 36 字节。全部展开成 BF16 则需要 64 × 2 = 128 字节。同一批数，紧凑表示的数据量是 BF16 的 28.125%。对当前模型，若让全部路由专家以 BF16 常驻，单权重就要 1,012.5 GiB，超过四张 96 GiB 卡的总容量。离线文件本身在磁盘上；决定显存能否装下的是加载后的常驻表示和计算时同时存在的临时张量。36 字节含主机侧的尺度，不能把这个比例直接当作整卡峰值显存的降幅。"
 ],
 [
  "offline.html#怎样估算容量并测量耗时",
  "离线专家权重",
  "离线转换省去了反复解码和求尺度的工作，但前向仍需搬运尺度并展开权重。固定同一层、专家、输入和设备，先核对输出，再交替计时。每次计时前后同步设备，剔除预热轮次。分别记录权重展开和完整专家计算的中位耗时。要回答服务是否变快，还需固定并发和生成长度，比较端到端吞吐。"
 ],
 [
  "offline.html#怎样确认自己跑的是新路径",
  "离线专家权重",
  "怎样确认自己跑的是新路径？"
 ],
 [
  "offline.html#怎样确认自己跑的是新路径",
  "离线专家权重",
  "启用完整穿刺后，现有离线实现还读取 DSV41_HIF4_PACKED_DIR。加载阶段查找 Loaded offline routed HiF4 weights for 的逐层记录。只看 reference projection w13/w2 无法区分在线和离线，两条路径共用这个投影入口。代码阅读顺序是 process_weights_after_loading → install_offline，再看前向的 grouped_linear → expand → F.linear。"
 ],
 [
  "offline.html#怎样确认自己跑的是新路径",
  "离线专家权重",
  "按四卡实操检查分片清单与 SHA-256，再用第 0、20、39 层的样本核对两次投影。文件哈希能发现存储损坏，数值回放能发现专家映射或尺度解释错误。"
 ],
 [
  "offline.html#怎样确认自己跑的是新路径",
  "离线专家权重",
  "返回总目录"
 ],
 [
  "lab.html#",
  "四卡端到端实操",
  "从空工作目录到第一份答卷：四卡离线 HiF4 实操"
 ],
 [
  "lab.html#",
  "四卡端到端实操",
  "结束时，你应该能拿出三样东西：一份能说明四个进程各加载了哪些离线权重的启动日志，一份自己的 HTTP 推理响应，一道能从模型原话追到判分的 GPQA 答卷。只看到服务名 dsv41 还不能确认用上了离线权重。"
 ],
 [
  "lab.html#",
  "四卡端到端实操",
  "本章复现 DeepSeek-V4.1-Flash-1017 在四张 Ascend 950DT 上的路由专家实验。用 Linux Bash。宿主机负责文件和 Docker，推理容器负责加载模型、回放和提供 API，评测客户端负责发题。前两者看到的同一块磁盘可以有不同路径。下文把容器内的工作目录固定为 /work，原始模型为 /model，离线专家分片为 /packed。"
 ],
 [
  "lab.html#",
  "四卡端到端实操",
  "从原始模型到一份可复核的答卷"
 ],
 [
  "lab.html#",
  "四卡端到端实操",
  "```mermaid\nflowchart TD\n  A[\"宿主机 · 原始模型\"] --> B[\"生成或复用 HiF4 分片\"]\n  C[\"固定版本的完整插件源码\"] --> D[\"应用补丁，核对 10 个文件\"]\n  B --> E[\"容器 · 四卡抽样回放\"]\n  D --> E\n  E --> F[\"启动 vLLM，核对逐层加载日志\"]\n  F --> G[\"发送一条聊天请求\"]\n  G --> H[\"AISBench 发一道题，读取原文和判分\"]\n```"
 ],
 [
  "lab.html#1-在宿主机认清设备取得材料",
  "四卡端到端实操",
  "1. 在宿主机认清设备，取得材料"
 ],
 [
  "lab.html#1-在宿主机认清设备取得材料",
  "四卡端到端实操",
  "先申请四张可用的 950DT。执行 npu-smi info，核对型号、设备号和正在占卡的进程。示例使用 0–3 号卡、每卡 96 GiB。还需要完整的 DeepSeek-V4.1-Flash-1017 checkpoint（含 tokenizer）、可用的模型推理环境，以及评测时用的 AISBench 和 GPQA 数据。Git 仓库保存实现和校验记录，模型与题库需从自己的模型库、数据目录或实验环境取得。"
 ],
 [
  "lab.html#1-在宿主机认清设备取得材料",
  "四卡端到端实操",
  "在宿主机填写下面三个绝对路径。选自己可写的工作目录。若已有离线权重，第三项指向包含 index.json 的那一级。"
 ],
 [
  "lab.html#1-在宿主机认清设备取得材料",
  "四卡端到端实操",
  "export LAB=/data/my-hif4-lab\nexport MODEL_HOST_DIR=/data/models/DeepSeek-V4.1-Flash-1017\nexport PACKED_HOST_DIR=/data/models/DeepSeek-V4.1-Flash-1017-routed-hif4-v1\nmkdir -p \"$LAB\" \"$PACKED_HOST_DIR\"\ncd \"$LAB\"\ngit clone https://github.com/MrMC-Sqz/quantization-probing.git course\nexport KIT=\"$LAB/course/implementation/offline_hif4\"\ntest -r \"$MODEL_HOST_DIR/config.json\" && test -r \"$MODEL_HOST_DIR/model.safetensors.index.json\"\ndf -h \"$MODEL_HOST_DIR\" \"$PACKED_HOST_DIR\"\n(cd \"$KIT\" && sha256sum -c runtime-source.sha256)"
 ],
 [
  "lab.html#1-在宿主机认清设备取得材料",
  "四卡端到端实操",
  "通过标志是源码、补丁和启动脚本都显示 OK。这个指纹清单检查的是程序文件，模型分片另在第 3 步核验。重复练习时复用已有 checkout，记录 git -C \"$LAB/course\" rev-parse HEAD。从新终端继续时也要重新设置路径变量。"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "2. 取得完整 vLLM-Ascend，亲手接入改动"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "vLLM 是接收请求的推理框架，vLLM-Ascend 是让它在昇腾上执行的插件。本实验修改的是插件里的配置分派、专家加载和两次投影。先在宿主机的新目录准备插件基线。"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "export PLUGIN=\"$LAB/vllm-ascend\"\ngit clone https://github.com/vllm-project/vllm-ascend.git \"$PLUGIN\"\ngit -C \"$PLUGIN\" switch --detach c12397a088f7e63ed9defae66ac98faffee88b81"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "学习自己开发时，在这里分路。 保留上面的干净 checkout，进入第 2 步源码实作：从已有注册名追到加载与前向，手写离线 HiF4。完成后从本页第 3 步继续。若要直接应用完整补丁，则接着执行下面的补丁路线。"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "git -C \"$PLUGIN\" apply --stat \"$KIT/vllm-ascend-complete.patch\"\ngit -C \"$PLUGIN\" apply --check \"$KIT/vllm-ascend-complete.patch\" &&\n  git -C \"$PLUGIN\" apply \"$KIT/vllm-ascend-complete.patch\"\n(cd \"$PLUGIN\" && awk '$2 ~ /^vllm_ascend\\// {print}' \"$KIT/runtime-source.sha256\" | sha256sum -c -)"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "先看最后 10 行是否全是 OK。 若补丁提示已存在改动，先跑指纹核验；全部一致即可继续。失败时核对提交和 git status --short。完整补丁用于干净基线；vllm-ascend-offline.patch 只用于已装好对应在线 HiF4 实现的起点。两份补丁选与起点匹配的一份。"
 ],
 [
  "lab.html#2-取得完整-vllm-ascend亲手接入改动",
  "四卡端到端实操",
  "读源码只需先跟三个位置：在 process_weights_after_loading 找到 DSV41_HIF4_PACKED_DIR，跟到 install_offline 看权重编码如何进入本地专家槽位，再去 grouped_linear 找 expand 和 F.linear。这样，第 7 步看到的加载日志就能对应到实际分支。加载入口 · 安装与展开 · 前向"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "3. 在宿主机准备离线权重"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "已有同版本完整离线包，可以直接做下方核验。从原模型重新生成时，宿主机需要小端 Linux、Python 3.11 或更高版本、支持 C++17 的 g++，以及足够的输出空间。按每 64 个权重占 36 字节估算，1,920 个分片需约 306 GB，还要给清单、临时文件和文件系统留余量。原模型也要保留，服务仍从中加载其他参数并检查专家映射。"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "python3 -c 'import sys; assert sys.version_info >= (3, 11) and sys.byteorder == \"little\"'\ng++ -std=c++17 -O3 -march=native -shared -fPIC -pthread \"$KIT/pack.cpp\" -o \"$LAB/pack.so\"\npython3 \"$KIT/convert.py\" \"$MODEL_HOST_DIR\" \"$PACKED_HOST_DIR\" --library \"$LAB/pack.so\" --workers 8"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "--workers 8 控制转换并发度，可以按主机 CPU 和磁盘吞吐调整。每个分片固定保存同层的 8 个专家，调整并发度不会改变分片布局。中断后用相同源模型、目标目录和命令续跑，程序会校验已完成分片。出现 Destination belongs to another source 时，为另一份源模型选择独立输出目录。"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "验收：检查格式、覆盖范围和实际文件大小。要从存储介质逐字节复核已有包，再执行下面的可选全量哈希，耗时取决于读取约 306 GB 数据的速度。"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "python3 - \"$PACKED_HOST_DIR\" <<'PY'\nimport json, sys\nfrom pathlib import Path\nroot = Path(sys.argv[1])\nindex = json.loads((root / \"index.json\").read_text())\nassert (index[\"format\"], index[\"layers\"], index[\"experts\"], index[\"experts_per_shard\"]) == (\"dsv41-hif4-block64-v1\", 40, 384, 8)\nshards = index[\"shards\"]\nexpected = {\n    f\"layer-{layer:02d}/experts-{first:03d}-{first + 7:03d}.safetensors\"\n    for layer in range(40) for first in range(0, 384, 8)\n}\nassert set(shards) == expected, \"分片缺失或文件名与层号、专家编号不匹配\"\nfor name, row in shards.items():\n    assert (root / name).stat().st_size == row[\"bytes\"], name\nprint(\"分片数\", len(shards), \"总字节\", sum(row[\"bytes\"] for row in shards.values()))\nPY"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "(cd \"$PACKED_HOST_DIR\" && set -o pipefail && python3 -c 'import json; d=json.load(open(\"index.json\")); print(\"\\n\".join(v[\"sha256\"]+\"  \"+k for k,v in d[\"shards\"].items()))' | sha256sum --check --quiet -)"
 ],
 [
  "lab.html#3-在宿主机准备离线权重",
  "四卡端到端实操",
  "从模型清单定位到一个权重块"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "4. 配置推理容器，把环境与路径对齐"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "同一份文件在宿主机与容器里的路径"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "优先用跑通过这个模型的环境。 在宿主机用 docker inspect --format '{{.Config.Image}} {{.Image}} {{.HostConfig.ShmSize}}' 已有容器名 记录镜像名、镜像 ID 和共享内存。用 docker inspect --format '{{range .Mounts}}{{println .Source \"->\" .Destination}}{{end}}' 已有容器名 查挂载。若原环境把 Python 虚拟环境、算子库或框架源码放在宿主机卷里，新容器也要挂载相同文件到原路径。下方示例给 Engram 主机卸载和 DP 共享预留 256 GiB 容器共享内存，宿主机也需有足够可用内存。"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "已有容器具备所需挂载时直接进入，按实际路径替换后文的 /work、/model、/packed。若从已有运行镜像新开实验容器，下面是四卡 Ubuntu 950DT 的启动模板；把 IMAGE 改成自己的镜像 ID，并补齐刚查到的外部依赖卷。若需要从源码构建环境，可在第 2 步的完整源码目录用 docker build -f Dockerfile.a5 --build-arg VLLM_COMMIT=\"$VLLM_CORE_COMMIT\" -t hif4-lab:a5 .。其中 VLLM_CORE_COMMIT 是支持此模型和启动参数的 vLLM 主仓提交，应从可运行环境的源码或安装元数据取得。实验记录固定了插件提交，尚不足以唯一还原原镜像与 vLLM 主仓版本；自行构建的镜像需通过后续检查。固定版本的 A5 构建文件"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "export IMAGE=替换为本机已准备好的推理镜像\ndocker run --name hif4-study --network host --shm-size=256g -it \\\n  --device /dev/davinci0 --device /dev/davinci1 --device /dev/davinci2 --device /dev/davinci3 \\\n  --device /dev/davinci_manager --device /dev/ummu --device /dev/uburma --device /dev/hisi_hdc \\\n  -v /usr/local/dcmi:/usr/local/dcmi:ro -v /usr/local/bin/npu-smi:/usr/local/bin/npu-smi:ro \\\n  -v /usr/local/Ascend/driver/tools/hccn_tool:/usr/local/Ascend/driver/tools/hccn_tool:ro \\\n  -v /usr/local/Ascend/driver/lib64:/usr/local/Ascend/driver/lib64:ro \\\n  -v /usr/local/Ascend/driver/version.info:/usr/local/Ascend/driver/version.info:ro \\\n  -v /etc/ascend_install.info:/etc/ascend_install.info:ro \\\n  --mount \"type=bind,src=$LAB,dst=/work\" \\\n  --mount \"type=bind,src=$MODEL_HOST_DIR,dst=/model,readonly\" \\\n  --mount \"type=bind,src=$PACKED_HOST_DIR,dst=/packed,readonly\" \"$IMAGE\" bash"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "以下都在推理容器内执行。 把下面的环境段保存为 /work/env.sh，然后在每个要使用它的终端执行 source /work/env.sh。先把 VLLM_PY 改成容器里能运行 vLLM 的解释器绝对路径。已激活原虚拟环境时，python -c 'import sys; print(sys.executable)' 可查。"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "export KIT=/work/course/implementation/offline_hif4\nexport VLLM_PY=/实际推理环境/bin/python\nexport DSV41_MODEL=/model\nexport DSV41_HIF4_PACKED_DIR=/packed\nexport ASCEND_RT_VISIBLE_DEVICES=0,1,2,3\nexport PYTHONPATH=\"/work/vllm-ascend${PYTHONPATH:+:$PYTHONPATH}\""
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "source /work/env.sh\nnpu-smi info\ndf -h /dev/shm\ntest -r \"$DSV41_MODEL/config.json\" && test -r \"$DSV41_HIF4_PACKED_DIR/index.json\"\n\"$VLLM_PY\" - <<'PY'\nimport sys, torch, torch_npu, vllm, vllm_ascend\nfrom importlib.metadata import version\nfrom vllm_ascend.quantization import hif4_offline_weights as offline\nprint(sys.executable, {p: version(p) for p in (\"torch\", \"torch-npu\", \"vllm\", \"vllm-ascend\")})\nprint(\"离线模块\", offline.__file__, \"可见卡数\", torch.npu.device_count())\nassert torch.npu.device_count() == 4\nPY"
 ],
 [
  "lab.html#4-配置推理容器把环境与路径对齐",
  "四卡端到端实操",
  "模块路径应指向打过补丁的完整插件。若 Python 模块找到了而 .so 或自定义算子无法加载，检查已编译插件与当前源码、TorchNPU、CANN 是否配套。复用已构建镜像时，也可直接使用镜像里打过同一份补丁且带编译产物的完整插件目录作为 PYTHONPATH，按第 2 步清单在该目录核验。单独复制仓库里的 10 个 Python 文件无法提供这些编译产物。"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "5. 改启动脚本：先辨认谁设置变量，谁真正启动服务"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "启动脚本怎样选中离线专家？"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "仓库提供两层启动脚本。外层 serve.sh 检查离线目录，再调用内层；内层 serve_routed_hif4.sh 的末行才执行 Python。只修改外层的实验根目录，内层原有的绝对路径仍会生效。练习时直接用 env.sh 完成外层的配置，在内层副本中改三处，便于看清参数从哪里来。外层原件 · 内层原件"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "cp \"$KIT/serve_routed_hif4.sh\" /work/serve-study.sh\nvi /work/serve-study.sh"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "找到的位置"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "改成什么"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "为什么"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "export DSV41_MODEL=\"$root/models/DeepSeek-V4.1-Flash-1017\""
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "export DSV41_MODEL=\"${DSV41_MODEL:?先加载 env.sh}\""
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "保留刚才核对过的模型路径"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "末行 exec 后的绝对 Python 路径"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "\"$VLLM_PY\""
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "启动已验证的解释器"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "同一行 serve 后的绝对模型路径"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "\"$DSV41_MODEL\""
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "CLI 的位置参数也要指向原始模型目录；离线目录由加载器另读"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "vi 中按 i 编辑，按 Esc 后输入 :wq 保存退出。用下面两条命令检查自己的修改。第一条检查引号和续行，第二条显示实际变化；diff 显示差异时返回 1 是正常结果。"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "bash -n /work/serve-study.sh\ndiff -u \"$KIT/serve_routed_hif4.sh\" /work/serve-study.sh || test \"$?\" -eq 1"
 ],
 [
  "lab.html#5-改启动脚本先辨认谁设置变量谁真正启动服务",
  "四卡端到端实操",
  "第一次复现时，保持这组参数：--data-parallel-size 4 --tensor-parallel-size 1 --enable-expert-parallel 对应四进程专家切分；--quantization deepseek_v4_fp8 选模型量化入口；enable_dsv41_hif4_routed_w4a4=true 选路由专家实现；--enforce-eager 与禁用 fused MC2 等选项匹配已验证路径。保留内层原有的 JSON 引号、Engram 卸载设置、回环监听地址和 8000 端口。使用离线权重还取决于环境里的 DSV41_HIF4_PACKED_DIR。"
 ],
 [
  "lab.html#6-先用四张卡回放三个层再拉起整个模型",
  "四卡端到端实操",
  "6. 先用四张卡回放三个层，再拉起整个模型"
 ],
 [
  "lab.html#6-先用四张卡回放三个层再拉起整个模型",
  "四卡端到端实操",
  "服务启动前确认四卡空闲。回放脚本用同一份真实权重和合成输入，先走在线参考路径，再安装离线权重，逐值比较展开结果和两次投影。这个检查能在加载整模型之前定位专家映射、编码或尺度问题。"
 ],
 [
  "lab.html#6-先用四张卡回放三个层再拉起整个模型",
  "四卡端到端实操",
  "source /work/env.sh\nexport RUN=$(mktemp -d /work/run-XXXXXXXX)\nprintf '%s\\n' \"$RUN\"  # 另一个终端要使用这个目录\nset -o pipefail\n\"$VLLM_PY\" -m torch.distributed.run --standalone --nproc-per-node=4 \\\n  \"$KIT/verify_loading.py\" \"$DSV41_MODEL\" \"$DSV41_HIF4_PACKED_DIR\" 2>&1 | tee \"$RUN/replay.log\""
 ],
 [
  "lab.html#6-先用四张卡回放三个层再拉起整个模型",
  "四卡端到端实操",
  "四卡抽样回放与整模型加载分别检查什么？"
 ],
 [
  "lab.html#6-先用四张卡回放三个层再拉起整个模型",
  "四卡端到端实操",
  "应有 rank 0–3 各一条摘要，层号为 0、20、39，both_projection_outputs_exact 为 true。按抽样方案，每个 rank 应核对 212,336,640 个权重元素。每卡抽 3 层，每层取 2 个专家，每个专家有 gate、up、down 三个矩阵，每个矩阵含 5120 × 2304 个元素。因此四卡合计核对 4 × 3 × 2 × 3 × 5120 × 2304 = 849,346,560 个元素。这里比较的是在线与离线 HiF4，原生组的任务成绩要另测。若报 Native source mismatch，先查离线包对应的 checkpoint、gate/up 顺序和专家映射。回放脚本"
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "7. 启动服务，用另一个终端发一条真的推理请求"
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "在刚跑完回放的终端 A 执行。先查端口是否已有监听；若有人在用，协调空闲端口，并同步修改启动和客户端设置。下面沿用 8000。"
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "ss -lnt | grep ':8000 ' || true\ncp /work/serve-study.sh \"$RUN/\"\ngit -C /work/course rev-parse HEAD > \"$RUN/course-commit.txt\"\n\"$VLLM_PY\" -m pip freeze > \"$RUN/packages.txt\"\nbash \"$RUN/serve-study.sh\" 2>&1 | tee \"$RUN/serve.log\""
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "保持 A 前台运行。在宿主机另开终端，执行 docker exec -it hif4-study bash（复用已有容器时换成其名称）。在这个终端 B 中执行下列命令，将 RUN 填为 A 打印的目录。"
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "source /work/env.sh\nexport RUN=/work/替换为刚才的run目录\ngrep 'Loaded offline routed HiF4 weights for' \"$RUN/serve.log\" | tail\ncurl -fsS http://127.0.0.1:8000/v1/models | \"$VLLM_PY\" -m json.tool"
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "先等加载结束。按日志中的 worker 标识和层号去重核对，应覆盖 4 个 rank 各 40 个层。同一句 w13/w2 命中日志在线和离线都可能出现。接口就绪后，模型列表应有 dsv41，再真正生成一次："
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "curl -fsS http://127.0.0.1:8000/v1/chat/completions \\\n  -H 'Content-Type: application/json' \\\n  -d '{\"model\":\"dsv41\",\"messages\":[{\"role\":\"user\",\"content\":\"请用一个数字回答：一加一等于几？\"}],\"temperature\":0,\"max_tokens\":128,\"stream\":false}' \\\n  -o \"$RUN/smoke.json\"\n\"$VLLM_PY\" - \"$RUN/smoke.json\" <<'PY'\nimport json, sys\nr = json.load(open(sys.argv[1]))\nc = r[\"choices\"][0]\nprint(\"模型\", r[\"model\"], \"生成 token 数\", r[\"usage\"][\"completion_tokens\"])\nprint(\"结束原因\", c[\"finish_reason\"], \"回复\", c[\"message\"].get(\"content\"))\nassert r[\"usage\"][\"completion_tokens\"] > 0\nPY"
 ],
 [
  "lab.html#7-启动服务用另一个终端发一条真的推理请求",
  "四卡端到端实操",
  "把“产生了 token”和“最终答案正确”分别核验。若结束原因为 length 且正文为空，查看原始响应里的推理字段，并给同一个问题更大的输出预算再试。保存响应供后续核对。"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "8. 用 AISBench 发一题，读懂第一份成绩"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "在能通过同一地址访问服务的评测环境中操作。若评测在同一容器的新终端，沿用上面的 RUN。准备已安装 AISBench 的解释器环境、AISBench 源码和对应 GPQA Diamond 数据。客户端从 AISBench 源目录启动，数据位置由该版本的题集配置决定。先打开配置中引用的数据类或路径，确认它能读到本地题库。"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "若还没有评测环境，在容器中单独创建客户端虚拟环境。下面给出官方源码安装路线。需要和已有成绩对照时，在安装前先切到同一 AISBench 提交，并使用同一份题库。AISBench 安装说明"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "git clone https://github.com/AISBench/benchmark.git /work/aisbench\npython3.12 -m venv /work/bench-venv\ncd /work/aisbench\n/work/bench-venv/bin/python -m pip install -e . --use-pep517\n/work/bench-venv/bin/python -m pip install -r requirements/api.txt -r requirements/extra.txt\n/work/bench-venv/bin/ais_bench -h\ngit rev-parse HEAD > \"$RUN/aisbench-commit.txt\""
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "下例采用刚创建的评测目录。若用已有环境，换掉前两个路径。客户端和服务共用宿主机网络时，回环地址才能访问本例服务。"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "export AISBENCH_SRC=/work/aisbench\nexport AISBENCH_BIN=/work/bench-venv/bin/ais_bench\nexport MODEL_HOST=127.0.0.1 MODEL_PORT=8000 MODEL_NAME=dsv41\ntest -x \"$AISBENCH_BIN\"\nfind \"$AISBENCH_SRC\" -name gpqa_gen_0_shot_cot_chat_prompt.py\nBATCH_SIZE=1 bash /work/course/scripts/run-aisbench.sh gpqa \"$RUN/gpqa-one\" 1\nfind \"$RUN/gpqa-one\" -type f | sort"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "怎样从一次请求追到逐题得分？"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "末尾的 1 限制题数，BATCH_SIZE=1 控制一次发多少条。先在 command.txt 核对客户端参数，在 predictions/ 读原话，再去 results/ 的逐题 details 对照提取值、参考答案和得分。即使这题判错，只要发题、生成、提取和计分都能追溯，就跑通了评测链。重跑时换新输出目录。需要全量时去掉最后的题数参数，并为两组固定相同题集、提示词和预算。评测脚本 · 单题判分详解 · 成对补测规则"
 ],
 [
  "lab.html#8-用-aisbench-发一题读懂第一份成绩",
  "四卡端到端实操",
  "结束自己的练习时，回终端 A 用 Ctrl+C 停止自己前台启动的服务，再用 ss -lnt 和 npu-smi info 确认端口和设备释放。保留 RUN 内的启动副本、版本、回放日志、原始响应和评分文件，供下次复核。"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "离开教程后，用这张表自己定位"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "眼前的现象"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "第一项检查"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "能缩小到哪一步"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "宿主机能看卡，容器看不到四卡"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "容器设备映射、可见设备号、驱动挂载与 Python 导入"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "环境或运行时"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "模块导入成功，启动却不认 CLI 参数"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "对照服务实际使用的 Python、vLLM 主仓版本和该版本的 serve 帮助"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "核心框架和插件配套"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "端口可访问，找不到逐层离线加载日志"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "查监听进程、运行环境里的离线目录、完整穿刺开关和实际导入文件"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "服务身份或分派"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "卡在加载、内存不足"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "分开看磁盘、主机内存、/dev/shm 与单卡显存，核对 Engram 卸载和已有占用"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "加载阶段及内存位置"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "手动请求成功，AISBench 找不到数据或缺少答卷"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "核对客户端工作目录、题库路径、模型别名、HTTP 日志"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "客户端与评测数据"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "想证明离线版更快"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "同模型、同卡、同输入和输出预算做成对计时，分别记录加载和生成时间"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "单专家回放与端到端性能各自的证据"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "独立验收：合上本页，重新说出原模型目录、离线目录、补丁源码目录和 Python 解释器各被谁读取。再用自己的 RUN 文件回答三个问题：哪一行证明用上了离线权重？哪一份响应证明模型生成过 token？哪一条评分明细能解释这道题的得分？能沿这三条证据回到相应脚本，就具备了迁移路径、重新启动和独立排查的基础。"
 ],
 [
  "lab.html#离开教程后用这张表自己定位",
  "四卡端到端实操",
  "返回课程总目录"
 ],
 [
  "coding.html#",
  "手写离线 HiF4",
  "第 2 步源码实作：没有 patch，怎样写出离线 HiF4 路由专家？"
 ],
 [
  "coding.html#",
  "手写离线 HiF4",
  "你手上有启动命令、原始模型、离线 HiF4 的文件约定，以及一份干净的 vLLM-Ascend。任务是让一个被选中的专家在做 gate/up 和 down 投影时，分别使用离线权重。先回答两个问题：模型在什么时候已经知道“这份权重属于谁”？运行到哪一步才知道“今天哪些专家要算”？ 前者决定加载函数放哪里，后者决定展开函数放哪里。"
 ],
 [
  "coding.html#",
  "手写离线 HiF4",
  "从端到端实操第 2 步中的固定提交开始，在未应用补丁的完整源码中练习。沿用那一章的 PLUGIN、KIT。这一课的代码片段分别用于独立运行、局部接线或说明文件布局；每处都链接了完整接口以便核对。做第一遍时只打开上游源码，写完自己的函数再看参考答案。"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "一、从一个已知字符串找到三个改动位置"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "在插件源码根目录分三次搜。每次先读命中的函数上下文，再决定下一个搜索词。命令针对 c12397a088f7e63ed9defae66ac98faffee88b81。"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "cd \"$PLUGIN\"\ngit rev-parse HEAD\nrg -n '\"deepseek_v4_fp8\"|\"ds_w4a8_moe\"' vllm_ascend/quantization\nrg -n 'class AscendFusedMoEMethod|def process_weights_after_loading|self.quant_method.process_weights_after_loading' vllm_ascend/quantization/method_adapters.py\nrg -n 'class AscendW4A8MXFP|def process_weights_after_loading|FRACTAL_NZ' vllm_ascend/quantization/methods/w4a8/w4a8_mxfp4.py\nrg -n 'def apply_moe_mlp|supports_fused_activation|apply_gmm1|apply_act_quant|apply_gmm2' vllm_ascend/ops/fused_moe/moe_mlp.py"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "你要找的时刻"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "在原代码里看到了什么"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "据此做的决定"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "为这一层挑实现"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "fp8_config.py 的 get_quant_method 先处理 LinearBase，然后在 fused MoE 且专家权重是 fp4 时，按 ds_w4a8_moe 取类并套上 AscendFusedMoEMethod"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "在这个窄分支里选新类，普通投影和关闭实验开关时仍走原分支。上游分派"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "模型权重刚刚就位"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "适配器把 process_weights_after_loading(layer) 转发给所选类；原生 MoE 方法在此把权重调整为 NPU 分组乘法用的布局"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "新类继承原权重分配接口，重写此钩子。在原始行顺序仍可核对时，校验来源并安装离线编码。上游适配器"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "token 已分到本地专家"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "apply_moe_mlp 有融合与分步两个分支。分步路径是 apply_gmm1 → 激活函数 → apply_act_quant → apply_gmm2"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "给新类实现两次投影；每次都带上自己的权重、激活和专家分段，沿用框架门控。上游 MLP 调用处"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "加载时安装权重，前向时选中专家"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "```mermaid\nflowchart TD\n  A[\"配置按层选专家方法\"] --> B[\"模型加载完成 · process_weights_after_loading\"]\n  B --> C[\"本地专家槽位保存 HiF4 编码，主机保存尺度\"]\n  A --> D[\"token 分发完成 · apply_gmm1 或 apply_gmm2\"]\n  C --> E[\"按当前槽位取权重并展开 BF16\"]\n  D --> E\n  D --> F[\"按 HiF4 舍入本次激活\"]\n  E --> G[\"F.linear\"]\n  F --> G\n```"
 ],
 [
  "coding.html#一从一个已知字符串找到三个改动位置",
  "手写离线 HiF4",
  "定位验收：回到干净基线，解释为什么搜不到 install_offline 也能找到它未来的调用者。若在普通线性层的同名加载方法上停住，沿注册名 ds_w4a8_moe 回到 MoE 子类，看其父类定义。"
 ],
 [
  "coding.html#二先写能在-cpu-上验算的展开函数",
  "手写离线 HiF4",
  "二、先写能在 CPU 上验算的展开函数"
 ],
 [
  "coding.html#二先写能在-cpu-上验算的展开函数",
  "手写离线 HiF4",
  "从落盘端反推读取端。打开 convert.py 的 emit，看文件头中 .codes 和 .scales 的类型、形状；再打开 pack.cpp 的 pack_hif4，查 word |= 写入了哪些位。对单个投影矩阵，设 N 是输出行数，K 是每行的输入宽度。取出一个专家后，编码为 uint8[N, K/2]，尺度字为 int32[N, K/64]。每块 64 个元素恰好是 32 个编码字节和 1 个四字节尺度字。文件头写法 · 位布局的写入方"
 ],
 [
  "coding.html#二先写能在-cpu-上验算的展开函数",
  "手写离线 HiF4",
  "以同一行第 k 个元素为例，先在所属的 64 元素块里定位。块内位置为 j。一个字节装两个码，偶数 j 读低半字节，奇数 j 读高半字节。每个四位码用最高位表示正负，低三位表示 0–7 的幅值。尺度字从低到高依次存 8 位公共尺度、8 个八元组标志、16 个四元组标志。下面这个慢函数可在有 PyTorch 的普通电脑上整段运行，先用它当自己的判卷器。"
 ],
 [
  "coding.html#二先写能在-cpu-上验算的展开函数",
  "手写离线 HiF4",
  "import torch\n\ndef expand_one_block(codes, word):\n    assert len(codes) == 32\n    word = int(word) & 0xffffffff\n    base = word & 255\n    scale = (1 + (base & 3) / 4) * 2.0 ** ((base >> 2) - 48)\n    values = []\n    for j in range(64):\n        byte = int(codes[j // 2])\n        nibble = (byte >> (4 * (j % 2))) & 15\n        exp8 = (word >> (8 + j // 8)) & 1\n        exp4 = (word >> (16 + j // 4)) & 1\n        step = scale * 2 ** (exp8 + exp4) / 4\n        value = (nibble & 7) * step\n        values.append(-value if nibble & 8 else value)\n    return torch.tensor(values, dtype=torch.bfloat16)\n\n# 公共尺度 0.875，第一个八元组和四元组的标志均为 1。\ncodes = bytes([0x27]) + bytes(31)\nword = 0x000101BF\ndecoded = expand_one_block(codes, word)\nassert decoded[:2].tolist() == [6.125, 1.75]\n# 改第二个码的符号；低半字节代表的第一个数应保持原值。\nassert expand_one_block(bytes([0xA7]) + codes[1:], word)[:2].tolist() == [6.125, -1.75]\n# 将同一个码放在整块每个位置，暴露把局部标志错误广播到整块的问题。\nassert expand_one_block(bytes([0x11]) * 32, word)[[0, 4, 8]].tolist() == [0.875, 0.4375, 0.21875]"
 ],
 [
  "coding.html#二先写能在-cpu-上验算的展开函数",
  "手写离线 HiF4",
  "一个 64 元素块怎样还原前两个权重？"
 ],
 [
  "coding.html#二先写能在-cpu-上验算的展开函数",
  "手写离线 HiF4",
  "第一个字节的低位是 7，高位是 2。前两个位置的格距都是 0.875，所以有效权重分别是 6.125、1.75。写设备版时保持这条算式，改成按块并行读码和尺度、按原行顺序写出 BF16[N,K]。最后一个 program 的多余块需要掩码。参考 Triton 实现里的指数常数 77 来自 127 − 48 − 2：构造 FP32 指数时加偏置 127，公共尺度解偏置减 48，格距的除 4 再减 2。设备版 expand 与内核"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "三、在有正确答案的前提下写专家方法"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "在线参考怎样分两步迁移到离线实现？"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "干净上游提供 W4A8 方法。若从零实现，先写出可以对照的慢路径，再把静态权重搬到加载阶段。手写过程中建议分两次保存代码：第一次能用原 MXFP4 权重跑通在线参考；第二次才启用离线文件。已有在线实现时可直接从下一节开始。"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "在 ascend_config.py 的 AscendConfig 增加布尔字段 enable_dsv41_hif4_routed_w4a4: bool = False。若复现项目的旧入口实验，一并保留默认关闭的 enable_dsv41_hif4_fake_quant。回到第一节定位的 fp4 专家分支，开关打开才返回 AscendFusedMoEMethod(HiF4RoutedReference(), layer.moe_config)。先保留本例的适用条件：DeepSeek V4.1、eager、关闭 fused MC2、共享专家单独执行、旧入口舍入关闭。不满足时给出明确错误。核对实现"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "在 quantization/methods/w4a8/hif4_routed.py 新建类，继承注册到 ds_w4a8_moe 的类，复用其参数创建逻辑。设 quant_type = QuantType.NONE、fused_activations = frozenset()、supports_eplb = False。复用 AscendUnquantizedFusedMoEMethod.apply(self, **kwargs) 做 BF16 分发；其中的 quant_method=self 会把执行带回新类。否则上游可能送来已经 MXFP8 量化的激活，或直接走融合门控绕开你写的第一次投影。分发入口"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "用一个 _project(ctx, x, key) 服务两个调用者。第一次传 ctx.hidden_states, \"w13\"，第二次传门控后的 hidden_states, \"w2\"。门控由框架执行；apply_act_quant 在有 topk_scales 时乘入路由系数并恢复输入 dtype，返回 (hidden_states, None)。把激活舍入放在两次投影各自的入口。先在加载钩子检查原始打包形状并保留原布局，省去原生 W4A8 的 NZ 转换。完整方法签名与返回值"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "建立在线数值参照。给激活实现沿最后一维的 fake_quant_hif4_bf16；权重先逐半字节解 MXFP4，用每 32 个数的原尺度还原，再对解出的矩阵调用相同 HiF4 舍入。把两个 BF16 张量送给 F.linear。这条慢路径可以先在 CPU 写通；仓库的 NPU 参考另用 Triton 合并权重解码和舍入。用 CPU 课的输入分别只改 W、只改 A、同时改，结果应依次为 45.5、45、46.5。若失败，先查半字节顺序、尺度舍入或激活是否重复舍入。激活舍入 · 在线参考及 CPU 算例"
 ],
 [
  "coding.html#三在有正确答案的前提下写专家方法",
  "手写离线 HiF4",
  "完整服务快照还含四卡 prefill 通信选择和 packaged attention 算子包入口适配，分别在 ascend_forward_context.py 和 ops/packaged_attention.py。若错误出在 prefill 通信或 attention 导入，先与相应文件核对；改权重解码公式不会改变这两处行为。四卡通信快照 · 算子包入口"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "四、写 install_offline：先定位槽位，再替换字节"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "给加载器一个明确的接口：install_offline(layer, layer_index, directory)。它在模型加载后运行，此时该 rank 的原始权重已填好。先读 index.json 校验格式、40 层、每层 384 个专家、每分片 8 个专家，再读 layer.ascend_expert_map。这个映射按全局专家号索引，取出的值才是本卡槽位，负值跳过。比如全局专家 95 被放在槽 0，则文件是 experts-088-095.safetensors，读文件内下标 7，写卡上槽 0。用 rank × 96 + slot 猜专家身份，会在槽位顺序变化时把别人的权重装进来。"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "磁盘投影"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "写入本卡的目标视图（Python 切片）"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "单专家编码形状"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "w1，gate"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "w13_weight[slot, :2304]"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "[2304, 2560]"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "w3，up"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "w13_weight[slot, 2304:4608]"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "[2304, 2560]"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "w2，down"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "w2_weight[slot, :]"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "[5120, 1152]"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "全局专家 95 如何写入本卡槽位 0？"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "按下列顺序写。先用笔写出“层号、全局号、分片内号、槽号、投影名”五项，确认每一项取自哪里，再做原地写入。"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "检查映射长度和所有非负槽位恰好覆盖 0..本地专家数−1 各一次。映射缺失时，只有全部 384 个专家都在本地才能按全局顺序处理。核验 w13、w2 的矩阵形状，当前布局适用 TP=1、未填充的主模型专家。"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "对每个投影预分配主机锁页尺度张量 [本地专家数, N, K/64]，dtype 为 int32。若从编码形状读到的是 half_k = K/2，最后一维就是 half_k // 32。这里每 64 个数只有一个新尺度字；原 MXFP4 每 32 个数一个尺度，两者长度不同。"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "按分片把已归属本卡的专家归组。每个文件先校验清单中的 SHA-256；再对目标槽位中原始编码字节接原始尺度字节计算指纹，核对 source_tensors[\"全局号.投影名\"]。两者通过后才将该投影的 .codes 复制到原编码缓冲、.scales 复制到对应主机行。读 safetensors 时先切出本专家，源码使用 get_slice。"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "全层完成后将主机张量字典挂到 layer._hif4_offline_scales，再清空两份原生尺度。加载钩子先检查完成标记，防止成功安装后重复解释字节。若中途发现坏分片，原地更新可能已覆盖前面的槽位；终止本次加载并从原 checkpoint 重新创建 layer 后再试。完整安装顺序"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "写循环时，下面是最容易写反的几行。它们放在“文件哈希通过，已取出当前专家和投影”的循环体内。以 expert=95, slot=0, first=88, proj=\"w3\" 代入，先读出一个 up 矩阵，再看它写入 w13 的哪一半。这里的 host 是第二步创建的主机张量字典。"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "key, rows = {\n    \"w1\": (\"w13\", slice(0, 2304)),\n    \"w3\": (\"w13\", slice(2304, 4608)),\n    \"w2\": (\"w2\", slice(None)),\n}[proj]\ntarget = getattr(layer, key + \"_weight\")[slot, rows].view(torch.uint8)\nold_scale = getattr(layer, key + \"_weight_scale\")[slot, rows].view(torch.uint8)\ndigest = hashlib.sha256(target.cpu().contiguous().numpy())\ndigest.update(old_scale.cpu().contiguous().numpy())\nif digest.hexdigest() != item[\"source_tensors\"][f\"{expert}.{proj}\"]:\n    raise ValueError(f\"源权重不匹配：专家 {expert}，投影 {proj}\")\nfile_row = expert - first\ntarget.copy_(shard.get_slice(proj + \".codes\")[file_row])\nhost[key][slot, rows].copy_(shard.get_slice(proj + \".scales\")[file_row])"
 ],
 [
  "coding.html#四写-install_offline先定位槽位再替换字节",
  "手写离线 HiF4",
  "接线时，在新类的 process_weights_after_loading 中读取 DSV41_HIF4_PACKED_DIR。有目录且未安装时，用 extract_layer_index(layer.layer_name) 取层号，调用加载器，成功后才打印加载日志。未设目录时保留在线参考语义。自查：若只设置目录但没有在 get_quant_method 里选中新类，你的加载器会执行吗？沿第一节的适配器调用就能找到答案。"
 ],
 [
  "coding.html#五写前向同一个专家槽位贯穿编码尺度和-token",
  "手写离线 HiF4",
  "五、写前向：同一个专家槽位贯穿编码、尺度和 token"
 ],
 [
  "coding.html#五写前向同一个专家槽位贯穿编码尺度和-token",
  "手写离线 HiF4",
  "在 _project 把 key 对应的本层尺度传给 grouped_linear(..., offline_scales=...)。给新参数默认值 None 以兼容在线调用。先按 HiF4 对 x 舍入一次，再按 group_list_type 将已分发的行切成专家段。类型 1 是各槽行数，类型 0 是累计结束位置，类型 2 给出专家与行数的对。输出预置为零，只覆盖实际 token 行，给可能存在的填充行留下确定的值。"
 ],
 [
  "coding.html#五写前向同一个专家槽位贯穿编码尺度和-token",
  "手写离线 HiF4",
  "三种分组写法指向相同的 token 行"
 ],
 [
  "coding.html#五写前向同一个专家槽位贯穿编码尺度和-token",
  "手写离线 HiF4",
  "下面是在循环体内要写的离线分支。这里的 expert 已经是本地槽位；start:end 是这个槽位收到的 token 行。零行跳过，并在切片前检查专家范围、计数和结束位置。"
 ],
 [
  "coding.html#五写前向同一个专家槽位贯穿编码尺度和-token",
  "手写离线 HiF4",
  "metadata = offline_scales[expert].to(x.device, non_blocking=True)\nweight = expand(packed[expert], metadata)\noutput[start:end] = F.linear(x[start:end], weight)"
 ],
 [
  "coding.html#五写前向同一个专家槽位贯穿编码尺度和-token",
  "手写离线 HiF4",
  "offline_scales is None 时沿用在线分支，从原 MXFP4 权重和原尺度重建。已安装离线编码后必须选上面这条路；否则会把同样宽度的 4 位字节解释成另一种格式。按上图的计数 [2,0,3] 手推，槽 0 写第 0、1 行，槽 1 跳过，槽 2 写第 2 到 4 行。第 5 行是填充行，保持为零。第一次投影返回 4608 列，门控后变成 2304 列；第二次换用 w2 的编码和尺度，输出回到 5120 列。完整分段循环"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "六、怎样证明这是自己写对的？"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "顺序"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "动作"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "能排除什么错误"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "一个块"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "运行第二节三个断言，再用落盘端导出的真实块比较设备 expand 与独立参考"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "半字节颠倒、符号丢失、局部尺度的位号错误"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "一个专家"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "用同一份原生权重走在线参考；离线安装后分别比较 w13、w2 展开的 BF16，再比较两次投影输出"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "精确定位是转换、权重拼接，还是投影前激活发生了变化"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "四张卡"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "回到实操第 6 步，先在新进程运行 verify_loading.py。脚本每卡取两个不同全局专家，以显式映射放入槽 0 和 1，并对第 0、20、39 层做核对"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "揭出“本卡号顺序正好等于文件顺序”一类错误。只对齐形状抓不到它"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "整个服务"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "实操第 7 步确认每个 rank 加载 40 层并检查推理响应，第 8 步再读 AISBench 的单题明细"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "分清源码分支、模型能生成以及任务得分三种验证"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "每个进程只需执行一次 verify_loading.py。脚本对每个抽样层先跑在线参考，再安装离线权重，使用同一份输入逐位比较展开权重和两次投影输出。启动该脚本时，确保环境里没有预先触发额外安装的自定义初始化。第 6 步的运行命令"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "四卡抽样回放与整模型加载分别检查什么？"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "最后在自己的源码工作目录查看 git status --short，逐项说明每个文件承担“配置、加载、展开、前向、验证”中的哪一项。要导出自己的 patch，将本次修改及新增的 Python 文件明确加入暂存区，核对 git diff --cached --stat，再执行 git diff --cached --binary > \"$LAB/my-offline-hif4.patch\"。在另一个干净的同版本 checkout 做 git apply --check。自己写的等价实现可能和课程快照有不同哈希，用数值回放、调用范围和端到端输出验收自己的实现；课程的 SHA-256 清单用于逐字复现原版。"
 ],
 [
  "coding.html#六怎样证明这是自己写对的",
  "手写离线 HiF4",
  "回到实操第 3 步准备离线权重 · 课程总目录"
 ],
 [
  "design.html#",
  "独立设计实验",
  "独立设计实验：只改 down 的输入，能解释多大的差异？"
 ],
 [
  "design.html#",
  "独立设计实验",
  "完整穿刺同时改变两次投影的权重和输入。假设同事问：“输出变了多少是因为第二次乘法的输入被舍入？”原来的两组总分无法单独回答。先固定一次 down 收到的激活和它使用的权重，做一个可验算的局部实验。再决定怎样在服务里提出同样的问题。"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "先写预测，再运行现成实现"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "沿用 CPU 算例，把 [7, 1.5] 当成一行已经过门控的教学输入，其余 62 项为零。down 读取的有效权重前两项为 [6, 1.5]。参考组用解码后的权重和原输入。实验组保留同一权重，只把这行输入按 HiF4 舍入。两组之差应为 (2 − 1.5) × 1.5 = 0.75。这里直接给出了门控的输出，所以这个算例可以隔离 down，却无法衡量上游门控产生了多少误差。"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "观察位置"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "固定输入的参考组"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "只对输入做 HiF4 舍入"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "送入 down 的激活"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "[7, 1.5]"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "[7, 2]"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "同一行有效权重"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "[6, 1.5]"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "[6, 1.5]"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "点积"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "42 + 2.25"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "42 + 3"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "只改变 down 的输入，点积移动多少？"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "在已安装 PyTorch 的环境中，从仓库根目录运行："
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "PYTHONPATH=implementation/vllm-ascend python examples/one_projection.py"
 ],
 [
  "design.html#先写预测再运行现成实现",
  "独立设计实验",
  "读取“参考”和“仅 A”两行，应分别得到 44.25 和 45.0。如果读到 45.5，查一下选择的是哪一列开关；如果读到 46.5，说明两侧都做了舍入。打开示例中的循环，沿着 quantize_weight=qw 和 quantize_activation=qa 跟到实现，指出哪一个条件控制激活，哪一个条件控制权重。示例入口 · expert_linear 的两个开关"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "从单次乘法迁移到真实调用链"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "先选清要比较的两条路径。例如，以完整 HiF4 参考路径为基础，比较 w2 的输入“保留门控后的 BF16 值”和“再做 HiF4 舍入”。两个实验臂都保持 w13 的权重与激活舍入、门控实现、路由系数以及 w2 权重舍入相同。这和上面的纸笔题共用同一种控制变量方法；实际权重、输入与参考点都变了，0.75 不能沿用为预期结果。"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "回看两次投影的调用关系"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "读代码时注意两层调用。上层 apply_gmm1 和 apply_gmm2 分别携带键 w13 和 w2，都走 _project。下层 grouped_linear 在给各专家切片之前就对整批 x 舍入，随后调用 expert_linear(..., quantize_activation=False)。这个 False 的含义是“这批输入此前已处理”。如果只改最后这个参数，就无法取回进入共享函数时的原值。上层调用 · 共享函数"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "设计题。 如果给共享函数增加“是否舍入输入”的参数，默认值该怎样选？请先画出两次调用各自传什么，再展开参考设计。"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "默认继续舍入，以兼容现有完整穿刺和回放调用者。由持有投影键的调用方传入选择：w13 在两组都舍入；w2 只在其中一组舍入。条件包住共享函数入口的激活舍入，权重重建与后面的分段计算继续共用。此处是待实现的实验方案。"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "两次投影共用函数，在哪一步控制舍入？"
 ],
 [
  "design.html#从单次乘法迁移到真实调用链",
  "独立设计实验",
  "在同一专家、同一输入上，先比较两组的 w13 输出和门控后的输入，预期这一段逐值相同。再截取 w2 乘法前的激活，用标量舍入参考验证开启组，关闭组应等于传入值。选择至少一个会改变的元素，避免两条路碰巧输出相同。最后给两组传入相同 w2 权重，检查投影结果。若第一处差异已在 w13 出现，应回查开关范围，再解释末端误差。"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "写一份别人能复核的结论"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "准备报告的结论"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "至少要留下的材料"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "读者可以怎样复核"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "只有目标位置发生变化"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "双方配置、代码差异、同输入的中间张量"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "找到第一处不同的值，检查是否正好位于 w2 的输入舍入"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "单专家的输出偏移了多少"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "对照输出 y、实验输出及比较公式"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "用差值的 L2 范数除以 y 的 L2 范数。若 y 全零，改报绝对误差并写明原因"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "模型在这批题上表现如何"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "固定的题号、提示词、预算、逐题答卷与判分"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "数清两组都对、都错、仅一侧对的题；截断题按同一规则处理"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "这条实现耗时怎样"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "硬件、批量、输入输出长度、计时区间与重复测量"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "确认是否计入临时权重重建；参考实现的计时只描述这条执行路径"
 ],
 [
  "design.html#写一份别人能复核的结论",
  "独立设计实验",
  "交付标准。 一页报告能写清比较对象、唯一改动、第一处数值差异、对齐的题数和仍待验证的问题。只运行本页 CPU 命令时，可以报告“固定教学输入下，单投影输出增加 0.75”。四卡任务得分和真实权重下的误差，留给对应实验填写。回看实验对照 · 回看成对补测 · 返回总目录"
 ],
 [
  "weights.html#",
  "转换与加载",
  "DeepSeek-V4.1-Flash-1017 路由专家离线 HiF4 权重"
 ],
 [
  "weights.html#",
  "转换与加载",
  "首次部署请从四卡实操开始。服务需要同时读取原始 checkpoint 和离线专家分片。教程中两者分别挂载到 /model 和 /packed，环境变量 DSV41_HIF4_PACKED_DIR 指向后者。"
 ],
 [
  "weights.html#",
  "转换与加载",
  "目录中 index.json 为完整发布清单。每个 safetensors 文件包含同层连续 8 个全局专家的 w1、w3、w2 编码和尺度。覆盖主模型 40 层、15,360 个路由专家，1,920 个分片。其他模型参数继续从原始模型加载。按四卡实操第 3 步清点文件并回读校验。"
 ],
 [
  "weights.html#",
  "转换与加载",
  "从模型清单定位到一个权重块"
 ],
 [
  "weights.html#数据怎么走",
  "转换与加载",
  "数据怎么走"
 ],
 [
  "weights.html#数据怎么走",
  "转换与加载",
  "convert.py 读取 checkpoint 并组织分片，pack.cpp 在 CPU 上完成 MXFP4 解码与 HiF4 舍入。每 64 个权重占 32 字节编码和 4 字节尺度字。尺度字低 8 位是 E6M2，接着 8 位是每 8 元素的标志，高 16 位是每 4 元素的标志。该布局用于本次 BF16 仿真实现。"
 ],
 [
  "weights.html#数据怎么走",
  "转换与加载",
  "加载时安装权重，前向时选中专家"
 ],
 [
  "weights.html#数据怎么走",
  "转换与加载",
  "当前静态模型加载器先让 vLLM 按正常流程准备本地原生权重；随后对每个本地专家核验原生投影的字节指纹，将持久化 HiF4 编码写入原有显存，并释放原生尺度。HiF4 尺度保存在锁页主机内存。前向时只传本次专家的尺度，在 NPU 临时展开 BF16，w13、w2 各自的输入激活仍实时做 HiF4 舍入。更换 checkpoint 时重新导出并启动服务。"
 ],
 [
  "weights.html#修改位置",
  "转换与加载",
  "修改位置"
 ],
 [
  "weights.html#修改位置",
  "转换与加载",
  "hif4_routed.py 读取 DSV41_HIF4_PACKED_DIR，安装离线权重，并向两次投影传递当前层的尺度。"
 ],
 [
  "weights.html#修改位置",
  "转换与加载",
  "hif4_offline_weights.py 读取 safetensors，校验全局专家到本地槽位的映射及原生权重指纹，实现 NPU 展开 kernel。"
 ],
 [
  "weights.html#修改位置",
  "转换与加载",
  "hif4_routed_reference.py 为命中的专家选择离线展开分支，保留原来的激活伪量化和矩阵乘。"
 ],
 [
  "weights.html#修改位置",
  "转换与加载",
  "hif4_fake_quant.py 实现 BF16 输入的 HiF4 舍入。原来的完整路由穿刺开关和模型分支在 ascend_config.py 和 quantization/configs/fp8_config.py。"
 ],
 [
  "weights.html#修改位置",
  "转换与加载",
  "vllm-ascend-offline.patch 适用于已有在线 HiF4 实验代码。vllm-ascend-complete.patch 适用于干净的 c12397a088f7e63ed9defae66ac98faffee88b81，包含此次离线实现、原有伪量化以及实验所用四卡运行修改。选择与起点匹配的一份补丁即可。"
 ],
 [
  "weights.html#生成权重并验证",
  "转换与加载",
  "生成权重并验证"
 ],
 [
  "weights.html#生成权重并验证",
  "转换与加载",
  "先按四卡实操准备完整插件和挂载目录。不要直接照搬 serve.sh 和 serve_routed_hif4.sh 中的路径。在 Linux 主机的本目录运行以下命令，MODEL_DIR 为原始模型目录、OUT_DIR 为目标目录。转换可按完整分片续跑。"
 ],
 [
  "weights.html#生成权重并验证",
  "转换与加载",
  "g++ -std=c++17 -O3 -march=native -shared -fPIC -pthread pack.cpp -o pack.so\npython3 convert.py \"$MODEL_DIR\" \"$OUT_DIR\" --workers 48"
 ],
 [
  "weights.html#生成权重并验证",
  "转换与加载",
  "运行 verify_loading.py，检查第 0、20、39 层的展开值和两次投影。再启动整模型，逐个核对四个 rank 是否各加载 40 层，发一条短请求检查响应和终止原因。"
 ],
 [
  "weights.html#生成权重并验证",
  "转换与加载",
  "四卡抽样回放与整模型加载分别检查什么？"
 ],
 [
  "weights.html#核对源码版本",
  "转换与加载",
  "核对源码版本"
 ],
 [
  "weights.html#核对源码版本",
  "转换与加载",
  "在本目录运行下列命令，可对照评测容器中的源码、启动脚本和补丁核验本地文件。"
 ],
 [
  "weights.html#核对源码版本",
  "转换与加载",
  "sha256sum -c runtime-source.sha256"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "DeepSeek V4.1 Indexer 的 Q 与 K 缓存量化"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "Indexer 为每个查询挑选可见的历史位置。本次穿刺将参与打分的 Q 和缓存中的 K 从 MXFP4 切换到 HiF4。Indexer 投影、CSA 和 SWA 主注意力缓存继续使用原生配置。与离线路由专家 W4A4 同时开启时，GPQA 测得的是两处量化的联合影响。"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "Indexer 如何选择可见的历史位置？"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "入口"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "数据流"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "quantize_query"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "在 RoPE 后对 Q 做 HiF4 舍入，得到用 BF16 承载的 HiF4 可表示值。"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "write_keys"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "K 经过归一化和 RoPE，再按页号、槽位写入缓存。每个 128 维 K 占 64 字节元素码和 8 字节尺度元数据，无效槽位跳过写入。"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "read_keys、select"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "按请求的页表取回 K，复用离线 HiF4 解码器展开为 BF16。按原有可见范围和候选块筛选位置，将选中的逻辑位置按时间顺序交给稀疏注意力。"
 ],
 [
  "indexer.html#",
  "Indexer 缓存",
  "实现源码 · vLLM-Ascend 接入补丁 · 共用的 HiF4 解码器"
 ],
 [
  "indexer.html#接入-vllm-ascend",
  "Indexer 缓存",
  "接入 vLLM-Ascend"
 ],
 [
  "indexer.html#接入-vllm-ascend",
  "Indexer 缓存",
  "从已接入离线专家实现的 A5 运行源码开始，本次对应的上游版本为 c12397a08。将下面两个路径替换成本机的绝对路径，再执行命令。"
 ],
 [
  "indexer.html#接入-vllm-ascend",
  "Indexer 缓存",
  "PROBE_REPO=/path/to/quantization-probing\nASCEND_SRC=/path/to/vllm-ascend\nINDEXER_DIR=\"$PROBE_REPO/implementation/joint_hif4\"\n\ngit -C \"$ASCEND_SRC\" apply --check \"$INDEXER_DIR/integration.patch\" &&\n    git -C \"$ASCEND_SRC\" apply \"$INDEXER_DIR/integration.patch\" &&\n    cp \"$INDEXER_DIR/indexer_hif4.py\" \"$ASCEND_SRC/vllm_ascend/models/deepseek_v41/indexer_hif4.py\""
 ],
 [
  "indexer.html#接入-vllm-ascend",
  "Indexer 缓存",
  "给新启动的服务设置 PYTHONPATH=\"$ASCEND_SRC:$PYTHONPATH\" 和 DSV41_HIF4_INDEXER=1。该开关控制 Indexer 的 Q 舍入、K 缓存布局和读取路径。原生组使用 DSV41_HIF4_INDEXER=0。两组需各自创建缓存。路由专家的开关和离线权重目录见上述离线专家说明。"
 ],
 [
  "indexer.html#验证",
  "Indexer 缓存",
  "验证"
 ],
 [
  "indexer.html#验证",
  "Indexer 缓存",
  "在已配置好 vLLM、torch_npu、Triton 和配套 A5 算子的 NPU 环境中运行。两个脚本直接调用待测函数。"
 ],
 [
  "indexer.html#验证",
  "Indexer 缓存",
  "export PYTHONPATH=\"$ASCEND_SRC:$PYTHONPATH\"\npython \"$INDEXER_DIR/check_indexer.py\"\npython \"$INDEXER_DIR/check_native_scores.py\""
 ],
 [
  "indexer.html#验证",
  "Indexer 缓存",
  "HiF4 数值与缓存校验 以 BF16 参考实现核对 Q 和解码后的 K，覆盖分页读写、无效槽位、同批多个请求、候选块及因果掩码。"
 ],
 [
  "indexer.html#验证",
  "Indexer 缓存",
  "原生评分对照 对两条评分路径输入相同的、MXFP4 可精确表示的 Q/K。逐个核对分数和选中位置。通过后换成真实输入，用配对流程检查任务表现。"
 ],
 [
  "cache.html#",
  "主机缓存练习",
  "路由专家权重能提前做 HiF4 伪量化吗？"
 ],
 [
  "cache.html#",
  "主机缓存练习",
  "能。 对同一份固定权重，按相同的分组和舍入规则转换一次，以后就可以复用。这次 DeepSeek-V4.1-Flash-1017 实验真正受限的是显存容量：我们用 BF16 存放经过 HiF4 舍入的值，以便交给普通矩阵乘。把全部路由专家这样展开，需要 1,012.5 GiB。现有四张 96 GiB 卡总共只有 384 GiB。"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "跟着同一个专家算两次"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "假设第一个 token 和下一个 token 都被 Router 分给专家 7。专家 7 的权重相同，但两个 token 带来的输入不同。以第一次投影 w13 为例，有两种做法。"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "做法"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "第一个 token 用到专家 7 时"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "下一个 token 又用到专家 7 时"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "运行时权重伪量化"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "解开 MXFP4 权重，按 HiF4 舍入并展开成 BF16，再做矩阵乘"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "重新转换同一份权重，再做矩阵乘"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "权重预计算并缓存"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "加载时已经做完上述转换，取出结果做矩阵乘"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "复用同一份结果。如果缓存放在主机内存，还要传回 NPU"
 ],
 [
  "cache.html#跟着同一个专家算两次",
  "主机缓存练习",
  "两种做法里，w13 的输入都要针对当前 token 做 HiF4 舍入。w13 算出 gate 和 up 两路结果，经过门控后，才得到第二次投影 w2 的输入；这个新输入也要现场舍入。能提前准备的是这两次投影的固定权重。 这里的 gate 属于专家内部，选择专家的是外面的 Router。两次投影的实现 · 权重转换与矩阵乘"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "为什么一展开就接近整个 552B 模型的大小？"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "每个路由专家有三个矩阵。gate 和 up 各有 2,304 × 5,120 个权重，合并为 w13。down 的尺寸为 5,120 × 2,304，对应 w2。每个 BF16 元素占 2 字节。"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "范围"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "BF16 权重数据量"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "单个专家的 w13"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "45 MiB"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "单个专家的 w2"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "22.5 MiB"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "单个专家合计"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "67.5 MiB"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "一层的 384 个专家"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "25.3125 GiB"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "全部 40 层"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "1,012.5 GiB"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "算式是 67.5 MiB × 384 × 40 ÷ 1,024 = 1,012.5 GiB。这些专家合计约 543.6B 个参数，占模型标称 552B 的约 98.5%。因此，只展开路由专家，就已接近整个模型的 BF16 大小。每个 token 只选少数专家能减少当步计算量；若想让任意专家随时从显存取用，仍要为所有专家留位置。模型与四卡部署依据"
 ],
 [
  "cache.html#为什么一展开就接近整个-552b-模型的大小",
  "主机缓存练习",
  "按专家均分，四卡需要 253.1 GiB/卡，八卡也需要 126.6 GiB/卡。这是展开后的权重自身占用；即使原来的 MXFP4 副本可以释放，每卡 96 GiB 依然不够。注意力、KV 缓存及算子工作区还要另外分配显存。这笔账针对当前 BF16 伪量化路径；若要让紧凑的 HiF4 编码直接参与乘法，需要另行验证相应的权重布局和算子。"
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "四卡实验里怎样复用权重？"
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "已有候选实现按层预计算，把转换好的权重放入主机锁页内存。这是固定在物理内存里、方便向 NPU 传输的一块主机内存。运行时只传回这一轮选中的专家权重。缓存层数由 DSV41_HIF4_HOST_CACHE_LAYERS 控制。以缓存 4 层为例，四个进程合计保存约 101.25 GiB 主机权重数据，分配器还可能有额外开销。主机缓存补丁"
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "这份补丁针对在线参考快照。请使用独立的实验副本，勿叠加到 probe.py prepare 生成的离线实现。先在本仓根目录检查它与在线源码是否匹配："
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "git apply --check --directory=implementation/vllm-ascend implementation/hif4-host-cache.patch"
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "要实际回放，准备与在线专家源码一致、能够导入的完整插件副本，设 ONLINE 指向它，MODEL 指向模型目录。以下命令只修改该副本。在已配置的推理环境中先用两个专家检查输出："
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "test -n \"$ONLINE\" && test -d \"$MODEL\" &&\ngit -C \"$ONLINE\" apply --check \"$PWD/implementation/hif4-host-cache.patch\" &&\ngit -C \"$ONLINE\" apply \"$PWD/implementation/hif4-host-cache.patch\" &&\nPYTHONPATH=\"$ONLINE${PYTHONPATH:+:$PYTHONPATH}\" python implementation/validation/benchmark_hif4_host_cache.py \"$MODEL\" --experts 2"
 ],
 [
  "cache.html#四卡实验里怎样复用权重",
  "主机缓存练习",
  "回放脚本使用第 2 层，每轮交替执行两条路径。先核对 exact_outputs 和 host_bytes，再用 median_ms.on_demand 除以 median_ms.host_cache。比值小于 1 说明缓存路径在该样本上更慢。计时包含主机传输，整模型吞吐需另测。"
 ],
 [
  "cache.html#和-eager图模式是什么关系",
  "主机缓存练习",
  "和 eager、图模式是什么关系？"
 ],
 [
  "cache.html#和-eager图模式是什么关系",
  "主机缓存练习",
  "预计算决定“什么时候转权重”，eager 和图模式决定“怎么给 NPU 下发操作”。 在 eager 下，程序运行到某一步时就发起相应的操作；图模式可以把适合重复执行的一段操作记录下来，后续整段重放。如果记录的操作包含权重转换，每次重放仍会做转换。要让固定权重只转一次，得把转换移到加载阶段，并保留结果。"
 ],
 [
  "cache.html#和-eager图模式是什么关系",
  "主机缓存练习",
  "本次参考实现显式要求 --enforce-eager。原来的现场转换和候选的主机缓存都能在这个模式下工作。比较缓存效果时，两组都保持 eager。HiF4 模式检查"
 ],
 [
  "graph.html#",
  "NPU 局部图",
  "把路由专家的两段 HiF4 投影录成 NPU 图"
 ],
 [
  "graph.html#",
  "NPU 局部图",
  "这份操作说明适用于已经跑通离线 HiF4 路由专家的 vLLM-Ascend 服务。每生成一个 token，路由可能选中不同的专家。只要设备、执行流、输入形状和权重形状相同，就可以把新数据拷入固定缓冲区，重放同一张投影图。gate/up（w13）和 down（w2）分别录图。路由、跨卡通信、Indexer 和主注意力在图外执行。离线 HiF4 部署说明"
 ],
 [
  "graph.html#1-给离线运行代码打补丁",
  "NPU 局部图",
  "1. 给离线运行代码打补丁"
 ],
 [
  "graph.html#1-给离线运行代码打补丁",
  "NPU 局部图",
  "在容器中准备两个路径。PROBE_REPO 指向本仓库；RUNTIME 指向一份可编辑的、已经能加载离线权重的运行代码，其下应有 vllm_ascend/quantization/hif4_routed_reference.py。对首次接入的副本执行以下命令。已有 _ProjectionGraph 的部署直接看第二步。"
 ],
 [
  "graph.html#1-给离线运行代码打补丁",
  "NPU 局部图",
  "patch_file=\"$PROBE_REPO/implementation/graph_hif4/local-projection.patch\"\n(cd \"$RUNTIME\" && git apply --check \"$patch_file\" && git apply \"$patch_file\")\nexport PYTHONPATH=\"$RUNTIME${PYTHONPATH:+:$PYTHONPATH}\""
 ],
 [
  "graph.html#1-给离线运行代码打补丁",
  "NPU 局部图",
  "补丁修改 grouped_linear()。先根据路由分组得到每个专家收到的 token 数。走离线 HiF4 路径、位于 NPU、处于无梯度推理且本次所有专家都各自最多收到 4 个 token 时，非空分组使用局部图。只要有一个专家收到 5 个或更多，本次分组调用整体走 eager。这里的 4 指单个专家分到的 token 数，服务的并发请求数可以不同。完整补丁"
 ],
 [
  "graph.html#1-给离线运行代码打补丁",
  "NPU 局部图",
  "一次分组投影何时可以重放？"
 ],
 [
  "graph.html#2-在服务启动前打开开关",
  "NPU 局部图",
  "2. 在服务启动前打开开关"
 ],
 [
  "graph.html#2-在服务启动前打开开关",
  "NPU 局部图",
  "export DSV41_HIF4_LOCAL_GRAPH=1"
 ],
 [
  "graph.html#2-在服务启动前打开开关",
  "NPU 局部图",
  "沿用已跑通的离线服务启动命令。保持 DSV41_HIF4_PACKED_DIR 指向可读的离线权重目录，--additional-config 中的 enable_dsv41_hif4_routed_w4a4 为 true，并确认 worker 最终导入的是第一步打过补丁的运行代码。可以保留 --enforce-eager，因为这里由专家代码显式调用 torch.npu.NPUGraph()。局部图开关在 Python 模块导入时读取；做开关对照时分别启动服务，将该变量设为 0 或 1。离线启动脚本"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "3. 跟一次录图和重放"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "时机"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "代码做什么"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "第一次遇到某个形状"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "分配固定的激活、权重码、尺度缓冲区，在专用 NPU 流上预热 3 次。进入 with torch.npu.graph(...)，依次录下输入激活的 HiF4 舍入、权重从 HiF4 展开到 BF16、线性投影。"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "同形状再次出现"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "将当前激活、当前专家的权重码和尺度拷入缓冲区，执行 graph.replay()，再把结果拷到当前专家对应的输出位置。"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "从 gate/up 切到 down"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "两段投影的权重形状不同，各自匹配对应的图。相同设备和流上的不同层、不同专家可以复用形状匹配的图。"
 ],
 [
  "graph.html#3-跟一次录图和重放",
  "NPU 局部图",
  "离线转换提前算好了权重的 HiF4 编码。每次重放仍然会展开本次专家的权重，再进行 BF16 乘法。因此图能省下逐项下发操作的开销，权重展开和数据拷贝仍有耗时。录图与重放实现"
 ],
 [
  "graph.html#4-检查确实生效并读懂速度",
  "NPU 局部图",
  "4. 检查确实生效，并读懂速度"
 ],
 [
  "graph.html#4-检查确实生效并读懂速度",
  "NPU 局部图",
  "先发一个会生成多个 token 的短请求，再在服务日志里查 Captured offline HiF4 projection graph。对这份 TP=1 的模型，日志中的权重码形状 (4608, 2560) 对应 gate/up，(5120, 1152) 对应 down。每个新图只打印一次捕获记录；日志行数不能用作重放次数。"
 ],
 [
  "graph.html#4-检查确实生效并读懂速度",
  "NPU 局部图",
  "核对数值时，在空闲测试卡上使用服务的 Python 环境和同一份补丁运行下面的脚本。脚本使用进程可见的第 0 张 NPU，交替开关局部图，覆盖专家切换、空分组和超过 4 个 token 的回退。"
 ],
 [
  "graph.html#4-检查确实生效并读懂速度",
  "NPU 局部图",
  "python \"$PROBE_REPO/implementation/graph_hif4/check_grouped.py\" \\\n  \"$DSV41_HIF4_PACKED_DIR\" /tmp/hif4-grouped-times.json"
 ],
 [
  "graph.html#4-检查确实生效并读懂速度",
  "NPU 局部图",
  "打开校验脚本生成的 JSON。先核对 bitwise_equal 和捕获图数 graphs，再分别对 w13、w2 计算 eager_p50_ms / graph_p50_ms。比值大于 1 才说明该段耗时缩短。若输出不一致，先按断言给出的轮次和分组类型复查输入。"
 ],
 [
  "graph.html#4-检查确实生效并读懂速度",
  "NPU 局部图",
  "要测整机收益，在同一份联合 HiF4 配方上只切换局部图开关，固定卡数、请求、并发和生成长度，两边都预热后再统计输出 token/s。分别记录所有卡的总输出吞吐和每请求速度。"
 ]
];
