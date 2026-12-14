# 从模型精度表读到一次 HiF4 穿刺

> 本页的在线参考路径在投影时把 MXFP4 权重转为 HiF4。当前方案在离线阶段完成权重舍入，投影时展开为 BF16；两次输入激活仍实时舍入。[当前方案、容量和计时](<../离线HiF4专家权重.md>)

读 DeepSeek-V4.1-Flash-1017 的精度表时，先选一个模块，再沿数据流找它读取的权重、接收的激活以及保存的缓存。以路由专家为例，gate/up 读取当前 token 的隐藏状态，down 读取刚经过门控的中间结果。即使两次乘法用同一种格式，它们也要分别处理自己的输入。

![Transformer 内 Attention、缓存和 FFN 模块的位置](transformer-module-map.png)

| 想弄清的问题 | 从哪里开始 |
| --- | --- |
| 一个 token 怎样经过 Attention 和 FFN？W、A、C 各描述什么？ | [模块位置图](transformer-module-map.png)可直接在 GitHub 查看。[交互精度表](inference-precision-explained.html)可以点选模块，比较各方案。 |
| 552B 为什么四卡装得下？原生和穿刺分别调用什么算子？ | [四卡实践笔记](four-card.md)含容量换算、逐模块精度表、两次矩阵乘的软件入口和证据位置。[交互图解](four-card.html)可以切换基准与穿刺。 |
| 为什么同一个值换一组邻居，舍入结果就会变？ | [HiF4 三级缩放教程](hif4-explained.html#format)可调节 64 元素块的离群值。[CPU 算例](../06-在CPU上看懂一次穿刺.md)把计算对应到仓库里的实现。 |
| 舍入误差是否影响答题？ | [建立对照](../01-建立对照.md)说明比较条件，[AISBench 评测](../02-AISBench评测.md)说明怎样从回答追到得分。 |

三个 HTML 均可在克隆仓库后用浏览器打开。精度表中的 A5、A6 是方案对照。本次四卡实验只切换路由专家的 w13、w2 权重及各自的输入激活，其余模块沿用原生配置。

## 怎样解释这次比较

两组都从已经量化的 MXFP4 专家权重出发。原生路径把打包权重及刻度送入分组乘法，激活使用 MXFP8。在线参考在每次投影前解码并舍入权重。离线实现提前保存舍入后的编码与尺度，前向只展开命中的专家。两种 HiF4 路径都对 w13 和 w2 各自的输入实时舍入，再用 BF16 张量做线性计算。因此任务得分回答的是“在这份 checkpoint 上切换专家数值路径会怎样”。要估计原生 HiF4 硬件的吞吐，还需要相应内核的实测。

![同一份 MXFP4 专家权重在两套服务中的计算路径](../visuals/guide/contrast.svg)

四卡日志里 w13、w2 的命中记录用来确认分支执行。板卡快照和模型加载日志取自不同阶段。下方五篇论文的结果各自对应原文的模型与实验设置，交互教程中的手算输入用于解释公式。

## 论文与交互算例

将 [hif4-explained.html](hif4-explained.html) 下载到本地，用浏览器打开。教程和三个算例可离线使用，点击原文页码时会打开 arXiv。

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
