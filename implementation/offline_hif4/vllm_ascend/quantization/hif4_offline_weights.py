"""Immutable routed HiF4 files, local expert placement and BF16 expansion."""
import hashlib
import json
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

import torch
from safetensors import safe_open
from vllm.triton_utils import tl, triton

@triton.jit
def _expand(codes, meta, out, blocks, B: tl.constexpr):
    block = tl.program_id(0) * B + tl.arange(0, B)
    k = tl.arange(0, 64)
    offsets = block[:, None] * 64 + k[None, :]
    valid = block < blocks
    word = tl.load(meta + block, mask=valid, other=0)
    byte = tl.load(codes + offsets // 2, mask=valid[:, None], other=0).to(tl.int32)
    nibble = (byte >> ((k[None, :] % 2) * 4)) & 15
    exp8 = (word[:, None] >> (8 + k[None, :] // 8)) & 1
    exp4 = (word[:, None] >> (16 + k[None, :] // 4)) & 1
    # Reconstruct S * 2**(exp8 + exp4) / 4 exactly from the E6M2 fields.
    exponent = ((word >> 2) & 63)[:, None] + 77 + exp8 + exp4
    mantissa = (word & 3)[:, None] << 21
    step = ((exponent << 23) | mantissa).to(tl.float32, bitcast=True)
    value = (nibble & 7).to(tl.float32) * step
    tl.store(out + offsets, tl.where(nibble >= 8, -value, value), mask=valid[:, None])


def expand(codes, metadata):
    n, half_k = codes.shape
    out = torch.empty((n, half_k * 2), device=codes.device, dtype=torch.bfloat16)
    blocks = metadata.numel()
    _expand[(triton.cdiv(blocks, 64),)](codes, metadata, out, blocks, B=64)
    return out


def _sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


@lru_cache(maxsize=1)
def _index(directory):
    index = json.loads((Path(directory) / "index.json").read_text())
    if (index["format"], index["layers"], index["experts"], index["experts_per_shard"]) != (
        "dsv41-hif4-block64-v1", 40, 384, 8
    ):
        raise ValueError("Unexpected routed HiF4 manifest")
    return index


@torch.no_grad()
def install_offline(layer, layer_index, directory):
    index = _index(directory)
    size = layer.w2_weight.shape[0]
    placement = layer.ascend_expert_map
    if placement is None:
        if size != index["experts"]:
            raise ValueError("Missing global-to-local expert map")
        placement = range(size)
    else:
        placement = placement.tolist()
    groups = defaultdict(list)
    slots = []
    for expert, slot in enumerate(placement):
        if slot >= 0:
            groups[expert // 8 * 8].append((expert, slot))
            slots.append(slot)
    if len(placement) != 384 or sorted(slots) != list(range(size)):
        raise ValueError("Expected unique local slots for main routed experts")

    host = {}
    for key in ("w13", "w2"):
        codes = getattr(layer, key + "_weight")
        n, half_k = codes.shape[-2:]
        if (n, half_k) != {"w13": (4608, 2560), "w2": (5120, 1152)}[key]:
            raise ValueError("Offline checkpoint requires unpadded V4.1 Flash TP=1 projections")
        host[key] = torch.empty((size, n, half_k // 32), dtype=torch.int32, device="cpu", pin_memory=True)

    for first, experts in groups.items():
        name = f"layer-{layer_index:02d}/experts-{first:03d}-{first+7:03d}.safetensors"
        path = Path(directory) / name
        item = index["shards"][name]
        if _sha(path) != item["sha256"]:
            raise ValueError(f"Corrupt HiF4 file: {path}")
        with safe_open(str(path), framework="pt", device="cpu") as shard:
            for expert, slot in experts:
                for proj, key in (("w1","w13"),("w3","w13"),("w2","w2")):
                    rows = {"w1": slice(0,2304), "w3": slice(2304,4608), "w2": slice(None)}[proj]
                    codes = getattr(layer, key + "_weight")[slot,rows].view(torch.uint8)
                    scales = getattr(layer, key + "_weight_scale")[slot,rows].view(torch.uint8)
                    # Detect wrong checkpoint, swapped gate/up, or EP permutation before replacing bytes.
                    digest = hashlib.sha256(codes.cpu().contiguous().numpy())
                    digest.update(scales.cpu().contiguous().numpy())
                    if digest.hexdigest() != item["source_tensors"][f"{expert}.{proj}"]:
                        raise ValueError(f"Native source mismatch: layer {layer_index} expert {expert} {proj}")
                    codes.copy_(shard.get_slice(proj + ".codes")[expert-first])
                    host[key][slot,rows].copy_(shard.get_slice(proj + ".scales")[expert-first])
    layer._hif4_offline_scales = host
    for key in ("w13","w2"):
        old = getattr(layer, key + "_weight_scale")
        old.data = old.data.new_empty(0)
