#!/usr/bin/env bash
set -euo pipefail
code=$(cd -- "$(dirname -- "$0")" && pwd)
root=${DSV41_EXPERIMENT_ROOT:-/home/mrmc/dsv41-hif4}
export PYTHONPATH="$code${PYTHONPATH:+:$PYTHONPATH}"
export DSV41_HIF4_PACKED_DIR="${DSV41_HIF4_PACKED_DIR:-/data/storage/s30082487/dsv41-hif4/DeepSeek-V4.1-Flash-1017-routed-hif4-v1}"
test -r "$DSV41_HIF4_PACKED_DIR/index.json"
exec bash "$root/serve_routed_hif4.sh"
