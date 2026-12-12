# 把路由专家的两段 HiF4 投影录成 NPU 图

这份操作说明适用于已经跑通离线 HiF4 路由专家的 vLLM-Ascend 服务。每生成一个 token，路由可能选中不同的专家。只要设备、执行流、输入形状和权重形状相同，就可以把新数据拷入固定缓冲区，重放同一张投影图。gate/up（`w13`）和 down（`w2`）分别录图。路由、跨卡通信、Indexer 和主注意力在图外执行。[离线 HiF4 部署说明](../offline_hif4/README.md)

## 1. 给离线运行代码打补丁

在容器中准备两个路径。`PROBE_REPO` 指向本仓库；`RUNTIME` 指向一份可编辑的、已经能加载离线权重的运行代码，其下应有 `vllm_ascend/quantization/hif4_routed_reference.py`。对首次接入的副本执行以下命令。已有 `_ProjectionGraph` 的部署直接看第二步。

```bash
patch_file="$PROBE_REPO/implementation/graph_hif4/local-projection.patch"
(cd "$RUNTIME" && git apply --check "$patch_file" && git apply "$patch_file")
export PYTHONPATH="$RUNTIME${PYTHONPATH:+:$PYTHONPATH}"
```

补丁修改 `grouped_linear()`。先根据路由分组得到每个专家收到的 token 数。走离线 HiF4 路径、位于 NPU、处于无梯度推理且本次所有专家都各自最多收到 4 个 token 时，非空分组使用局部图。只要有一个专家收到 5 个或更多，本次分组调用整体走 eager。这里的 4 指单个专家分到的 token 数，服务的并发请求数可以不同。[完整补丁](local-projection.patch)

![一次分组投影何时可以重放？](../../docs/visuals/figures/graph.svg)

## 2. 在服务启动前打开开关

```bash
export DSV41_HIF4_LOCAL_GRAPH=1
```

沿用已跑通的离线服务启动命令。保持 `DSV41_HIF4_PACKED_DIR` 指向可读的离线权重目录，`--additional-config` 中的 `enable_dsv41_hif4_routed_w4a4` 为 `true`，并确认 worker 最终导入的是第一步打过补丁的运行代码。可以保留 `--enforce-eager`，因为这里由专家代码显式调用 `torch.npu.NPUGraph()`。局部图开关在 Python 模块导入时读取；做开关对照时分别启动服务，将该变量设为 `0` 或 `1`。[离线启动脚本](../offline_hif4/serve.sh)

## 3. 跟一次录图和重放

| 时机 | 代码做什么 |
| --- | --- |
| 第一次遇到某个形状 | 分配固定的激活、权重码、尺度缓冲区，在专用 NPU 流上预热 3 次。进入 `with torch.npu.graph(...)`，依次录下输入激活的 HiF4 舍入、权重从 HiF4 展开到 BF16、线性投影。 |
| 同形状再次出现 | 将当前激活、当前专家的权重码和尺度拷入缓冲区，执行 `graph.replay()`，再把结果拷到当前专家对应的输出位置。 |
| 从 gate/up 切到 down | 两段投影的权重形状不同，各自匹配对应的图。相同设备和流上的不同层、不同专家可以复用形状匹配的图。 |

离线转换提前算好了权重的 HiF4 编码。每次重放仍然会展开本次专家的权重，再进行 BF16 乘法。因此图能省下逐项下发操作的开销，权重展开和数据拷贝仍有耗时。[录图与重放实现](local-projection.patch)

## 4. 检查确实生效，并读懂速度

先发一个会生成多个 token 的短请求，再在服务日志里查 `Captured offline HiF4 projection graph`。对这份 TP=1 的模型，日志中的权重码形状 `(4608, 2560)` 对应 gate/up，`(5120, 1152)` 对应 down。每个新图只打印一次捕获记录；日志行数不能用作重放次数。

核对数值时，在空闲测试卡上使用服务的 Python 环境和同一份补丁运行下面的脚本。脚本使用进程可见的第 0 张 NPU，交替开关局部图，覆盖专家切换、空分组和超过 4 个 token 的回退。

```bash
python "$PROBE_REPO/implementation/graph_hif4/check_grouped.py" \
  "$DSV41_HIF4_PACKED_DIR" /tmp/hif4-grouped-times.json
```

Ascend 950DT 的既有记录中，120 次输出逐位一致，共捕获 8 张图。以下为分组投影函数同步计时的中位数。[校验脚本](check_grouped.py) · [原始计时](grouped-times.json)

| 投影 | eager | 局部图 | 加速比 |
| --- | ---: | ---: | ---: |
| gate/up | 1.736 ms | 1.416 ms | 1.23× |
| down | 1.121 ms | 0.864 ms | 1.30× |

![分组投影的同步计时中位数](../../docs/visuals/figures/graph-time.svg)

要测整机收益，在同一份联合 HiF4 配方上只切换局部图开关，固定卡数、请求、并发和生成长度，两边都预热后再统计输出 token/s。分别记录所有卡的总输出吞吐和每请求速度。
