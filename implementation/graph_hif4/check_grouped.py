"""Verify the patched grouped_linear entry point against its original eager branch."""
import argparse
import json
import statistics
import time
from pathlib import Path

import torch
import torch_npu
from safetensors import safe_open
from vllm_ascend.quantization import hif4_routed_reference as ref


def load_weights(shard, names):
    def load(field):
        return torch.stack([torch.cat([shard.get_slice(name + '.' + field)[i]
                                      for name in names]) for i in (0, 1)])
    return load('codes').npu(), load('scales').pin_memory()


@torch.inference_mode()
def check_projection(codes, meta):
    inputs = torch.randn(8, 2 * codes.shape[-1], dtype=torch.bfloat16).npu()
    plans = [(0, [1, 3]), (1, [0, 1]), (2, [[1, 1], [0, 2]]),
             (1, [0, 0]), (1, [3, 4]), (1, [5, 1])]
    plans = [(kind, torch.tensor(groups, dtype=torch.int64).npu()) for kind, groups in plans]
    times = {'eager': [], 'graph': []}
    for step in range(60):
        data = inputs if step % 2 else -inputs
        idx = step % len(plans)
        kind, groups = plans[idx]
        answers = {}
        for mode in (('eager', 'graph') if (step // len(plans)) % 2 else ('graph', 'eager')):
            ref._LOCAL_GRAPH = mode == 'graph'
            torch.npu.synchronize()
            start = time.perf_counter()
            answers[mode] = ref.grouped_linear(data, codes, None, groups, kind, offline_scales=meta)
            torch.npu.synchronize()
            if step >= 12 and idx in (0, 1, 2, 4):
                times[mode].append((time.perf_counter() - start) * 1000)
        assert torch.equal(answers['eager'].view(torch.int16), answers['graph'].view(torch.int16)), (step, kind)
    return {name + '_p50_ms': statistics.median(values) for name, values in times.items()}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('weights', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    torch.manual_seed(471)
    torch.npu.set_device(0)
    assert hasattr(ref, '_projection_graphs')
    report = {}
    with safe_open(str(args.weights / 'layer-02/experts-000-007.safetensors'), framework='pt') as shard:
        for name, projections in [('w13', ['w1', 'w3']), ('w2', ['w2'])]:
            report[name] = check_projection(*load_weights(shard, projections))
    assert len(ref._projection_graphs) == 8
    report.update(graphs=len(ref._projection_graphs), bitwise_equal=True, comparisons=120)
    print(report, flush=True)
    args.output.write_text(json.dumps(report, indent=2) + '\n')
