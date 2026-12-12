# 量化穿刺

**把 DeepSeek 路由专家的两次投影换成 HiF4，哪些题的答案会变？** 这份手册用 DeepSeek-V4.1-Flash-1017 做对照实验，从一个能手算的点积开始，跟到四卡推理服务，最后用 AISBench 逐题比较原生组和 HiF4 组的答卷。

<!-- github-only -->
[在线阅读手册](https://mrmc-sqz.github.io/quantization-probing/handbook/) · [图解索引](https://mrmc-sqz.github.io/quantization-probing/docs/visuals/figure-atlas.html) · [交互演示与调用树](https://mrmc-sqz.github.io/quantization-probing/pages.html)

下载仓库后，双击 [handbook/index.html](handbook/index.html) 即可离线阅读。按 `/` 搜索全书。鼠标停在源码链接上可预览片段，点击后可对照正文读完整文件。手机上直接点按链接即可。

## 从哪里开始

| 想做什么 | 从这里开始 | 需要准备 |
| --- | --- | --- |
| 理解量化怎样改变计算结果 | [从 token 到点积](docs/从零开始.md) → [CPU 算例](docs/06-在CPU上看懂一次穿刺.md) | 普通电脑，运行示例需 PyTorch |
| 复核一道题为什么得分 | [建立对照](docs/01-建立对照.md) → [AISBench 判分](docs/02-AISBench评测.md) → [成对补测](docs/03-成对补测.md) | 实际发题需模型服务、AISBench 和题库 |
| 复现离线 HiF4 推理 | [四卡容量与精度](docs/hif4/four-card.md) → [从空目录到第一份答卷](docs/08-离线HiF4端到端实操.md) | 原实验使用四张 Ascend 950DT，需另备模型和推理环境 |
<!-- /github-only -->

## 先算一次点积

一个 token 的前两项是 `[7, 1.5]`，专家权重的前两项是 `[6, 1.5]`，其余项都为零。原始点积是 **44.25**。只把激活里的 `1.5` 舍入成 `2`，点积就变成 **45.00**。增加的 `0.75` 全部来自第二项。

在装有 PyTorch 的环境中，从仓库根目录运行 [CPU 示例](examples/one_projection.py)。它会依次打印参考值、只舍入权重、只舍入激活和两者都舍入的结果。

```bash
PYTHONPATH=implementation/vllm-ascend python examples/one_projection.py
```

为什么同一个 `1.5` 在权重里会变成 `1.75`？可以对照 [CPU 算例](docs/06-在CPU上看懂一次穿刺.md) 看两组刻度，再试着[只改 down 的输入](docs/07-独立设计穿刺实验.md)。

## 模型里改了哪两处

路由选中专家后，`w13` 先算出 gate 和 up 两路结果。门控把它们合成一行新的激活，再由 `w2` 投影回模型宽度。两次投影各自对输入做 HiF4 舍入。

| 阶段 | 当前离线实现 | 对照阅读 |
| --- | --- | --- |
| 转换 | 从原始 MXFP4 权重重建数值，提前保存 HiF4 编码与尺度 | [权重格式与转换](docs/离线HiF4专家权重.md) |
| 加载 | 核对原始权重指纹，按本地专家槽位写入编码，尺度留在主机 | [转换脚本与加载器](implementation/offline_hif4/README.md) |
| 前向 | 取出命中专家的尺度，临时展开 BF16 权重，与舍入后的激活做乘法 | [手写离线实现](docs/09-从源码手写离线HiF4.md) |

[在线参考实现](docs/05-路由专家伪量化源码.md)在每次投影前转换权重。离线实现把这部分工作提前，同一份输入可以沿两条路径回放，核对展开后的权重和投影输出。

## 怎样判断实验结果

1. **确认服务配置。** 两组可以使用相同的服务名。先查[启动参数和日志](docs/01-建立对照.md)，再核对离线权重是否逐层加载。
2. **复核单题得分。** 在 [AISBench 输出目录](docs/02-AISBench评测.md)中，将模型原话、提取出的选项和标准答案按题号对齐。
3. **处理截断。** 如果放宽输出预算，取两组截断题号的并集，让双方按新预算[成对重答](docs/03-成对补测.md)。即使总分相同，也要列出双方各自答对的题。

## 现有记录能说明什么

[分片回读](https://mrmc-sqz.github.io/quantization-probing/handbook/reports/readback.html)覆盖 1,920 个文件。[四卡回放](https://mrmc-sqz.github.io/quantization-probing/handbook/reports/verification.html)抽取第 0、20、39 层，每卡每层取两个专家。核对的 849,346,560 个权重元素和两次投影输出均与在线 HiF4 参考一致。

这说明离线转换在这些样本上保留了在线 HiF4 的计算结果。要判断对答题的影响，还需把 HiF4 与**原生服务**逐题比较。[已有的首轮成绩](docs/03-成对补测.md)只列出原生组，不能据此推算 HiF4 的准确率变化。

## 延伸实验

- [Indexer 的 Q 与 K 缓存](implementation/joint_hif4/INDEXER.md)同时启用后，GPQA 成绩反映 Indexer 与路由专家的联合影响。
- [NPU 局部图](implementation/graph_hif4/README.md)分别记录 gate/up 和 down 的投影耗时。整机吞吐需要单独测量。
- [Agent 评测](docs/04-Agent评测.md)分别用 BFCL 检查工具调用、用 DeepSWE 验收代码任务。
- [HiF4 格式与论文](docs/hif4/README.md)收录分组尺度、精度配置和五篇论文的阅读入口。

<!-- github-only -->
修改 Markdown 后，可按[生成脚本](.github/scripts/build_handbook.py)开头的说明更新 HTML 手册。
<!-- /github-only -->
