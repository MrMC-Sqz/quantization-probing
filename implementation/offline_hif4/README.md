# DeepSeek-V4.1-Flash-1017 路由专家离线 HiF4 权重

服务器为 `195.121.2.18`。原始模型目录是 `/home/mrmc/dsv41-hif4/models/DeepSeek-V4.1-Flash-1017`。数据盘上的离线权重目录为

```text
/data/storage/s30082487/dsv41-hif4/DeepSeek-V4.1-Flash-1017-routed-hif4-v1
```

目录中 `index.json` 为完整发布清单。每个 safetensors 文件包含同层连续 8 个全局专家的 w1、w3、w2 编码和尺度。覆盖主模型 40 层、15,360 个路由专家，1,920 个分片。其他模型参数继续从原始模型加载。分片有效载荷和文件头合计 305,765,744,640 字节。完整性核验见 [readback.json](readback.json)，真机回放见 [verification.json](verification.json)。

![从模型清单定位到一个权重块](../../docs/visuals/figures/shards.svg)

## 数据怎么走

[convert.py](convert.py) 读取 checkpoint 并组织分片，[pack.cpp](pack.cpp) 在 CPU 上完成 MXFP4 解码与 HiF4 舍入。每 64 个权重占 32 字节编码和 4 字节尺度字。尺度字低 8 位是 E6M2，接着 8 位是每 8 元素的标志，高 16 位是每 4 元素的标志。该布局用于本次 BF16 仿真实现。

![加载时安装权重，前向时选中专家](../../docs/visuals/figures/lifecycle.svg)

当前静态模型加载器先让 vLLM 按正常流程准备本地原生权重；随后对每个本地专家核验原生投影的字节指纹，将持久化 HiF4 编码写入原有显存，并释放原生尺度。HiF4 尺度保存在锁页主机内存。前向时只传本次专家的尺度，在 NPU 临时展开 BF16，w13、w2 各自的输入激活仍实时做 HiF4 舍入。更换 checkpoint 时重新导出并启动服务。

## 修改位置

- [hif4_routed.py](vllm_ascend/quantization/methods/w4a8/hif4_routed.py) 读取 `DSV41_HIF4_PACKED_DIR`，安装离线权重，并向两次投影传递当前层的尺度。
- [hif4_offline_weights.py](vllm_ascend/quantization/hif4_offline_weights.py) 读取 safetensors，校验全局专家到本地槽位的映射及原生权重指纹，实现 NPU 展开 kernel。
- [hif4_routed_reference.py](vllm_ascend/quantization/hif4_routed_reference.py) 为命中的专家选择离线展开分支，保留原来的激活伪量化和矩阵乘。
- [hif4_fake_quant.py](vllm_ascend/quantization/hif4_fake_quant.py) 实现 BF16 输入的 HiF4 舍入。原来的完整路由穿刺开关和模型分支在 `ascend_config.py` 和 `quantization/configs/fp8_config.py`。

[vllm-ascend-offline.patch](vllm-ascend-offline.patch) 适用于已有在线 HiF4 实验代码。[vllm-ascend-complete.patch](vllm-ascend-complete.patch) 适用于干净的 `c12397a088f7e63ed9defae66ac98faffee88b81`，包含此次离线实现、原有伪量化以及实验所用四卡运行修改。选择与起点匹配的一份补丁即可。

## 现有服务器入口

2026-12-02 启动的 GPQA 服务使用的代码位于 `/home/mrmc/dsv41-hif4/runtime/offline-hif4-v1`。[serve.sh](serve.sh) 设置离线权重目录，再调用实验根目录的 [serve_routed_hif4.sh](serve_routed_hif4.sh)，使用设备 0–3 和 8000 端口。本地收录的是完整补丁涉及的 10 个源码文件。复现时应在完整的 vLLM-Ascend 源码上应用补丁，并让启动脚本的 PYTHONPATH 指向打过补丁的完整源码根目录。权重目录在现有专用容器中已只读挂载；重建或重启容器时须恢复这个运行时挂载，例如在创建容器时添加

```bash
--mount type=bind,src=/data/storage/s30082487/dsv41-hif4/DeepSeek-V4.1-Flash-1017-routed-hif4-v1,dst=/data/storage/s30082487/dsv41-hif4/DeepSeek-V4.1-Flash-1017-routed-hif4-v1,readonly
```

服务器已完成转换。重新生成时，在 Linux 主机的代码目录运行以下命令，`MODEL_DIR` 为原始模型目录、`OUT_DIR` 为目标目录。转换可按完整分片续跑。

```bash
g++ -std=c++17 -O3 -march=native -shared -fPIC -pthread pack.cpp -o pack.so
python3 convert.py "$MODEL_DIR" "$OUT_DIR" --workers 48
```

四张卡均已验证读取落盘文件、展开 BF16 和两次投影。回放固定第 0、20、39 层，使用真实权重、合成输入及显式专家映射。完整模型的启动核验记录显示 4 个 rank 各加载 40 层，验证请求生成了 14 个 token。[启动核验记录](offline-verified.json)

![四卡抽样回放与整模型加载分别检查什么？](../../docs/visuals/figures/verification.svg)

## 核对源码版本

在本目录运行下列命令，可对照评测容器中的源码、启动脚本和补丁核验本地文件。

```bash
shasum -a 256 -c runtime-source.sha256
```
