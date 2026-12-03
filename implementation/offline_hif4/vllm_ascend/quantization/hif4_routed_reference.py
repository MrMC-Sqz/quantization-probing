"""Eager reference for native packed experts; materialize only active weight tiles."""
import torch
import torch.nn.functional as F

from .hif4_fake_quant import fake_quant_hif4_bf16


def decode_mxfp4(packed, scales):
    """Checkpoint layout [output,K/2], low nibble first, one E8M0 per 32 K."""
    raw = packed.view(torch.uint8)
    codes = torch.stack((raw & 15, raw >> 4), dim=-1).flatten(-2)
    table = torch.tensor([0., .5, 1., 1.5, 2., 3., 4., 6.,
                          -0., -.5, -1., -1.5, -2., -3., -4., -6.], device=raw.device)
    scale = scales.view(torch.uint8).float()
    factor = torch.exp2(scale - 127).masked_fill(scale == 255, float("nan"))
    values = table[codes.long()].unflatten(-1, (-1, 32)) * factor.unsqueeze(-1)
    return values.flatten(-2).to(torch.bfloat16)


def expert_linear(x, packed, scales, *, quantize_weight=True, quantize_activation=True):
    if quantize_activation:
        x = fake_quant_hif4_bf16(x)
    if x.device.type == "npu" and quantize_weight:
        from .hif4_weight_kernel import reconstruct_hif4_weight
        return F.linear(x, reconstruct_hif4_weight(packed, scales))
    out = x.new_empty(x.shape[0], packed.shape[0])
    for first in range(0, packed.shape[0], 256):
        rows = slice(first, first + 256)
        w = decode_mxfp4(packed[rows], scales[rows])
        if quantize_weight:
            w = fake_quant_hif4_bf16(w)
        out[:, rows] = F.linear(x, w)
    return out


def grouped_linear(x, packed, scales, groups, kind, *, offline_scales=None):
    # MC2 may pad the dispatched buffer. Only real expert segments are consumed.
    output = x.new_zeros(x.shape[0], packed.shape[1])
    x = fake_quant_hif4_bf16(x)
    entries = groups.tolist()
    if kind == 2:
        segments = entries
    elif kind == 1:
        segments = enumerate(entries)
    elif kind == 0:
        segments = enumerate(end - start for end, start in zip(entries, [0] + entries))
    else:
        raise ValueError(f"Unknown expert group list format {kind}")
    start = 0
    for expert, count in segments:
        if count == 0:
            continue
        end = start + count
        if count < 0 or end > len(x) or not 0 <= expert < len(packed):
            raise ValueError("Invalid local expert segment")
        if offline_scales is None:
            output[start:end] = expert_linear(x[start:end], packed[expert], scales[expert], quantize_activation=False)
        else:
            from .hif4_offline_weights import expand
            metadata = offline_scales[expert].to(x.device, non_blocking=True)
            output[start:end] = F.linear(x[start:end], expand(packed[expert], metadata))
        start = end
    return output
