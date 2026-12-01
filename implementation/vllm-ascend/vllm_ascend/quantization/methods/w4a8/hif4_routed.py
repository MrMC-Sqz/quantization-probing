"""Full DeepSeek V4.1 routed-only HiF4 simulation on the segmented eager path."""
from vllm.logger import logger

from vllm_ascend.quantization.hif4_routed_reference import grouped_linear
from vllm_ascend.quantization.quant_type import QuantType

from .w4a8_mxfp4 import AscendW4A8MXFPDSDynamicFusedMoEMethod


class HiF4RoutedReference(AscendW4A8MXFPDSDynamicFusedMoEMethod):
    quant_type = QuantType.NONE  # Dispatch BF16; each matmul simulates its own inputs.
    fused_activations = frozenset()
    supports_eplb = False

    def process_weights_after_loading(self, layer):
        # Preserve the checkpoint's output-major nibbles and per-row E8M0 scales.
        for key in ("w13", "w2"):
            w = getattr(layer, key + "_weight")
            s = getattr(layer, key + "_weight_scale")
            if w.ndim != 3 or s.shape != (*w.shape[:-1], w.shape[-1] // 16):
                raise ValueError(f"Unexpected packed expert layout for {key}")

    def apply(self, **kwargs):
        from vllm_ascend.ops.fused_moe.routed_experts import AscendUnquantizedFusedMoEMethod
        return AscendUnquantizedFusedMoEMethod.apply(self, **kwargs)

    def _project(self, ctx, x, key):
        layer = ctx.layer
        result = grouped_linear(x, getattr(layer, key + "_weight"), getattr(layer, key + "_weight_scale"),
                                ctx.group_list, ctx.group_list_type)
        logger.info_once("DeepSeek V4.1 routed HiF4 W4A4 reference projection %s", key)
        return result

    def apply_gmm1(self, mlp_compute_input):
        return self._project(mlp_compute_input, mlp_compute_input.hidden_states, "w13")

    def apply_act_quant(self, mlp_compute_input, hidden_states):
        if mlp_compute_input.topk_scales is not None:
            hidden_states = (hidden_states * mlp_compute_input.topk_scales).to(hidden_states.dtype)
        return hidden_states, None

    def apply_gmm2(self, mlp_compute_input, hidden_states, act_out_scale):
        return self._project(mlp_compute_input, hidden_states, "w2")
