# 量化穿刺

**在 DeepSeek-V4.1-Flash-1017 上，从一次点积走到两组可配对的答卷。** 先找出路由专家和 Indexer 各自改动的数值，再用相同的题目检查这些改动对答案的影响。

<!-- github-only -->
[在线阅读手册](https://mrmc-sqz.github.io/quantization-probing/handbook/) · [图解索引](https://mrmc-sqz.github.io/quantization-probing/docs/visuals/figure-atlas.html) · [交互演示与调用树](https://mrmc-sqz.github.io/quantization-probing/pages.html)

下载仓库后，双击 [handbook/index.html](handbook/index.html) 即可离线阅读。按 `/` 搜索全书。鼠标停在源码链接上可预览片段，点击后可对照正文读完整文件。手机上直接点按链接即可。
<!-- /github-only -->

## 从哪里开始

- **只有普通电脑**　从[一个 token](docs/从零开始.md)读起，先手算点积，再用 [CPU 算例](docs/06-在CPU上看懂一次穿刺.md)核对四种权重和激活组合。
- **已有四卡推理环境**　打开[从插件到配对答卷](docs/从专家到Indexer的动手流程.md)，完成插件接入、回放、服务启动、发题和补测。还缺容器或模型目录时，先做[环境准备](docs/08-离线HiF4端到端实操.md)。
- **想自己写实现**　先读[两次投影的源码](docs/05-路由专家伪量化源码.md)，再[手写离线加载与前向](docs/09-从源码手写离线HiF4.md)，最后尝试[只改 down 的输入](docs/07-独立设计穿刺实验.md)。

## 先选要比较的两组

打开[模型结构图](docs/hif4/README.md)，找到注意力里的 Indexer 和 MoE 里的路由专家。默认与 `native` 对照。验证在线和离线是否等价时，直接比较两条 HiF4 路径。

| 想回答的问题 | 配方 | 要检查的变化 |
| --- | --- | --- |
| 专家数值格式改变后，哪些题的判分变化？ | `expert-offline` | w13 和 w2 的权重及各自输入都按 HiF4 舍入 |
| 把权重转换提前，结果还能对齐吗？ | `expert-online` 对 `expert-offline` | 用同一专家、同一输入回放，比较两次投影输出 |
| 只改历史位置的选择会怎样？ | `indexer` | 改 Indexer 的 Q 与缓存 K，保留原生专家 |
| 两处一起改会怎样？ | `joint` | 离线专家与 Indexer 同时开启，单独报告联合影响 |

## 做完怎样验收

1. **核对运行配置。** 保存两组启动参数、模型版本和分支日志。按[建立对照](docs/01-建立对照.md)查清服务实际执行了哪些分支。
2. **核对数值。** 按[离线权重](docs/离线HiF4专家权重.md)检查分片，再比较抽样专家的输出。文件校验、投影数值和模型答题表现分别记录。
3. **核对答卷。** 按[单题判分](docs/02-AISBench评测.md)把原文、提取答案和标准答案对齐。遇到截断时按[成对补测](docs/03-成对补测.md)处理，分别列出变对与变错的题号。

## 延伸练习

[四卡容量与算子](docs/hif4/four-card.md) · [主机缓存](docs/路由专家权重能否预量化.md) · [NPU 局部图](implementation/graph_hif4/README.md) · [Agent 评测](docs/04-Agent评测.md)

<!-- github-only -->
修改 Markdown 后，可按[生成脚本](.github/scripts/build_handbook.py)开头的说明更新 HTML 手册。
<!-- /github-only -->
