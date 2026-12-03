"""Reconstruct a routed expert's HiF4-rounded weight from its native MXFP4 shard."""
import torch
from vllm.triton_utils import tl, triton


@triton.jit
def _reconstruct(raw, scales, out, blocks, B: tl.constexpr):
    # Independent 64-wide HiF4 blocks along the input dimension.
    block = tl.program_id(0) * B + tl.arange(0, B)
    k = tl.arange(0, 64)
    offsets = block[:, None] * 64 + k[None, :]
    valid = block[:, None] < blocks
    byte = tl.load(raw + offsets // 2, mask=valid, other=0).to(tl.int32)
    code = (byte >> ((k[None, :] % 2) * 4)) & 15
    v = code & 7
    mag = tl.where(v < 4, v * 0.5, tl.where(v < 6, v - 2., (v - 4.) * 2.))
    exponent = tl.load(scales + offsets // 32, mask=valid, other=127).to(tl.int32)
    weight = (mag * tl.exp2((exponent - 127).to(tl.float32))).to(tl.bfloat16).to(tl.float32)
    m4 = tl.max(tl.reshape(weight, (B * 16, 4)), 1)
    m8 = tl.max(tl.reshape(m4, (B * 8, 2)), 1)
    m64 = tl.max(tl.reshape(m8, (B, 8)), 1)
    base = (m64 * 0.142578125).to(tl.bfloat16).to(tl.float32)
    base = tl.minimum(tl.maximum(base, 2.**-48), 49152.)
    # Round normal FP32 to two mantissa bits, ties to even.
    bits = base.to(tl.int32, bitcast=True)
    base = ((bits + 1048575 + ((bits >> 21) & 1)) & -2097152).to(tl.float32, bitcast=True)
    inv = (1.0 / base).to(tl.bfloat16).to(tl.float32)
    mul8 = tl.where(tl.reshape(m8,(B,8)) * inv[:,None] >= 4., 2., 1.)
    scaled4 = tl.reshape(tl.reshape(m4,(B,16)) * inv[:,None], (B*8,2))
    mul4 = tl.where(scaled4 / tl.reshape(mul8,(B*8,1)) >= 2., 2., 1.)
    local = tl.reshape(mul4 * tl.reshape(mul8,(B*8,1)), (B*16,1))
    units = tl.reshape(weight * inv[:,None], (B*16,4)) / local * 4.
    level = tl.minimum(tl.floor(units + 0.5), 7.)
    value = tl.reshape(level * 0.25 * local, (B,64)) * base[:,None]
    tl.store(out + offsets, tl.where(code >= 8, -value, value), mask=valid)


def reconstruct_hif4_weight(raw, scales):
    n, k2 = raw.shape
    if k2 % 32 or scales.shape != (n,k2//16) or not raw.is_contiguous() or not scales.is_contiguous():
        raise ValueError("Expected contiguous K-aligned checkpoint weight and scales")
    out = torch.empty((n,k2*2),dtype=torch.bfloat16,device=raw.device)
    blocks = n * k2 // 32
    _reconstruct[(triton.cdiv(blocks,64),)](raw.view(torch.uint8),scales.view(torch.uint8),out,blocks,B=64)
    return out
