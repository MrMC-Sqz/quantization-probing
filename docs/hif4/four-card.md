# 四卡容量与专家算子

DeepSeek-V4.1-Flash-1017 的路由专家能放在四张卡上，为什么不直接把所有权重都展开成 BF16？先估算存储，再跟一次投影，看什么时候需要临时张量。

[切换位宽和卡数，验算单卡容量](four-card.html#memory)

## 552B 模型为什么能装进四张 96 GiB 的卡？

552B 是 5520 亿个参数，BF16 每个数 2 字节。假设全部参数同时以 BF16 常驻卡上，单权重就要 1,104 GB，约 1,028.2 GiB；即使均分到八卡，也要每卡 128.5 GiB，超过示例中的 96 GiB 单卡容量。

| 容量口径 | 全部 | 四卡平均 |
|---|---:|---:|
| 假设所有权重用 BF16，仅计算权重 | 1,104 GB | 257.0 GiB/卡 |
| 假设所有权重用标准 MXFP4，含每 32 个值一个 8 位 scale | 293.25 GB | 68.3 GiB/卡 |

两行都是理想估算；实际部署有混合精度、跨卡重复的部分和主机卸载，不能用第二行去推算 KV 缓存的大小。GB 按十进制字节换算，GiB 按 2³⁰ 字节换算。

![四卡容量的权重均分估算](../visuals/guide/memory.svg)

第一次读部署日志时，先把单位换齐。5520 亿个权重乘以 2 字节，再除以 4 张卡和每 GiB 的 2³⁰ 字节，得到约 257 GiB/卡。这里假设权重均分。实际要按模型怎样切分逐项核算：DP 是数据并行，TP 是张量并行，专家并行则把不同专家放到不同卡。看到 DP=4、TP=1 时，还要查专家并行和主机卸载配置，才能解释每张卡存了什么。

四卡装得下有三个具体原因：

- **权重怎么存。** 路由专家原生权重是 MXFP4，一个字节装两个 4 位编码，另存共享刻度。在线 HiF4 参考组保留原始编码，投影前再转换。离线组把本地专家的编码替换为 HiF4，尺度放在主机，计算时才展开为 BF16。
- **权重放在哪张卡。** 服务配置为 DP=4、TP=1，启用专家并行。不同卡负责不同路由专家。每个 token 只选几个专家参与计算；没被选中的本地专家仍然占用存储。
- **哪些数据放在卡外。** Engram 查找表启用了主机内存卸载和 DP 共享。检查共享表的注册信息。同一张表由四个 worker 共享时，主机内存只计一次。

四张 Ascend 950DT 每张 96 GiB。用 `npu-smi info` 记录推理期间的整卡占用，再查各 worker 的模型加载日志。前者还包含运行时分配，不能直接当作权重大小。

## 专家权重占多少空间？

单个路由专家的 gate、up、down 各有 `5120 × 2304` 个权重。展开成 BF16 后，每个专家占 `3 × 5120 × 2304 × 2 = 67.5 MiB`。每卡每层负责 96 个专家，40 层全展开需要约 253.1 GiB，已经超过单卡容量。

离线方案保留紧凑编码，前向只展开命中的专家。可以继续算[编码与尺度占用](../离线HiF4专家权重.md)，或比较[把 BF16 权重缓存到主机](../路由专家权重能否预量化.md)需要多少空间。

## 权重编码怎样还原？

从数学上看，必须把编码和刻度一起解释。例如 MXFP4 元素代表 1.5，这一组的 scale 为 0.5，有效权重就是 0.75。真实运算需要体现 0.75 对点积的贡献。

![同一个编码配上不同共享刻度时，对点积的贡献不同](../visuals/guide/scale.svg)

从软件接口看，基准允许把打包的权重和刻度一起送入量化算子，调用方无需先建一张完整的 BF16 权重矩阵。算子内部可以结合点积应用刻度。已核对的是算子入口，芯片内部的指令顺序没有做追踪。

## 原生与在线参考调用哪些算子？

先让两组走相同的四卡分发路径。下面比较 `native` 和 `expert-online` 在 eager 模式下的调用。使用 `expert-offline` 时，表中的权重重建改为读取提前转换的编码与尺度，再调用 [expand](../../implementation/offline_hif4/vllm_ascend/quantization/hif4_offline_weights.py) 展开。两处激活仍在前向舍入。

| 执行位置 | 原生专家 W4A8 | HiF4 专家 W4A4 伪量化 |
|---|---|---|
| 权重加载，一次性准备 | `process_weights_after_loading` 整理 MXFP4 权重及刻度，为原生分组乘法准备 NZ 布局和转置视图 | 同名方法检查打包权重与刻度的形状，保留 checkpoint 布局。用到某个专家的投影时才调用权重重建内核 |
| 第一次乘法的输入 A | 以 MXFP8 激活和动态刻度进入乘法。上游分发已经带来刻度时直接复用；缺少刻度时，`_quant_hidden_states` 调 `torch_npu.npu_dynamic_mx_quant` | 以 BF16 分发；`grouped_linear` 在乘法入口对本次输入调 `fake_quant_hif4_bf16`。这个 Python 函数用 `amax`、`round`、`floor` 等张量操作模拟 HiF4，输出 BF16 |
| 第一次矩阵乘，`w13` | `torch_npu.npu_grouped_matmul` 按专家分组，用 MXFP8 输入、打包的 MXFP4 权重及双方刻度做 gate/up 投影，输出 BF16 | `grouped_linear` 遍历有 token 的专家。每个专家先调 `reconstruct_hif4_weight`（内部启动 Triton 内核 `_reconstruct`），再调 `torch.nn.functional.linear`。乘法的输入和权重都用 BF16 承载 HiF4 舍入值 |
| 门控，以及准备第二次乘法的 A | `torch.ops._C_ascend.npu_swiglu_group_quant` 将带限幅的 SwiGLU 和输出量化合做一次，返回 MXFP8 中间激活和新的刻度。本配置传入 `quant_mode=2` 和模型限幅 10 | 先把 gate 上限截到 10、up 截到 [−10, 10]（`clamp_`），再调 `torch_npu.npu_swiglu`。若该分支提供 `topk_scales`，按源码乘入。到第二次 `grouped_linear` 入口才调 `fake_quant_hif4_bf16` |
| 第二次矩阵乘，`w2` | 再调 `torch_npu.npu_grouped_matmul`，使用门控算子给出的 MXFP8 激活及其刻度、另一组 MXFP4 down 权重及其刻度 | 再对当前专家的 **w2** 调 `reconstruct_hif4_weight` → `_reconstruct`，再调一次 `torch.nn.functional.linear` 做 down 投影 |

原生分组乘法一次处理一批专家，在线参考逐个处理收到 token 的专家。计时会同时反映数值格式、权重重建和算子组织方式。要确定底层内核和调用次数，需采集对应请求的 profiler 轨迹。

## 自己核对

- 在模型目录查看 `config.json` 和 `model.safetensors.index.json`，核对层数、专家数、张量位置及分片里的真实形状。
- 在[启动配置](../01-建立对照.md)中核对设备、并行方式和专家开关。用[投影源码](../05-路由专家伪量化源码.md)把日志里的 w13、w2 对应到两次乘法。
- 做[四卡回放](../08-离线HiF4端到端实操.md)时，分别保留加载日志、抽样输出和推理期间的设备快照。

MXFP4 的容量算例按每 32 个 4 位元素共享一个 8 位刻度计算，平均每个元素 4.25 位。[OCP MX 格式规范，表 1](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf#page=10)
