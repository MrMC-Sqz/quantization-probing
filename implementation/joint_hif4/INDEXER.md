# DeepSeek V4.1 Indexer 的 Q 与 K 缓存量化

Indexer 为每个查询挑选可见的历史位置。本次穿刺将参与打分的 Q 和缓存中的 K 从 MXFP4 切换到 HiF4。Indexer 投影、CSA 和 SWA 主注意力缓存继续使用原生配置。与离线路由专家 W4A4 同时开启时，GPQA 测得的是两处量化的联合影响。

![Indexer 如何选择可见的历史位置？](../../docs/visuals/figures/indexer.svg)

| 入口 | 数据流 |
| --- | --- |
| `quantize_query` | 在 RoPE 后对 Q 做 HiF4 舍入，得到用 BF16 承载的 HiF4 可表示值。 |
| `write_keys` | K 经过归一化和 RoPE，再按页号、槽位写入缓存。每个 128 维 K 占 64 字节元素码和 8 字节尺度元数据，无效槽位跳过写入。 |
| `read_keys`、`select` | 按请求的页表取回 K，复用离线 HiF4 解码器展开为 BF16。按原有可见范围和候选块筛选位置，将选中的逻辑位置按时间顺序交给稀疏注意力。 |

[实现源码](indexer_hif4.py) · [vLLM-Ascend 接入补丁](integration.patch) · [共用的 HiF4 解码器](../offline_hif4/vllm_ascend/quantization/hif4_offline_weights.py)

## 接入 vLLM-Ascend

从已接入[离线专家实现](../offline_hif4/README.md)的 A5 运行源码开始，本次对应的上游版本为 `c12397a08`。将下面两个路径替换成本机的绝对路径，再执行命令。

```bash
PROBE_REPO=/path/to/quantization-probing
ASCEND_SRC=/path/to/vllm-ascend
INDEXER_DIR="$PROBE_REPO/implementation/joint_hif4"

git -C "$ASCEND_SRC" apply --check "$INDEXER_DIR/integration.patch" &&
    git -C "$ASCEND_SRC" apply "$INDEXER_DIR/integration.patch" &&
    cp "$INDEXER_DIR/indexer_hif4.py" "$ASCEND_SRC/vllm_ascend/models/deepseek_v41/indexer_hif4.py"
```

给新启动的服务设置 `PYTHONPATH="$ASCEND_SRC:$PYTHONPATH"` 和 `DSV41_HIF4_INDEXER=1`。该开关控制 Indexer 的 Q 舍入、K 缓存布局和读取路径。原生组使用 `DSV41_HIF4_INDEXER=0`。两组需各自创建缓存。路由专家的开关和离线权重目录见上述离线专家说明。

## 验证

在已配置好 vLLM、torch_npu、Triton 和配套 A5 算子的 NPU 环境中运行。两个脚本直接调用待测函数。

```bash
export PYTHONPATH="$ASCEND_SRC:$PYTHONPATH"
python "$INDEXER_DIR/check_indexer.py"
python "$INDEXER_DIR/check_native_scores.py"
```

- [HiF4 数值与缓存校验](check_indexer.py) 以 BF16 参考实现核对 Q 和解码后的 K，覆盖分页读写、无效槽位、同批多个请求、候选块及因果掩码。
- [原生评分对照](check_native_scores.py) 对两条评分路径输入相同的、MXFP4 可精确表示的 Q/K。已记录的单卡样例中，原生算子返回的 512 个分数逐个相同，选中位置也相同。这个检查验证评分逻辑。模型精度变化由 GPQA 配对评测衡量。[验证记录](validation.txt)
