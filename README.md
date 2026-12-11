# 量化穿刺

[在线网页目录：左右调用树、量化图解与交互演示](https://mrmc-sqz.github.io/quantization-probing/pages.html)

**只把专家里的两次乘法改用 HiF4，DeepSeek 还能答对原来那些题吗？**

这就是这次“穿刺”要弄清的事。我们选中 DeepSeek-V4.1-Flash-1017 的路由专家，改变它做乘法时用到的数，再让原生模型和改过的模型做同一套题。

**当前权重方案**：提前将路由专家权重舍入并存成紧凑 HiF4，前向时只展开命中专家的投影为 BF16。[离线转换、推理源码和启动说明](implementation/offline_hif4/README.md)对应 2026-12-02 启动的四卡 GPQA 服务。下面的调用总图保留了在线转换参考路径。

**Indexer 扩展实验**同时将路由专家和 Indexer 的 Q、K 缓存改为 HiF4。Indexer 投影沿用原生配置。接入方法、源码和数值校验见 [Indexer HiF4 量化](implementation/joint_hif4/INDEXER.md)。

专家局部入图的补丁、启动开关、重放过程和实测计时见[路由专家局部入图操作](implementation/graph_hif4/README.md)。

## 总目录

**从零开始**，先完成[一行点积的纸笔题](docs/从零开始.md)，再跑 CPU 算例。能预测“只改激活”会输出什么，就可以跟着源码找这次舍入发生在哪里。这一段只需普通电脑，四卡部署章可以当案例阅读。

**已有推理经验**，从“源码与算子”读到“截断与补测”。读完应能拿一份服务日志、一份答卷和一份评分明细，分别指出它们能证明什么。复现服务与完整评测需要章节所述的模型、设备和评测环境。

**准备独立做实验**，最后完成[只改 down 输入的设计题](docs/07-独立设计穿刺实验.md)。交付物是一份别人能照着复核的实验报告。Agent 评测和论文导读可按自己的任务选读。表中交互 HTML 可下载到本地用浏览器打开。

| 主题 | 知识文档 | 配套图解与代码 |
| --- | --- | --- |
| 零基础起点 | [从一句话，到专家里的一次乘法](docs/从零开始.md) | [一个 token 的路径](docs/visuals/guide/embedding.svg) |
| 数值入门 | [同一个 1.5，为什么分别舍入为 2 和 1.75？](docs/06-在CPU上看懂一次穿刺.md) | [CPU 点积示例](examples/one_projection.py) |
| 离线专家权重 | [权重只舍入一次：从磁盘上的 HiF4 到计算时的 BF16](docs/离线HiF4专家权重.md) | [离线与前向流程图](docs/visuals/guide/offline-routed.svg) |
| 模型与部署 | [552B 模型怎样在四卡运行？从词嵌入到专家投影](docs/hif4/four-card.md) | [模型模块图](docs/hif4/transformer-module-map.png) · [模块精度交互表](docs/hif4/inference-precision-explained.html) · [四卡实践交互图](docs/hif4/four-card.html) |
| 源码与算子 | [沿一个 token 找到 w13 和 w2 的两次舍入](docs/05-路由专家伪量化源码.md) | [穿刺调用路径交互图](docs/visuals/probe-map.html) · [在线参考实现](implementation/vllm-ascend/vllm_ascend/quantization/methods/w4a8/hif4_routed.py) |
| 手写离线专家实现 | [没有 patch，怎样定位源码、写加载器与前向？](docs/09-从源码手写离线HiF4.md) | [设备展开与安装](implementation/offline_hif4/vllm_ascend/quantization/hif4_offline_weights.py) |
| 四卡端到端实操 | [从环境配置、修改脚本到启动推理和 GPQA 第一题](docs/08-离线HiF4端到端实操.md) | [启动脚本原件](implementation/offline_hif4/serve_routed_hif4.sh) · [四卡回放](implementation/offline_hif4/verify_loading.py) |
| 实验对照 | [从启动开关和日志认出原生组、HiF4 组](docs/01-建立对照.md) | [框架接入补丁](implementation/routing.patch) · [单专家数值回放](implementation/validation/validate_routed_hif4.py) |
| 答题评测 | [从 AISBench 发题追到逐题判分](docs/02-AISBench评测.md) | [评测启动脚本](scripts/run-aisbench.sh) |
| 截断与补测 | [哪些题需要双方重答？怎样合并两轮成绩？](docs/03-成对补测.md) | [按题号配对示意图](docs/visuals/guide/paired.svg) |
| Agent 评测 | [BFCL 如何检查工具调用？DeepSWE 如何验收代码？](docs/04-Agent评测.md) | [BFCL 模型配置](configs/models/bfcl_prompt_chat.py) |
| 格式与论文 | [HiF4 学习索引与五篇论文导读](docs/hif4/README.md) | [三级缩放、分位数校准与双路 GEMM 交互算例](docs/hif4/hif4-explained.html) |
| 独立实验 | [只改 down 的输入：从纸笔预测到实验报告](docs/07-独立设计穿刺实验.md) | [验证材料与实现](implementation/validation/validate_routed_hif4.py) |

## 从评测请求到专家算子

![从 AISBench 发题到路由专家的两次乘法。两次乘法前，激活由 MXFP8 改按 HiF4 舍入，权重从发布的 MXFP4 解码后改按 HiF4 舍入。](docs/visuals/probe-map.png)

[交互图 · 从原生切到完整 HiF4](docs/visuals/probe-map.html)。在 GitHub 上先看上图；要操作，下载 HTML 或在本地仓库用浏览器打开。点击 w13 或 w2，就能沿着本次投影查看启动开关、框架分派、专家实现和乘法前的两处舍入。
