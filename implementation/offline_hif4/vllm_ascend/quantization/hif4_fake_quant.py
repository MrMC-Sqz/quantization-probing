# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: Copyright contributors to the vLLM Ascend project

import torch
from torch.nn.functional import pad

HIF4_BLOCK_SIZE = 64
HIF4_MICROBLOCK_SIZE = 8
HIF4_SUBBLOCK_SIZE = 4
E6M2_MIN = 2.0**-48
E6M2_MAX = 49152.0
S1P2_MAX_CODE = 7


def fake_quant_hif4_bf16(x: torch.Tensor) -> torch.Tensor:
    """Round finite BF16 activations through HiF4 along the last axis.

    Follow the HiFloat4 To_HiFX reference. Keep the scale calculation and
    reciprocal BF16 rounding, then emulate the element codes in FP32.
    """
    if x.dtype != torch.bfloat16:
        raise TypeError(f"HiF4 fake quantization requires BF16 experts input before MXFP quantization, got {x.dtype}")
    if x.ndim == 0:
        raise ValueError("HiF4 fake quantization requires a hidden dimension")
    if x.numel() == 0:
        return x

    width = x.shape[-1]
    padding = (-width) % HIF4_BLOCK_SIZE
    padded = pad(x, (0, padding)) if padding else x
    blocks = padded.float().reshape(-1, HIF4_BLOCK_SIZE)
    magnitude = blocks.abs().reshape(
        -1, HIF4_BLOCK_SIZE // HIF4_MICROBLOCK_SIZE, HIF4_MICROBLOCK_SIZE // HIF4_SUBBLOCK_SIZE, HIF4_SUBBLOCK_SIZE
    )
    max4 = magnitude.amax(dim=-1, keepdim=True)
    max8 = max4.amax(dim=-2, keepdim=True)
    max64 = max8.amax(dim=-3, keepdim=True)

    # Round max / 7 to BF16 before E6M2 rounding. The reciprocal also
    # rounds to BF16 in the reference.
    inv_max = torch.full_like(max64, 1.0 / S1P2_MAX_CODE, dtype=torch.bfloat16).float()
    scale = (max64 * inv_max).to(torch.bfloat16).float().clamp(E6M2_MIN, E6M2_MAX)
    step = torch.exp2(torch.floor(torch.log2(scale)) - 2)
    scale = torch.round(scale / step) * step
    reciprocal = scale.reciprocal().to(torch.bfloat16).float()

    scale8 = 1.0 + (max8 * reciprocal >= 4.0).float()
    scale4 = 1.0 + (max4 * reciprocal / scale8 >= 2.0).float()
    micro_scale = scale8 * scale4
    # The unsigned S1P2 code rounds ties up before the sign is restored.
    code = torch.floor((magnitude * reciprocal / micro_scale) * 4.0 + 0.5).clamp_max(S1P2_MAX_CODE)
    decoded = (code * 0.25 * micro_scale * scale).reshape_as(blocks)
    restored = torch.where(blocks < 0, -decoded, decoded).to(torch.bfloat16).reshape(padded.shape)
    return restored[..., :width].contiguous() if padding else restored
