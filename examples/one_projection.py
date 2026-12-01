"""在 CPU 上观察一行激活与一行专家权重，调用实验实际使用的 PyTorch 函数。"""
import torch

from vllm_ascend.quantization.hif4_fake_quant import fake_quant_hif4_bf16
from vllm_ascend.quantization.hif4_routed_reference import decode_mxfp4, expert_linear


def main():
    # 一个 token、64 个输入特征、一个输出特征。只让前两项参与点积。
    token = torch.zeros((1, 64), dtype=torch.bfloat16)
    token[0, :2] = torch.tensor([7.0, 1.5])

    # 每字节放两个 MXFP4 码。0x37 的低位 7 表示 +6，高位 3 表示 +1.5。
    packed = torch.zeros((1, 32), dtype=torch.uint8)
    packed[0, 0] = 0x37
    scales = torch.full((1, 2), 127, dtype=torch.uint8)
    weight = decode_mxfp4(packed, scales)
    for name, row in (("激活", token), ("解码后的权重", weight)):
        rounded = fake_quant_hif4_bf16(row)
        print(f"{name}前两项 {row[0, :2].tolist()} → {rounded[0, :2].tolist()}")

    for name, qw, qa in (("参考", False, False), ("仅 W", True, False),
                         ("仅 A", False, True), ("W 和 A", True, True)):
        output = expert_linear(token, packed, scales, quantize_weight=qw, quantize_activation=qa)
        print(f"{name}的点积输出 {output.item()}")


if __name__ == "__main__":
    main()
