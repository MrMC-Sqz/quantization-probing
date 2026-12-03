"""Run with torchrun --standalone --nproc-per-node=4. Exercises offline loading and both projections."""
import json
import os
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import torch
import torch.nn.functional as F
import torch_npu  # noqa: F401
from safetensors import safe_open
from vllm_ascend.quantization.hif4_offline_weights import expand
from vllm_ascend.quantization.hif4_weight_kernel import reconstruct_hif4_weight
from vllm_ascend.quantization.methods.w4a8.hif4_routed import HiF4RoutedReference


@torch.inference_mode()
def run(model, packed):
    rank = int(os.environ.get("LOCAL_RANK", 0))
    torch.npu.set_device(rank)
    torch.set_num_threads(2)
    torch.manual_seed(823 + rank)
    method = object.__new__(HiF4RoutedReference)
    mapping = json.loads((model/"model.safetensors.index.json").read_text())["weight_map"]
    checked = 0
    for layer_id in (0, 20, 39):
        experts = [rank*96+95, rank*96]
        placement = torch.full((384,), -1, dtype=torch.int32)
        placement[experts] = torch.tensor([0, 1], dtype=torch.int32)
        layer = SimpleNamespace(layer_name=f"model.layers.{layer_id}.mlp.experts", ascend_expert_map=placement)
        for key, projections in (("w13", ("w1","w3")), ("w2", ("w2",))):
            for attr, suffix in (("weight","weight"),("weight_scale","scale")):
                tensors = []
                for expert in experts:
                    rows = []
                    for proj in projections:
                        name = f"layers.{layer_id}.ffn.experts.{expert}.{proj}.{suffix}"
                        with safe_open(str(model/mapping[name]), framework="pt") as file:
                            rows.append(file.get_tensor(name).view(torch.uint8))
                    tensors.append(torch.cat(rows))
                setattr(layer, f"{key}_{attr}", torch.stack(tensors).npu())
        x = torch.randn(4,5120,dtype=torch.bfloat16).npu()
        ctx = SimpleNamespace(layer=layer,hidden_states=x,group_list=torch.tensor([2,1]).npu(),
                              group_list_type=1,topk_scales=None)
        def project():
            first = method.apply_gmm1(ctx)
            gate,up = first.chunk(2,dim=-1)
            mid = F.silu(gate.clamp(max=10))*up.clamp(-10,10)
            mid,scale = method.apply_act_quant(ctx,mid)
            return first,method.apply_gmm2(ctx,mid,scale)

        original = project()
        expected = {key:[reconstruct_hif4_weight(w,s) for w,s in zip(getattr(layer,key+"_weight"),getattr(layer,key+"_weight_scale"))] for key in ("w13","w2")}
        with patch.dict(os.environ, DSV41_HIF4_PACKED_DIR=str(packed)):
            method.process_weights_after_loading(layer)
        for key in expected:
            host = layer._hif4_offline_scales[key]
            assert host.is_pinned() and getattr(layer,key+"_weight_scale").numel()==0
            for i,prev in enumerate(expected[key]):
                got=expand(getattr(layer,key+"_weight")[i],host[i].to(x.device))
                assert torch.equal(prev.view(torch.int16),got.view(torch.int16))
                checked += got.numel()
        assert all(torch.equal(a.view(torch.int16),b.view(torch.int16)) for a,b in zip(original,project()))
    print(json.dumps(dict(rank=rank, layers=[0,20,39], experts_per_layer=2,
                          weight_elements_exact=checked, both_projection_outputs_exact=True)),flush=True)


if __name__=="__main__":
    run(Path(sys.argv[1]),Path(sys.argv[2]))
