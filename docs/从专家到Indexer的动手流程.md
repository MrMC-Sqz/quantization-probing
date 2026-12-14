# 从干净插件到两组可配对的答卷

本例使用 DeepSeek-V4.1-Flash-1017 和 vLLM-Ascend 的 `c12397a08`。先核对专家的两次投影，再接入 Indexer，最后比较原生组与联合组。下面的命令从本仓库根目录执行。推理端使用能运行原模型的 Linux 四卡环境；CPU 点积只需要 PyTorch，运行单测还需 pytest。请先在仓库根目录打开终端。若还没有四卡容器、完整插件或题库，先看[四卡环境与客户端准备](08-离线HiF4端到端实操.md)。本章使用独立的启动入口，无需同时启动另一章的服务。

先通读一遍操作顺序。准备插件并回放专家后，先完成离线转换、四卡回放和 Indexer 检查，再依次启动原生组和联合组。每组都在终端 A 保持服务运行，在终端 B 完成冒烟和采集，再停止 A。若只研究专家，第二组换成 `expert-offline`。

## 第一次动手，先让一次乘法产生可预测的变化

```bash
PYTHONPATH=implementation/vllm-ascend python examples/one_projection.py
PYTHONPATH=implementation/vllm-ascend python -m pytest -q \
  implementation/vllm-ascend/tests/ut/quantization/test_hif4_fake_quant.py
```

跟着 [CPU 算例](../examples/one_projection.py) 看一行输入。激活是 `[7, 1.5, 0, …]`，解码后的专家权重是 `[6, 1.5, 0, …]`。先算两项乘积之和，得到 44.25。给激活做 HiF4 舍入后得到 `[7, 2]`，给权重舍入得到 `[6.125, 1.75]`。两行各自计算分块尺度，因此同一个 1.5 落到不同的刻度。程序依次打印原值、只改 W、只改 A、两边都改的结果，应为 **44.25、45.5、45.0、46.5**。最后一个数包括 BF16 写回的舍入。这个脚本给接下来写的插件提供一个可以独立验算的答案。

## 专家应该改哪里

```text
一行 token 隐藏状态
  → Router 选中专家，框架将 token 分发到本地专家槽
  → x[5120]      → HiF4(x) × HiF4(w13) → gate[2304] 和 up[2304]
  → 框架执行门控 → 得到这次新产生的 h[2304]，按分支乘入路由系数
  → h[2304]      → HiF4(h) × HiF4(w2)  → 输出[5120]
  → 框架合并专家输出
```

顺序决定了改动位置。第一次乘法开始时还没有 `h`，所以第二处激活舍入要放在 down 的乘法入口。上图的乘号表示线性投影；在线参考把舍入后的数放在 BF16 张量里执行 `F.linear`。本例测的是从发布的 MXFP4 专家权重出发，替换权重和激活数值格式后，模型答题如何变化。

| 自己写的顺序 | 在干净源码里找什么 | 要写出的行为 |
|---|---|---|
| 1. 给目标层选方法 | 在 `quantization/configs/fp8_config.py` 找 `ds_w4a8_moe` | 在 FP4 路由专家分支读取默认关闭的 `enable_dsv41_hif4_routed_w4a4`，打开时返回包装了新类的 `AscendFusedMoEMethod`。[完整分派](../implementation/offline_hif4/vllm_ascend/quantization/configs/fp8_config.py) |
| 2. 接管两个乘法入口 | 在 `ops/fused_moe/moe_mlp.py` 找 `apply_gmm1` 和 `apply_gmm2` | 新类沿用 BF16 分发，清空融合激活集合，让框架依次调用 w13、门控、可选系数、w2。两次投影传不同的输入和权重名。[专家方法](../implementation/offline_hif4/vllm_ascend/quantization/methods/w4a8/hif4_routed.py) |
| 3. 写单个专家，再写分组 | 在 `grouped_linear` 看一段 token 对应哪个本地槽 | 激活在本次投影入口舍入一次。按专家段取出原打包权重和尺度，解码 MXFP4，再舍入为 HiF4，完成线性投影。收到零行的专家直接跳过。[解码与分组乘法](../implementation/offline_hif4/vllm_ascend/quantization/hif4_routed_reference.py) |
| 4. 把静态权重移到离线阶段 | 在专家方法找 `process_weights_after_loading` | 转换时保存新编码和尺度。加载时用全局专家号读取，用本地槽号安装，前向只展开命中的权重。同一专家每次输入的激活仍要现场舍入。[打包](../implementation/offline_hif4/pack.cpp) · [加载与展开](../implementation/offline_hif4/vllm_ascend/quantization/hif4_offline_weights.py) |

没有完整插件时，先按[四卡实操第 2 步](08-离线HiF4端到端实操.md)克隆仓库并切到指定提交，回到这里用 `prepare` 接入。若已按该章应用完整专家补丁，`prepare` 会检查已应用的部分并补齐 Indexer。两个终端都在 `/work/course` 设置下面的变量，只需在终端 A 执行一次 `prepare`。

想练习手写，打开[从上游接口写出加载和前向](09-从源码手写离线HiF4.md)。要得到可对照的完整实现，在实验插件副本上执行下面的命令。`prepare` 将专家补丁、Indexer 补丁和新模块应用到指定 checkout；同一份实现可以重复检查。用 `git diff` 看已有文件的改动，用 `git status --short` 找新增文件。

```bash
export COURSE="$PWD"
export PLUGIN=/work/vllm-ascend
export MODEL=/model
export PACKED=/packed
export RUNS=/work/hif4-runs
export KIT="$COURSE/implementation/offline_hif4"
export JOINT="$COURSE/implementation/joint_hif4"
python scripts/probe.py prepare "$PLUGIN"
git -C "$PLUGIN" status --short
export PYTHONPATH="$PLUGIN${PYTHONPATH:+:$PYTHONPATH}"
export ASCEND_RT_VISIBLE_DEVICES=0,1,2,3
```

在已有的 A5 推理 Python 环境中，`python` 应能导入 `torch_npu` 和配套 vLLM；完整插件还要能找到对应的编译产物。单专家回放使用模型自带的 `inference/convert.py` 作为原格式解码对照，并用固定输入分别试四种 W/A 组合。

```bash
python implementation/validation/validate_routed_hif4.py --model "$MODEL" --device npu
```

## 先准备离线权重并回放

已有离线包时跳过转换。若容器按四卡实操只读挂载了 `/packed`，先回宿主机完成[第 3 步转换和校验](08-离线HiF4端到端实操.md)，再回容器执行回放。若使用可写的独立输出目录并预留约 306 GB 和临时空间，可在 Linux 环境直接运行以下转换命令。

```bash
g++ -std=c++17 -O3 -march=native -shared -fPIC -pthread "$KIT/pack.cpp" -o "$KIT/pack.so"
python "$KIT/convert.py" "$MODEL" "$PACKED" --library "$KIT/pack.so"
```

在推理环境确认四卡空闲，运行回放。

```bash
python -m torch.distributed.run --standalone --nproc-per-node=4 \
  "$KIT/verify_loading.py" "$MODEL" "$PACKED"
```

验收时查每个 rank 的 `both_projection_outputs_exact`。脚本在第 0、20、39 层用真实权重核对在线重建、离线展开及两次投影，并故意打乱全局专家号与本地槽号的顺序。

## Indexer 多了一条跨 token 的数据流

```text
当前 Q → 投影、RoPE → HiF4 舍入 ─────────────┐
历史 K → 归一化、RoPE → 按页写入 → 按请求页表读回 ─┴→ 打分 → 选历史位置 → 稀疏注意力
```

新模块里的 `quantize_query` 处理当前 Q。`write_keys` 将 128 维 K 写为 64 字节元素码和 8 字节元数据。`read_keys` 取回请求自己的物理页并展开，`select` 应用可见范围和候选块再选位置。对应的三个已有文件各承担一项责任：`cache_config.py` 分配正确的缓存宽度，`indexer.py` 切换 Q 和 K 的读写及选择路径，`dsa_v41.py` 在跨层使用时选择相应的缓存。Indexer 投影和主注意力缓存继续使用模型原配置。[新增函数](../implementation/joint_hif4/indexer_hif4.py) · [三个文件的逐行改动](../implementation/joint_hif4/integration.patch)

```bash
python "$JOINT/check_indexer.py"
python "$JOINT/check_native_scores.py"
```

第一个脚本检查分页乱序、无效槽位、因果掩码和候选过滤。第二个脚本给新旧评分路径相同的、原格式能精确表示的数，核对分数和所选位置。短提示可能使所有历史位置都落入 top-k，专门的选择测试可以覆盖真正需要排序的情况。

## 启动一组服务并检查日志

两个终端都进入仓库根目录，设置前面的路径变量和推理环境。终端 A 先启动原生组。加 `--dry-run` 可预览命令。每次启动使用新的运行目录。

```bash
python scripts/probe.py serve native --plugin "$PLUGIN" --model "$MODEL" \
  --context 65536 --run "$RUNS/native"
```

终端 B 用 `tail -f "$RUNS/native/serve.log"` 观察日志，就绪后按 Ctrl+C 退出跟踪。执行 `python scripts/probe.py smoke "$RUNS/native"`，检查 `recipe.json`、`serve.log` 和 `smoke.json`。冒烟会核对服务别名、分支标记和生成结果。保持 A 运行，先做下一节的原生组采集。

| 配方 | 专家 | Indexer | 核对项 |
| --- | --- | --- | --- |
| native | 原生 W4A8 | 原生 | 两处穿刺开关都关闭 |
| expert-online | 在线 HiF4 | 原生 | 日志出现 reference projection w13 和 w2 |
| expert-offline | 离线 HiF4 | 原生 | 加 `--packed "$PACKED"`，核对每个 rank 的 40 层加载记录 |
| indexer | 原生 W4A8 | HiF4 Q/K | 日志出现 Joint HiF4 indexer selection active |
| joint | 离线 HiF4 | HiF4 Q/K | 加 `--packed "$PACKED"`，核对加载和 Indexer 两类标记 |

## 让两种配方答同一套题

先在每组服务通过冒烟后，用它自己的运行目录发题。在有 AISBench 和 GPQA Diamond 数据的客户端执行；客户端与服务共享回环地址。固定 `AISBENCH_SRC`、`AISBENCH_BIN`、数据、种子、上下文和预算。采样协议为 temperature=1、top_p=1，代理逐请求核验种子、输出预算并记录真实结束原因。

```bash
export AISBENCH_SRC=/work/aisbench
export AISBENCH_BIN=/work/bench-venv/bin/ais_bench
python scripts/gpqa_probe.py run "$RUNS/native" "$RUNS/native-one" --questions 1
# native 服务运行时采集原生组
python scripts/gpqa_probe.py run "$RUNS/native" "$RUNS/native-16k" --seed 1024
```

原生组完成后在终端 A 按 Ctrl+C，确认端口和设备释放，再在 A 执行：

```bash
python scripts/probe.py serve joint --plugin "$PLUGIN" --model "$MODEL" \
  --packed "$PACKED" --context 65536 --run "$RUNS/joint"
```

在终端 B 等待服务就绪，检查联合组后发题：

```bash
python scripts/probe.py smoke "$RUNS/joint"
python scripts/gpqa_probe.py run "$RUNS/joint" "$RUNS/joint-16k" --seed 1024
python scripts/gpqa_probe.py compare "$RUNS/native-16k" "$RUNS/joint-16k" > "$RUNS/fixed.json"
```

比较程序用实际请求的提示哈希和评分器的标准答案配对。报告中的 `newly_correct`、`newly_wrong` 是以第一组为参照的题号，`delta_pp` 是第二组减第一组的百分点差。要归因到单个模块，把第二组分别换成 `expert-offline` 或 `indexer`。可将种子换成 2026，给各组使用新目录，分别报告同一种子下的差值，再取两轮均值。

若完整首轮的 `retry_ids` 非空，两组使用同一份清单。切回已停止的配方时，以相同参数启动一个新服务，将 `serve --run` 分别设为 `"$RUNS/native-retry-service"` 或 `"$RUNS/joint-retry-service"`，再对新的运行目录执行 smoke。下面两条 run 命令分别在对应服务运行期间执行。补测取原题表的行，复用原评分器；合并时再按提示、标准答案核验具体是哪道题。固定预算成绩仍保存在报告的 `fixed` 中。

```bash
python scripts/gpqa_probe.py run "$RUNS/native-retry-service" "$RUNS/native-32k" \
  --cap 32768 --retry-from "$RUNS/fixed.json"
python scripts/gpqa_probe.py run "$RUNS/joint-retry-service" "$RUNS/joint-32k" \
  --cap 32768 --retry-from "$RUNS/fixed.json"
python scripts/gpqa_probe.py compare "$RUNS/native-16k" "$RUNS/joint-16k" \
  --retries "$RUNS/native-32k" "$RUNS/joint-32k" > "$RUNS/merged.json"
```

完成采集后，在终端 A 用 Ctrl+C 停止自己的服务，确认端口和设备已释放。保留两组运行目录及比较文件。

本仓另有固定 temperature=0 的 [AISBench 单题脚本](../scripts/run-aisbench.sh)。做同一份成对报告时，两组都使用上面同一套采样入口。
