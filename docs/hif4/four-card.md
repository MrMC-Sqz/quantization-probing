# 四卡量化穿刺实践

> 本页的在线参考路径在投影时把 MXFP4 权重转为 HiF4。当前方案在离线阶段完成权重舍入，投影时展开为 BF16；两次输入激活仍实时舍入。[当前方案、容量和计时](<../离线HiF4专家权重.md>)

从一个问题开始：552B 模型如果全用 BF16，光权重就要 1,104 GB，为什么这套 DeepSeek-V4.1-Flash-1017 可以在四张 96 GiB 的卡上跑？下面从权重存储、专家切分和主机卸载三方面解释容量，再对照原生组和在线 HiF4 参考组的算子。

[打开四卡容量与在线投影交互图](four-card.html)

## 1. 552B 模型为什么能装进四张 96 GiB 的卡？

552B 是 5520 亿个参数，BF16 每个数 2 字节。假设全部参数同时以 BF16 常驻卡上，单权重就要 1,104 GB，约 1,028.2 GiB；即使均分到八卡，也要每卡 128.5 GiB，超过这台机器的单卡容量。

| 容量口径 | 全部 | 四卡平均 |
|---|---:|---:|
| 假设所有权重用 BF16，仅计算权重 | 1,104 GB | 257.0 GiB/卡 |
| 假设所有权重用标准 MXFP4，含每 32 个值一个 8 位 scale | 293.25 GB | 68.3 GiB/卡 |
| 本次 HiF4 服务日志的模型加载占用 | 四个 worker 各有记录 | 每个 worker 78.85 GiB |

前两行是两种理想化算法；实际部署有混合精度、跨卡重复的部分和主机卸载，不能用第二行去推算 KV 缓存的大小。GB 按十进制字节换算，GiB 按 2³⁰ 字节换算。

![四卡容量的理想权重均分与实机观测](../visuals/guide/memory.svg)

第一次读部署日志时，先把单位换齐。5520 亿个权重乘以 2 字节，再除以 4 张卡和每 GiB 的 2³⁰ 字节，得到约 257 GiB/卡。这里假设权重均分。实际要按模型怎样切分逐项核算：DP 是数据并行，TP 是张量并行，专家并行则把不同专家放到不同卡。看到 DP=4、TP=1 时，还要查专家并行和主机卸载配置，才能解释每张卡存了什么。

四卡装得下有三个具体原因：

- **权重怎么存。** 路由专家原生权重是 MXFP4，一个字节装两个 4 位编码，另存共享刻度。在线 HiF4 参考组保留原始编码，投影前再转换。离线组把本地专家的编码替换为 HiF4，尺度放在主机，计算时才展开为 BF16。
- **权重放在哪张卡。** 服务配置为 DP=4、TP=1，启用专家并行。不同卡负责不同路由专家。每个 token 只选几个专家参与计算；没被选中的本地专家仍然占用存储。
- **哪些数据放在卡外。** Engram 查找表启用了主机内存卸载和 DP 共享。日志中有一张表报告 94.42 GiB；每个 worker 都能看到注册信息，不能看到四条日志就把同一张共享表乘四。

四张 Ascend 950DT 每张 96 GiB。一次推理期间的板卡快照约为 89.5～89.9 GiB/卡。快照覆盖板卡上的总占用，和加载阶段的 78.85 GiB 口径不同。

## 2. 如何确认两次投影都启用了 HiF4？

本次实验只改动**路由专家两次矩阵乘的两组权重和两处输入激活**。旧实验只在入口额外加一次 HiF4 舍入，需与本轮区分。Router 负责选专家，共享专家另走原生分支。

| 送进哪次矩阵乘 | 权重来源与处理 | 激活来源与处理 |
|---|---|---|
| 第一次，gate/up，代码记为 `w13` | checkpoint 的 MXFP4 gate 和 up 权重合并为一组投影，解码后按 HiF4 舍入 | 送到该专家的 token 激活按 HiF4 舍入 |
| 第二次，down，代码记为 `w2` | checkpoint 的 MXFP4 down 权重解码后按 HiF4 舍入 | 门控产生新的中间激活，若该分支有路由系数则先按代码乘入，再在第二次矩阵乘前按 HiF4 舍入 |

![同一个 grouped_linear 入口先后收到两种宽度的激活](../visuals/guide/widths.svg)

启动参数关闭旧入口开关 `enable_dsv41_hif4_fake_quant`，打开 `enable_dsv41_hif4_routed_w4a4`。四个 worker 分别记录了 `reference projection w13` 和 `reference projection w2`。源码给出两处输入的处理方式，日志证明分支在各 worker 上执行过。它们支持**穿刺位置正确**的判断；任务得分以及与目标硬件 HiF4 金标的逐值一致性属于另外的验证。

## 3. 原生组和 HiF4 组分别怎样读取权重？

**是，基准使用模型发布时已经量化的专家权重。** 两组从同一份打包 MXFP4 checkpoint 开始，区别出现在矩阵乘入口。

- **原生基准**把打包权重和 scale 交给原生 W4A8 算子，输入激活按 MXFP8 动态量化。
- **在线 HiF4 参考组**在处理有 token 分配的专家时，取这个专家当前投影的权重，按原 MXFP4 刻度解码，按 HiF4 再次舍入，临时用 BF16 张量承载结果做线性计算。输入激活也按 HiF4 舍入后用 BF16 承载。这条参考实现按需转换；它没有把全模型提前展开成 BF16。

![同一份 MXFP4 专家权重在两套服务中的计算路径](../visuals/guide/contrast.svg)

这就是**伪量化**。假设某个数按目标格式舍入后得到 1.0，用 BF16 装的仍是 1.0。扩大承载类型不会找回被舍掉的细节。于是可以测数值误差对答题的影响。这里测的是已有 MXFP4 权重再转 HiF4 的效果，不能直接推成高精度原稿转 HiF4 的效果。

## 4. 原生乘法怎样用编码和尺度还原数值？

从数学上看，必须把编码和刻度一起解释。例如 MXFP4 元素代表 1.5，这一组的 scale 为 0.5，有效权重就是 0.75。真实运算需要体现 0.75 对点积的贡献。

![同一个编码配上不同共享刻度时，对点积的贡献不同](../visuals/guide/scale.svg)

从软件接口看，基准允许把打包的权重和刻度一起送入量化算子，调用方无需先建一张完整的 BF16 权重矩阵。算子内部可以结合点积应用刻度。已核对的是算子入口，芯片内部的指令顺序没有做追踪。

## 5. 为什么不能用 W4A8C8 概括整个模型？

W 指权重，A 指当前运算的输入激活，C 指缓存里保存的数据。三个字母都要附上模块名称。比如专家的 A8 是临时进矩阵乘的数据，SWA 的 C8 是留给后续 token 读取的缓存，两者的用途不同。

![Transformer 内 Attention、缓存和 FFN 模块的位置](transformer-module-map.png)

| 模块 | 原生基准 | 本次实验 |
|---|---|---|
| QKV 主投影 | W8A8（MXFP8 路径） | 沿用基准 |
| Indexer Proj | 表中写 W8A8；具体投影范围待确认。已见 `wq_b` 走 W8A8，`wk`、`weights_proj` 为 BF16 | 沿用基准 |
| Indexer QK／缓存 | A4C4（MXFP4） | 沿用基准 |
| CSA Attention | KV FP4，原生表未列激活位宽 | 沿用基准 |
| SWA Attention | KV FP8，原生表未列激活位宽 | 沿用基准 |
| O-Proj | 表中写 W8A8；本次基准核对为 MXFP8 路径 | 沿用基准 |
| 独立 Dense MLP | 表中为「–」，40 个文本主干层使用 MoE | 沿用基准 |
| MoE 路由专家 | W4（MXFP4）A8（MXFP8） | **W4（HiF4）A4（HiF4）** |
| MoE 共享专家 | W8A8（MXFP8 路径） | 沿用基准 |

因此比较结果应写成「原生混合精度基准 vs. 仅路由专家 W4A4（HiF4）穿刺」。原表中完整 A6 还有 Indexer 和 O-Proj 等项目；这里的四卡对照仅含路由专家。若要同时改变 Indexer 的打分输入，参见[联合实验](../../implementation/joint_hif4/INDEXER.md)。

## 6. 从 token ID 到专家输入，精度怎样变化？

**是。** 文本分词后先得到整数 token ID。模型用这个编号查词嵌入表，取出一行作为输入向量。实际 `embed.weight` 是 BF16，形状为 `[129280, 5120]`，即 129280 行，每个 token 查到 5120 个 BF16 数。一个这样的向量占 10,240 字节，即 10 KiB，两组起点相同。

跟着一个 token 走：**整数 ID → BF16 词向量 → 经过前面网络变换 → Router 选择专家 → gate/up → 门控 → down**。专家第一次吃到的是当时的隐藏状态；第二次吃到的是 gate/up 和门控新算出的值。两处都会形成自己的 A，这就是为什么只在词嵌入或专家入口做一次舍入，覆盖不了完整实验。

![整数 token 编号如何变成专家两次乘法的输入](../visuals/guide/embedding.svg)

## 基准和 HiF4 具体换了哪些算子？

沿着一个已被 Router 分给专家的 token 看，先算 `w13`（gate/up），经过门控，再算 `w2`（down）。两组在这三个位置都有实现差异。这张表写的是当前四卡、eager 模式下的**软件调用入口**。

| 执行位置 | 原生专家 W4A8 | HiF4 专家 W4A4 伪量化 |
|---|---|---|
| 权重加载，一次性准备 | `process_weights_after_loading` 整理 MXFP4 权重及刻度，为原生分组乘法准备 NZ 布局和转置视图 | 同名方法检查打包权重与刻度的形状，保留 checkpoint 布局。用到某个专家的投影时才调用权重重建内核 |
| 第一次乘法的输入 A | 以 MXFP8 激活和动态刻度进入乘法。上游分发已经带来刻度时直接复用；缺少刻度时，`_quant_hidden_states` 调 `torch_npu.npu_dynamic_mx_quant` | 以 BF16 分发；`grouped_linear` 在乘法入口对本次输入调 `fake_quant_hif4_bf16`。这个 Python 函数用 `amax`、`round`、`floor` 等张量操作模拟 HiF4，输出 BF16 |
| 第一次矩阵乘，`w13` | `torch_npu.npu_grouped_matmul` 按专家分组，用 MXFP8 输入、打包的 MXFP4 权重及双方刻度做 gate/up 投影，输出 BF16 | `grouped_linear` 遍历有 token 的专家。每个专家先调 `reconstruct_hif4_weight`（内部启动 Triton 内核 `_reconstruct`），再调 `torch.nn.functional.linear`。乘法的输入和权重都用 BF16 承载 HiF4 舍入值 |
| 门控，以及准备第二次乘法的 A | `torch.ops._C_ascend.npu_swiglu_group_quant` 将带限幅的 SwiGLU 和输出量化合做一次，返回 MXFP8 中间激活和新的刻度。本配置传入 `quant_mode=2` 和模型限幅 10 | 先把 gate 上限截到 10、up 截到 [−10, 10]（`clamp_`），再调 `torch_npu.npu_swiglu`。若该分支提供 `topk_scales`，按源码乘入。到第二次 `grouped_linear` 入口才调 `fake_quant_hif4_bf16` |
| 第二次矩阵乘，`w2` | 再调 `torch_npu.npu_grouped_matmul`，使用门控算子给出的 MXFP8 激活及其刻度、另一组 MXFP4 down 权重及其刻度 | 再对当前专家的 **w2** 调 `reconstruct_hif4_weight` → `_reconstruct`，再调一次 `torch.nn.functional.linear` 做 down 投影 |

![从模型、路由专家模块到执行投影的 Python 函数](../visuals/guide/stack.svg)

**怎样读这些名字？** `grouped_linear` 是本地 Python 函数，负责激活舍入和按专家分段；`_reconstruct` 是自定义的 NPU Triton 内核，负责解开原来的 4 位编码、应用原刻度、按 HiF4 舍入并写出 BF16 权重。真正执行线性投影的框架入口是 `F.linear`。基准一次分组乘法能处理一批专家，HiF4 参考实现则按活跃专家分别重建和相乘。两组的耗时差还包含实现方式的影响。

**证据到哪一层？** 基准的算子名来自保存的启动命令、基线提交 `c12397a08` 及补丁、模型的 SiLU／限幅配置和对应代码分支。HiF4 四个 worker 的日志均有 `w13` 和 `w2` 命中，三份主要实现文件的 SHA-256 与此次服务保存的清单一致。没有逐算子 profiler 轨迹，不能从这份记录确定每个请求的内核调用次数，或 `F.linear` 最终下发的 CANN 内核名。

在服务器的 `src/vllm-ascend/vllm_ascend/` 下可按下面顺序读源码：

1. `quantization/configs/fp8_config.py` 选择 `ds_w4a8_moe` 或 `HiF4RoutedReference`。随后 `ops/fused_moe/moe_mlp.py` 的 `apply_moe_mlp` 决定走融合门控还是分开调用。
2. 基准在 `quantization/methods/w4a8/w4a8_mxfp4.py` 的 `apply_gmm1_act_quant`（本模型走 SiLU 分支）和 `apply_gmm2`。首个输入是否需要量化，看 `quantization/methods/base.py` 的 `_quant_hidden_states` 和 `ops/fused_moe/token_dispatcher.py`。同文件里普通线性层的 `npu_quant_matmul` 属于另一条路径。
3. 实验在 `quantization/methods/w4a8/hif4_routed.py` 的 `apply_gmm1`、`apply_act_quant`、`apply_gmm2`，两次投影共用 `quantization/hif4_routed_reference.py` 的 `grouped_linear` 与 `expert_linear`。激活舍入见 `quantization/hif4_fake_quant.py`，权重重建见 `quantization/hif4_weight_kernel.py`。

## 这些结论可以去哪里核对

![穿刺实验的运行、数值和任务证据各自回答的问题](../visuals/guide/evidence.svg)

下表记录原实验环境中的相对路径。完整模型和服务日志未随仓库发布，可直接阅读本页末尾的实现快照。

| 证据 | 对应位置 |
|---|---|
| 模型身份、BF16 默认 dtype、词嵌入与专家权重的真实形状和类型 | `models/DeepSeek-V4.1-Flash-1017/config.json`、同目录的 `model.safetensors.index.json` 及对应分片张量头 |
| 词嵌入查表 | `src/vllm-ascend/vllm_ascend/models/deepseek_v41/model.py` 中的 `self.embed_tokens(input_ids)` |
| 服务参数、加载占用、Engram 卸载、四个 worker 的两次命中 | `results/hif4-full-20261130T125330Z/serve_routed_hif4.sh`、同目录的 `serve.log` 和 `serve-source.diff` |
| 两次矩阵乘的数据流 | `src/vllm-ascend/vllm_ascend/quantization/methods/w4a8/hif4_routed.py` 中的 `apply_gmm1`、`apply_act_quant`、`apply_gmm2` |
| 动态激活舍入、按专家重建权重、BF16 线性计算 | 同一 `quantization/` 目录下的 `hif4_routed_reference.py` 和 `hif4_weight_kernel.py` |

MXFP4 的容量算例按每 32 个 4 位元素共享一个 8 位刻度计算，平均每个元素 4.25 位。[OCP MX 格式规范，表 1](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf#page=10)

### 仓库中的实现对照

从[路由专家两次投影](../../implementation/vllm-ascend/vllm_ascend/quantization/methods/w4a8/hif4_routed.py)跟进[逐专家计算](../../implementation/vllm-ascend/vllm_ascend/quantization/hif4_routed_reference.py)，可以分别查看[激活舍入](../../implementation/vllm-ascend/vllm_ascend/quantization/hif4_fake_quant.py)和[权重重建内核](../../implementation/vllm-ascend/vllm_ascend/quantization/hif4_weight_kernel.py)。要用任务得分比较两组效果，接着读[建立对照](../01-建立对照.md)和[成对补测](../03-成对补测.md)。
