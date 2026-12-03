#!/usr/bin/env bash
set -euo pipefail
root=$(cd -- "$(dirname -- "$0")" && pwd)
export DSV41_MODEL="$root/models/DeepSeek-V4.1-Flash-1017"
export VLLM_USE_V2_MODEL_RUNNER=1 HCCL_OP_EXPANSION_MODE=CCU_SCHED HCCL_BUFFSIZE=1600
export HCCL_CONNECT_TIMEOUT=120 HCCL_EXEC_TIMEOUT=2040 VLLM_EXECUTE_MODEL_TIMEOUT_SECONDS=3000
export OMP_PROC_BIND=false OMP_NUM_THREADS=10 PYTORCH_NPU_ALLOC_CONF=expandable_segments:True
export ASCEND_RT_VISIBLE_DEVICES=0,1,2,3
exec /home/mrmc/dsv41-hif4/vllm-venv/bin/python -m vllm.entrypoints.cli.main serve /home/mrmc/dsv41-hif4/models/DeepSeek-V4.1-Flash-1017 --host 127.0.0.1 --port 8000 --served-model-name dsv41 --data-parallel-size 4 --tensor-parallel-size 1 --enable-expert-parallel --max-model-len 32768 --max-num-batched-tokens 2048 --max-num-seqs 4 --gpu-memory-utilization 0.94 --block-size 128 --quantization deepseek_v4_fp8 --engram-config '{"cpu_offload":true,"dp_shared_memory":true}' --tokenizer-mode deepseek_v41 --reasoning-parser deepseek_v41 --trust-remote-code --no-swa-bounded-replay --enforce-eager --skip-mm-profiling --no-enable-prefix-caching --seed 1024 --additional-config '{"enable_dsv41_hif4_fake_quant": false, "enable_flashcomm1": false, "enable_fused_mc2": 0, "combine_quant_mode": 4, "enable_dsv41_hif4_routed_w4a4": true}'
