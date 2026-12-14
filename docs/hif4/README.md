# DeepSeek-V4.1-Flash-1017 的两处量化位置

先看图中的两个问题。右下方紫色的 Indexer 要决定**读哪些历史位置**，右上方粉色的路由专家要决定**怎样加工当前输入**。图中显示的是 `joint` 配方。沿左下方 Token ID 向上读，虚线把一个解码层展开到右侧。

![DeepSeek-V4.1-Flash-1017 的解码层、Indexer 与路由专家](transformer-module-map.svg)

[切换五种配方](inference-precision-explained.html) · [放大查看矢量图](transformer-module-map.svg) · [下载 PNG](transformer-module-map.png)

## 从模块追到算子

- **右上，路由专家。** [apply_gmm1 和 apply_gmm2](../../implementation/offline_hif4/vllm_ascend/quantization/methods/w4a8/hif4_routed.py#L38-L55) 分别传入 w13 和 w2，共用 `_project → grouped_linear`。在[离线分支](../../implementation/offline_hif4/vllm_ascend/quantization/hif4_routed_reference.py#L36-L62)里，`fake_quant_hif4_bf16` 处理当前输入，[expand](../../implementation/offline_hif4/vllm_ascend/quantization/hif4_offline_weights.py#L13-L37) 展开权重，`F.linear` 用两份 BF16 张量做投影。两次调用之间的 [npu_swiglu](https://github.com/vllm-project/vllm-ascend/blob/c12397a088f7e63ed9defae66ac98faffee88b81/vllm_ascend/ops/fused_moe/moe_mlp.py#L71-L117) 产生第二次投影的输入。
- **右下，Indexer。** [select](../../implementation/joint_hif4/indexer_hif4.py#L117-L174) 在需要排序时调用 [scores](../../implementation/joint_hif4/indexer_hif4.py#L91-L115)，用 `torch.mm` 做点积，再逐头加权。过滤不可见位置后，`best` 用 `torch.argsort` 选出位置，交给[主注意力](https://github.com/vllm-project/vllm-ascend/blob/c12397a088f7e63ed9defae66ac98faffee88b81/vllm_ascend/attention/dsa_v41.py#L816-L831)。若可见位置都能选入且满足候选块条件，可以跳过打分。

## 跟着一个 token 走过一层

1. **输入。** 用 token ID 从词嵌入表取出 5,120 个 BF16 数，展开为多路残差。进入带 Engram 的层时，先融合查表结果。
2. **注意力。** 图中这一层使用压缩历史。Indexer 用当前查询 Q 与缓存的 K 打分，选出位置编号。主注意力按编号读取压缩 KV，同时使用滑动窗口内的 KV。不同层的职责由配置决定，有的层会复用前面层的缓存或索引结果。
3. **混合专家。** 按层配置，通过 token ID 查表或门控选出路由专家。每个选中的专家先做 w13，经门控再做 w2。共享专家也处理这个 token，两路结果合并后更新残差。
4. **输出。** 注意力和专家子层各有一对 `hc_pre`、`hc_post`，分别组合输入和写回结果。走完 40 层，`hc_collapse` 合并多路残差，经过归一化再计算词表分数。

[层间缓存来源](https://github.com/vllm-project/vllm-ascend/blob/c12397a088f7e63ed9defae66ac98faffee88b81/vllm_ascend/models/deepseek_v41/model.py#L614-L652) · [解码层前向](https://github.com/vllm-project/vllm-ascend/blob/c12397a088f7e63ed9defae66ac98faffee88b81/vllm_ascend/models/deepseek_v41/model.py#L1114-L1155) · [Engram 与末层输出](https://github.com/vllm-project/vllm-ascend/blob/c12397a088f7e63ed9defae66ac98faffee88b81/vllm_ascend/models/deepseek_v41/model.py#L1977-L2030)

## 读懂 W、A、C

W 是固定权重，A 是本次计算的输入激活，C 是留给后续读取的缓存。数字表示元素位宽，括号中的格式决定数值怎样编码。

| 位置 | 原生 | 对应穿刺 |
| --- | --- | --- |
| [路由专家](../05-路由专家伪量化源码.md) | W4（MXFP4）与 A8（MXFP8） | W4A4（HiF4），用 BF16 承载舍入值做线性计算 |
| [Indexer](../../implementation/joint_hif4/INDEXER.md) | Q 与缓存 K 为 A4C4（MXFP4） | A4C4（HiF4），改变格式，位宽不变 |
| 主注意力缓存、共享专家 | 使用模型原生配置 | 五种配方都保留原配置 |

**试着判断。** 把 `expert-offline` 切成 `joint` 后，为什么 w13 的代码没变，收到的输入却可能不同？沿图回到注意力，检查选中的历史位置是否变化，再比较进入专家前的隐藏状态。

## 论文与交互算例

打开[三级缩放与论文算例](hif4-explained.html)，可离线操作。论文原文链接需要联网。

- **64 元素块** · 调整一个离群值，观察三级刻度、4 位码值和重建误差。
- **分位数校准** · 切换最大值与 P90，检查通道缩放以及 W4A4 点积误差。
- **双路 GEMM** · 将离群通道切换为高精度，观察两路点积如何合并。

![64 元素块逐层细分为 8 元素组和 4 元素组](../visuals/guide/blocks.svg)

第一次读论文，可以从一个可核对的问题切入。例如“若一个元素突然变大，哪些邻居的格距可能改变？”先在 64 元素块算例里只改一个峰值，记录它所在的 4 元素组、8 元素组和整块的刻度。再打开推理论文图 5 和附录 D，把三个观察值对应到公式。某一级刻度可能仍落在原来的格点，改变输入后也要实际检查。读实验表时则另记模型、量化范围、基准和指标，才能判断某个得分能否用于自己的比较。

## 论文索引

| 建议顺序 | 论文与版本 | 重点 |
| --- | --- | --- |
| 数值格式与 LLM 推理 | [Unleashing Low-Bit Inference on Ascend NPUs](https://arxiv.org/abs/2602.12635v1) | 图 5 和附录 D 讲三级缩放。表 3、4、7、8 对照线性层、KV cache 和 attention 量化。 |
| LLM 校准 | [Calibration of Large Model Quantization based on HiFloat4 Format](https://arxiv.org/abs/2610.41112v2) | 图 2 和算法 1–3 讲 HiGPTQ、HiAutoRound、HiFlatQuant。 |
| Ascend 预训练 | [HiFloat4 Format for Language Model Pre-training on Ascend NPUs](https://arxiv.org/abs/2604.08826v2) | 图 2 拆解三个 GEMM，图 4 展示稳定化消融。实验在 Ascend 910B3 上模拟 FP4 输入。 |
| Wan2.2 分位数路线 | [Tail-Aware HiFloat4](https://arxiv.org/abs/2605.26628v1) | 算法 1 和表 III 讲逐通道分位数校准与生成质量。 |
| Wan2.2 双路路线 | [W4A4 Quantization for Inference on Wan2.2-I2V-A14B](https://arxiv.org/abs/2606.29337v1) | 式 5 和表 I 讲 SmoothQuant 折叠、MixQ 式通道拆分与 VBench I2V 评测。 |

教程沿用以上论文版本的公式和图表编号。手算与交互算例使用教学输入，评测协议与原始数据请查阅对应论文。
