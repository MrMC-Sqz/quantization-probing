"""Replay actual expert shards on one NPU through both routed projections."""
import argparse
import json
import os
import statistics
import time
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import torch
import torch.nn.functional as F
import torch_npu  # noqa: F401
from safetensors import safe_open

from vllm_ascend.quantization.methods.w4a8.hif4_routed import HiF4RoutedReference


def checkpoint_layer(model, experts, first_expert):
    mapping = json.loads((model / "model.safetensors.index.json").read_text())["weight_map"]

    def read(expert, names, suffix):
        parts = []
        for name in names:
            key = f"layers.2.ffn.experts.{expert}.{name}.{suffix}"
            with safe_open(str(model / mapping[key]), framework="pt") as shard:
                parts.append(shard.get_tensor(key).view(torch.uint8))
        return torch.cat(parts)

    layer = SimpleNamespace(layer_name="model.layers.2.mlp.experts")
    for key, names in (("w13", ["w1", "w3"]), ("w2", ["w2"])):
        for attr, suffix in (("weight", "weight"), ("weight_scale", "scale")):
            value = torch.stack([read(e, names, suffix) for e in range(first_expert, first_expert + experts)]).npu()
            setattr(layer, f"{key}_{attr}", value)
    return layer


def prepare(method, layer, count):
    with patch.dict(os.environ, DSV41_HIF4_HOST_CACHE_LAYERS=str(count)):
        method.process_weights_after_loading(layer)


def project(method, layer, x, groups, kind):
    ctx = SimpleNamespace(layer=layer, hidden_states=x, group_list=groups, group_list_type=kind, topk_scales=None)
    first = method.apply_gmm1(ctx)
    gate, up = first.chunk(2, dim=-1)
    mid = F.silu(gate.clamp(max=10)) * up.clamp(-10, 10)
    mid, scale = method.apply_act_quant(ctx, mid)
    return first, method.apply_gmm2(ctx, mid, scale)


@torch.inference_mode()
def main(model, repeats, experts):
    rank = int(os.environ.get("LOCAL_RANK", 0))
    distributed = int(os.environ.get("WORLD_SIZE", 1)) > 1
    if distributed:
        if int(os.environ["WORLD_SIZE"]) != 4:
            raise ValueError("The checkpoint replay expects four local EP shards")
        torch.npu.set_device(rank)
        torch.distributed.init_process_group("gloo")
    torch.manual_seed(1024 + rank)
    torch.set_num_threads(2)
    # The test supplies a real checkpoint shard and group lists in place of EP dispatch.
    method = object.__new__(HiF4RoutedReference)
    cached = checkpoint_layer(model, experts, rank * 96)
    original = SimpleNamespace(**vars(cached))
    prepare(method, original, 0)
    prepare(method, cached, 2)
    assert not cached._hif4_host_weights
    prepare(method, cached, 3)
    buffers = [w for tensors in cached._hif4_host_weights.values() for w in tensors]
    assert len(buffers) == experts * 2 and all(w.is_pinned() for w in buffers)

    for kind, group_list, active in ((0, [2, 3], 3), (1, [0, 3], 3), (2, [[1, 2], [0, 1]], 3),
                                     (1, [0, 0], 0)):
        x = torch.randn(4, 5120, dtype=torch.bfloat16).npu()
        if kind in (0, 1):
            group_list = group_list + [group_list[-1] if kind == 0 else 0] * (experts - 2)
        groups = torch.tensor(group_list).npu()
        control = project(method, original, x, groups, kind)
        result = project(method, cached, x, groups, kind)
        for expected, actual in zip(control, result):
            assert torch.isfinite(actual).all() and torch.equal(expected, actual)
            assert torch.count_nonzero(actual[active:]) == 0

    active_experts = min(6, experts)
    x = torch.randn(active_experts, 5120, dtype=torch.bfloat16).npu()
    cases = [("on_demand", original), ("host_cache", cached)]
    elapsed = {name: [] for name, _ in cases}
    for iteration in range(repeats + 3):
        counts = torch.zeros(experts, dtype=torch.int64)
        counts[torch.randperm(experts)[:active_experts]] = 1
        groups = counts.npu()
        outputs = {}
        for name, layer in (cases if iteration % 2 else reversed(cases)):
            torch.npu.synchronize()
            if distributed:
                torch.distributed.barrier()
            start = time.perf_counter()
            outputs[name] = project(method, layer, x, groups, 1)
            torch.npu.synchronize()
            if iteration >= 3:
                elapsed[name].append((time.perf_counter() - start) * 1000)
        assert all(torch.equal(a, b) for a, b in zip(outputs["on_demand"], outputs["host_cache"]))
    print(json.dumps(dict(
        exact_outputs=True, rank=rank, experts=experts, active_experts=active_experts, layer=2, repeats=repeats,
        host_bytes=sum(w.numel() * w.element_size() for w in buffers),
        median_ms={name: statistics.median(times) for name, times in elapsed.items()},
    )), flush=True)
    if distributed:
        torch.distributed.destroy_process_group()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("--repeats", type=int, default=15)
    parser.add_argument("--experts", type=int, default=2, choices=range(2, 97), metavar="2..96")
    args = parser.parse_args()
    if args.repeats < 1:
        parser.error("--repeats must be positive")
    main(args.model, args.repeats, args.experts)
