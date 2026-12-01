#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 ]]; then
    echo "Usage: $0 {gpqa|aime|math500} NEW_OUTPUT_DIR [NUM_PROMPTS]" >&2
    exit 2
fi
case "$1" in
    gpqa) dataset=gpqa_gen_0_shot_cot_chat_prompt ;;
    aime) dataset=aime2026_gen_0_shot_chat_prompt ;;
    math500) dataset=math500_gen_0_shot_cot_chat_prompt ;;
    *) echo "Unknown dataset: $1" >&2; exit 2 ;;
esac
: "${AISBENCH_SRC:?Set AISBENCH_SRC to the AISBench source directory}"
bench=$(command -v "${AISBENCH_BIN:-ais_bench}")
sample_args=()
if [[ $# == 3 ]]; then
    [[ $3 =~ ^[1-9][0-9]*$ ]] || { echo "NUM_PROMPTS must be positive" >&2; exit 2; }
    sample_args=(--num-prompts "$3")
fi
mkdir -p -- "$(dirname -- "$2")"
mkdir -- "$2"
output=$(cd -- "$2" && pwd)
cd -- "$AISBENCH_SRC"
args=(--models vllm_api_general_chat --datasets "$dataset"
      --host-ip "${MODEL_HOST:-127.0.0.1}" --host-port "${MODEL_PORT:-8000}" --model-name "${MODEL_NAME:-dsv41}"
      --max-out-len "${MAX_OUT_LEN:-16384}" --batch-size "${BATCH_SIZE:-4}" --max-num-workers 1
      --num-warmups 0 --generation-kwargs '{"temperature":0,"top_p":1}'
      --dump-eval-details --work-dir "$output")
if [[ $# == 3 ]]; then args+=("${sample_args[@]}"); fi
printf '%q ' "$bench" "${args[@]}" > "$output/command.txt"
printf '\n' >> "$output/command.txt"
"$bench" "${args[@]}" 2>&1 | tee "$output/aisbench.log"
