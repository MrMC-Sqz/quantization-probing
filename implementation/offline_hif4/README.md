# DeepSeek-V4.1-Flash-1017 路由专家离线 HiF4 权重

首次部署请从[四卡实操](../../docs/08-离线HiF4端到端实操.md)开始。服务需要同时读取原始 checkpoint 和离线专家分片。教程中两者分别挂载到 `/model` 和 `/packed`，环境变量 `DSV41_HIF4_PACKED_DIR` 指向后者。

目录中 `index.json` 为完整发布清单。每个 safetensors 文件包含同层连续 8 个全局专家的 w1、w3、w2 编码和尺度。覆盖主模型 40 层、15,360 个路由专家，1,920 个分片。其他模型参数继续从原始模型加载。按[四卡实操第 3 步](../../docs/08-离线HiF4端到端实操.md)清点文件并回读校验。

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

## 生成权重并验证

先按四卡实操准备完整插件和挂载目录。不要直接照搬 [serve.sh](serve.sh) 和 [serve_routed_hif4.sh](serve_routed_hif4.sh) 中的路径。在 Linux 主机的本目录运行以下命令，`MODEL_DIR` 为原始模型目录、`OUT_DIR` 为目标目录。转换可按完整分片续跑。

```bash
g++ -std=c++17 -O3 -march=native -shared -fPIC -pthread pack.cpp -o pack.so
python3 convert.py "$MODEL_DIR" "$OUT_DIR" --workers 48
```

运行 [verify_loading.py](verify_loading.py)，检查第 0、20、39 层的展开值和两次投影。再启动整模型，逐个核对四个 rank 是否各加载 40 层，发一条短请求检查响应和终止原因。

![四卡抽样回放与整模型加载分别检查什么？](../../docs/visuals/figures/verification.svg)

## 核对源码版本

在本目录运行下列命令，可对照评测容器中的源码、启动脚本和补丁核验本地文件。

```bash
sha256sum -c runtime-source.sha256
```
