# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: Copyright contributors to the vLLM Ascend project

import math

import pytest
import torch

from vllm_ascend.quantization.hif4_fake_quant import fake_quant_hif4_bf16


def _bf16(value):
    return torch.tensor(value, dtype=torch.bfloat16).item()


def _reference_block(values):
    # Scalar counterpart of HiFloat4's To_HiFX for a single padded block.
    padded = list(values) + [0.0] * (64 - len(values))
    scale = min(max(_bf16(max(map(abs, padded)) * _bf16(1 / 7)), 2.0**-48), 49152.0)
    step = 2.0 ** (math.floor(math.log2(scale)) - 2)
    scale = round(scale / step) * step
    reciprocal = _bf16(1 / scale)
    out = []
    for index, value in enumerate(padded):
        group8_start = index // 8 * 8
        group4_start = index // 4 * 4
        scale8 = 2 if max(map(abs, padded[group8_start : group8_start + 8])) * reciprocal >= 4 else 1
        scale4 = 2 if max(map(abs, padded[group4_start : group4_start + 4])) * reciprocal / scale8 >= 2 else 1
        level = min(math.floor(abs(value) * reciprocal / (scale8 * scale4) * 4 + 0.5), 7) / 4
        out.append(math.copysign(scale * scale8 * scale4 * level, value))
    return out[: len(values)]


def _reference(x):
    return torch.tensor(
        [
            [value for start in range(0, len(row), 64) for value in _reference_block(row[start : start + 64])]
            for row in x.tolist()
        ],
        dtype=x.dtype,
    )


@pytest.mark.parametrize("width", [1, 63, 64, 65, 129])
def test_fake_quant_matches_reference(width):
    seed = torch.Generator().manual_seed(42)
    x = torch.randn(3, width, generator=seed, dtype=torch.bfloat16)
    x[0].zero_()
    x[1, 0] = -100
    x[2] *= 2.0**-44
    out = fake_quant_hif4_bf16(x)
    torch.testing.assert_close(out, _reference(x), rtol=0, atol=0)
    assert out.shape == x.shape and out.dtype == x.dtype and out.device == x.device


def test_fake_quant_ties_saturate_and_preserve_input():
    x = torch.zeros(1, 128, dtype=torch.bfloat16)
    x[0, :8] = torch.tensor([7, -7, 0.125, -0.125, 0.375, -0.375, 3.5, -3.5])
    x[0, 64] = 1e8
    original = x.clone()
    torch.testing.assert_close(fake_quant_hif4_bf16(x), _reference(x), rtol=0, atol=0)
    assert torch.equal(x, original)


def test_fake_quant_accepts_noncontiguous_and_empty_bf16():
    x = torch.arange(260, dtype=torch.bfloat16).reshape(130, 2).T
    torch.testing.assert_close(fake_quant_hif4_bf16(x), _reference(x), rtol=0, atol=0)
    empty = x[:0]
    assert fake_quant_hif4_bf16(empty).shape == empty.shape


def test_fake_quant_rejects_already_quantized_input():
    with pytest.raises(TypeError, match="BF16"):
        fake_quant_hif4_bf16(torch.zeros(1, 64, dtype=torch.float8_e4m3fn))
