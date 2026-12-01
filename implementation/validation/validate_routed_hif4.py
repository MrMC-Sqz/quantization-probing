"""Check native packing and replay one real expert on a deterministic BF16 input."""
import json
import os
import runpy
from pathlib import Path

import torch
import torch.nn.functional as F
import torch_npu
from safetensors import safe_open

from vllm_ascend.quantization.hif4_routed_reference import decode_mxfp4, expert_linear, grouped_linear
from vllm_ascend.quantization.hif4_fake_quant import fake_quant_hif4_bf16

root = Path(__file__).resolve().parent
model = root / "models/DeepSeek-V4.1-Flash-1017"
mapping = json.loads((model / "model.safetensors.index.json").read_text())["weight_map"]
official = runpy.run_path(str(model / "inference/convert.py"))
scalar = runpy.run_path(str(root / "src/vllm-ascend/tests/ut/quantization/test_hif4_fake_quant.py"))["_reference"]
torch.manual_seed(1024)
torch.set_num_threads(4)
device = os.environ.get("REPLAY_DEVICE", "cpu")
weights = []
for name in ("w1", "w3", "w2"):
    tensors = []
    for suffix in ("weight", "scale"):
        key = f"layers.2.ffn.experts.0.{name}.{suffix}"
        with safe_open(str(model / mapping[key]), framework="pt", device="cpu") as shard:
            tensors.append(shard.get_tensor(key))
    w, s = tensors
    v, block_scale = official["cast_e2m1fn_to_e4m3fn"](w[:32, :32], s[:32, :2])
    oracle = v.float() * block_scale.float().repeat_interleave(32,0).repeat_interleave(32,1)
    got = decode_mxfp4(w[:32,:32], s[:32,:2])
    torch.testing.assert_close(got.float(), oracle, rtol=0, atol=0)
    torch.testing.assert_close(fake_quant_hif4_bf16(got.to(device)).cpu(), scalar(got), rtol=0, atol=0)
    weights.append((w.to(device), s.view(torch.uint8).to(device)))
x = torch.randn(3,5120,dtype=torch.bfloat16).to(device)
reference = None
for qw, qa in ((False,False),(True,False),(False,True),(True,True)):
    def project(z, pair):
        return expert_linear(z,*pair,quantize_weight=qw,quantize_activation=qa)
    gate, up = [project(x,pair) for pair in weights[:2]]
    mid = F.silu(gate.clamp(max=10)) * up.clamp(-10,10)
    out = project(mid,weights[2])
    if reference is None:
        reference = out.float()
    if qw and qa:
        for z, pair, y in ((x,weights[0],gate),(mid,weights[2],out)):
            dense_w = fake_quant_hif4_bf16(decode_mxfp4(*pair))
            expected = F.linear(fake_quant_hif4_bf16(z),dense_w)
            torch.testing.assert_close(y,expected,rtol=0.01,atol=0.001)
            got = grouped_linear(z,pair[0][None],pair[1][None],torch.tensor([len(z)],device=device),1)
            torch.testing.assert_close(got,y,rtol=0,atol=0)
    assert torch.isfinite(out).all()
    print(device,qw,qa,float((out.float()-reference).norm()/reference.norm()),flush=True)
