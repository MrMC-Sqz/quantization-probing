# 同一个 1.5，为什么一边变成 2，另一边变成 1.75？

假设一个专家只算一道乘法题。它从当前 token 读到两个数 **7、1.5**，又从模型权重里读到 **6、1.5**。对应位置相乘，再把结果加起来：

```text
当前输入（激活）      7       1.5
模型参数（权重）  ×   6   ×   1.5
                    42   +   2.25  =  44.25
```

这就是一个点积。真实专家一次要算很多个点积，这里先盯住其中一个。为了沿用真实的分组方式，程序给每行留了 64 个位置，剩下 62 个都填零。

## 换用 HiF4 后，乘法看到了什么？

HiF4 能表示的数是离散的，两个刻度之间的值要舍入。**先看激活里的 1.5。** 这一行最大的数是 7，代码给前两个数算出的刻度间隔是 1。可选值有 0、1、2……。1.5 正好在 1 和 2 的中间，代码在这里选 2。

**再看权重里的 1.5。** 这次同组最大的数是 6，算出的间隔是 0.875。可选值变成 0、0.875、1.75……。离 1.5 最近的是 1.75。同一行的 6 也要舍入，落在第七个间隔处，变成 6.125。

![同一横轴上，激活的 1.5 取 2，权重的 1.5 取 1.75](visuals/guide/rulers.svg)

这就是这里的**伪量化**：先算出这些数用 HiF4 表示后会变成什么，再把得到的值交给浮点乘法。模型文件里仍可以存着原来的权重。

| 实际送给乘法的数 | 激活 | 权重 | 程序输出 |
| --- | --- | --- | ---: |
| 都沿用原值 | 7、1.5 | 6、1.5 | 44.25 |
| 只换权重 | 7、1.5 | 6.125、1.75 | 45.5 |
| 只换激活 | 7、2 | 6、1.5 | 45.0 |
| 两边都换 | 7、2 | 6.125、1.75 | 46.5 |

如果你最后一行手算出了 **46.375**，你算对了。乘完后，程序要把结果写回 BF16；这个位置相邻的两个 BF16 数是 46.25 和 46.5，正中间取偶，写回的是 46.5。前面的 1.5 是在**进入乘法前**变的，这最后一步发生在**保存乘法结果时**。

![一次点积先舍入输入，再将结果写回 BF16](visuals/guide/bf16.svg)

## 在电脑上跑一遍

在仓库根目录运行。已有 PyTorch 环境可以直接执行最后一行。[打开示例代码](../examples/one_projection.py)

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install torch pytest
PYTHONPATH=implementation/vllm-ascend python examples/one_projection.py
```

先看程序打印的两行输入，应该分别看到 `[7.0, 2.0]` 和 `[6.125, 1.75]`，再和表里的四个输出对照。只看最后的 46.5，你看不出误差是从哪边来的。

<details>
<summary>想亲手改一次输入，或者核对刻度怎么算</summary>

示例用一个字节 `0x37` 存前两个权重。先读低四位 7，查表得 6；再读高四位 3，查表得 1.5。每 32 个权重共用一个缩放字节，两组都取 127，对应倍率 1。把 `0x37` 换成 `0x73`，两个数就交换了位置。第一行参考点积应当变成 `7 × 1.5 + 1.5 × 6 = 19.5`。[权重解码函数](../implementation/vllm-ascend/vllm_ascend/quantization/hif4_routed_reference.py#L8-L17)

![MXFP4 编码、原有刻度与 HiF4 权重重建](visuals/guide/decode.svg)

HiF4 先给 64 个数算一个公共尺度 S，再给局部的 8 个、4 个数各算一个倍率。在本例的前两个位置，这两个倍率都是 2，间隔等于 `S × 2 × 2 / 4`。激活行的 S 为 1，权重行的 S 为 0.875。程序也用标量参考逐项检查了尾块、临界值和很小的数。[尺度计算](../implementation/vllm-ascend/vllm_ascend/quantization/hif4_fake_quant.py#L28-L54) · [对照单测](../implementation/vllm-ascend/tests/ut/quantization/test_hif4_fake_quant.py)

```bash
PYTHONPATH=implementation/vllm-ascend python -m pytest -q implementation/vllm-ascend/tests/ut/quantization/test_hif4_fake_quant.py
```

</details>

刚才我们只动了一次点积。真实模型里，一个专家先做 gate/up 投影，中间算出一组新数，再做 down 投影。接着看[这两次乘法分别在哪里舍入](05-路由专家伪量化源码.md)。
