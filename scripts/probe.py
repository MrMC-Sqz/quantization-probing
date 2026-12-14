"""Prepare the pinned plugin, start one experiment arm and check its first request."""
import argparse
import difflib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "implementation/offline_hif4"
JOINT = ROOT / "implementation/joint_hif4"
BASE = "c12397a088f7e63ed9defae66ac98faffee88b81"
INDEXER = "vllm_ascend/models/deepseek_v41/indexer_hif4.py"
# Columns: expert method, offline expert weights, HiF4 index cache.
ARMS = {
    "native": (False, False, False),
    "expert-online": (True, False, False),
    "expert-offline": (True, True, False),
    "indexer": (False, False, True),
    "joint": (True, True, True),
}


def prepare(plugin):
    git = ["git", "-C", str(plugin)]
    root = Path(subprocess.check_output([*git, "rev-parse", "--show-toplevel"], text=True).strip())
    if root.resolve() != plugin.resolve() or not (root / "vllm_ascend/ascend_config.py").is_file():
        raise ValueError("请传入完整 vLLM-Ascend checkout 的根目录")
    head = subprocess.check_output([*git, "rev-parse", "HEAD"], text=True).strip()
    if head != BASE:
        raise ValueError(f"需要插件提交 {BASE}，当前为 {head}")
    module = (JOINT / "indexer_hif4.py").read_text().splitlines(keepends=True)
    new_file = "".join(difflib.unified_diff([], module, "/dev/null", "b/" + INDEXER))
    patches = [(KIT / "vllm-ascend-complete.patch").read_bytes(),
               (JOINT / "integration.patch").read_bytes(), new_file.encode()]
    pending = []
    for patch in patches:
        already = subprocess.run([*git, "apply", "--reverse", "--check", "-"],
                                 input=patch, capture_output=True)
        if already.returncode:
            pending.append(patch)
    if pending:
        # One git apply checks all remaining hunks before writing any file.
        subprocess.run([*git, "apply", "-"], input=b"".join(pending), check=True)
    print(f"专家和 Indexer 已接入 {plugin.resolve()}")


def recipe(args):
    expert, offline, indexer = ARMS[args.arm]
    if not 0 < args.port <= 65535 or args.context <= 0:
        raise ValueError("无效端口或上下文长度")
    if offline != bool(args.packed):
        raise ValueError("expert-offline 和 joint 需要 --packed，其余配方请省略")
    plugin = args.plugin.resolve()
    model = args.model.resolve()
    env = dict(DSV41_MODEL=str(model), DSV41_HIF4_INDEXER=str(int(indexer)),
               DSV41_HIF4_LOCAL_GRAPH="0", VLLM_USE_V2_MODEL_RUNNER="1",
               ASCEND_RT_VISIBLE_DEVICES=os.environ.get("ASCEND_RT_VISIBLE_DEVICES", "0,1,2,3"),
               HCCL_OP_EXPANSION_MODE="CCU_SCHED", HCCL_BUFFSIZE="1600",
               HCCL_CONNECT_TIMEOUT="120", HCCL_EXEC_TIMEOUT="2040",
               VLLM_EXECUTE_MODEL_TIMEOUT_SECONDS="3000", OMP_PROC_BIND="false",
               OMP_NUM_THREADS="10", PYTORCH_NPU_ALLOC_CONF="expandable_segments:True")
    if offline:
        env["DSV41_HIF4_PACKED_DIR"] = str(args.packed.resolve())
    config = dict(enable_dsv41_hif4_fake_quant=False, enable_flashcomm1=False,
                  enable_fused_mc2=0, combine_quant_mode=4, enable_dsv41_hif4_routed_w4a4=expert)
    cmd = [sys.executable, "-m", "vllm.entrypoints.cli.main", "serve", str(model),
           "--host", "127.0.0.1", "--port", str(args.port), "--served-model-name", "dsv41",
           "--data-parallel-size", "4", "--tensor-parallel-size", "1", "--enable-expert-parallel",
           "--max-model-len", str(args.context), "--max-num-batched-tokens", "2048",
           "--max-num-seqs", "4", "--gpu-memory-utilization", "0.94", "--block-size", "128",
           "--quantization", "deepseek_v4_fp8", "--engram-config", '{"cpu_offload":true,"dp_shared_memory":true}',
           "--tokenizer-mode", "deepseek_v41", "--reasoning-parser", "deepseek_v41",
           "--trust-remote-code", "--no-swa-bounded-replay", "--enforce-eager", "--skip-mm-profiling",
           "--no-enable-prefix-caching", "--seed", "1024", "--additional-config", json.dumps(config)]
    return dict(arm=args.arm, plugin=str(plugin), port=args.port, env=env, command=cmd)


def serve(args):
    spec = recipe(args)
    if args.dry_run:
        print(json.dumps(spec, indent=2, ensure_ascii=False))
        return
    required = [args.plugin / INDEXER, args.model / "config.json", args.model / "model.safetensors.index.json"]
    if args.packed:
        required.append(args.packed / "index.json")
    for path in required:
        if not path.is_file():
            raise ValueError(f"找不到 {path}")
    env = os.environ.copy()
    env.pop("DSV41_HIF4_PACKED_DIR", None)
    env.update(spec["env"])
    plugin = Path(spec["plugin"])
    env["PYTHONPATH"] = os.pathsep.join(filter(None, [str(plugin), env.get("PYTHONPATH")]))
    # Import with the serving interpreter and working directory, before starting workers.
    check = """import sys, torch, torch_npu, vllm, vllm_ascend
from pathlib import Path
p = Path(vllm_ascend.__file__).resolve()
print('vllm-ascend', p, 'visible NPUs', torch.npu.device_count(), flush=True)
if p.parent != Path(sys.argv[1]) / 'vllm_ascend' or torch.npu.device_count() != 4:
    sys.exit('检查完整插件路径与四张可见 NPU')
"""
    subprocess.run([sys.executable, "-c", check, str(plugin)], cwd=plugin, env=env, check=True)
    run = args.run.resolve()
    run.mkdir(parents=True, exist_ok=False)
    # The normal client model name stays fixed; a second alias identifies this process.
    spec["service_id"] = "probe-" + uuid.uuid4().hex
    spec["command"].insert(spec["command"].index("--data-parallel-size"), spec["service_id"])
    (run / "recipe.json").write_text(json.dumps(spec, indent=2) + "\n")
    print(f"服务日志 {run / 'serve.log'}", flush=True)
    with (run / "serve.log").open("x") as log:
        os.dup2(log.fileno(), 1)
        os.dup2(log.fileno(), 2)
    os.chdir(plugin)
    os.execve(sys.executable, spec["command"], env)


def check_log(arm, log):
    expert, offline, indexer = ARMS[arm]
    for marker, expected in [
        ("reference projection w13", expert), ("reference projection w2", expert),
        ("Joint HiF4 indexer selection active", indexer),
        ("Loaded offline routed HiF4 weights for", offline),
    ]:
        if (marker in log) != expected:
            raise ValueError(f"{arm} 日志未符合预期：{marker}，应出现={expected}")
    if offline:
        entries = re.findall(r"Worker_DP(\d+)[^\n]*Loaded offline routed HiF4 weights for [^\n]*?layers\.(\d+)\.", log)
        actual = {(int(rank), int(layer)) for rank, layer in entries}
        expected = {(rank, layer) for rank in range(4) for layer in range(40)}
        if actual != expected:
            raise ValueError(f"离线加载记录与 4 × 40 不符，缺少 {sorted(expected - actual)}")


def live_recipe(run):
    spec = json.loads((run / "recipe.json").read_text())
    with urllib.request.urlopen(f"http://127.0.0.1:{spec['port']}/v1/models", timeout=10) as response:
        models = json.load(response)["data"]
    if spec["service_id"] not in {model["id"] for model in models}:
        raise ValueError("该端口上的服务与此运行目录不匹配")
    return spec


def smoke(run):
    spec = live_recipe(run)
    payload = dict(model="dsv41", messages=[dict(role="user", content="请用一个数字回答：一加一等于几？")],
                   temperature=0, max_tokens=128, stream=False)
    url = f"http://127.0.0.1:{spec['port']}/v1/chat/completions"
    req = urllib.request.Request(url, json.dumps(payload).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as response:
        data = json.load(response)
    (run / "smoke.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    choice = data["choices"][0]
    if data.get("model") != "dsv41" or data["usage"]["completion_tokens"] <= 0 or choice["finish_reason"] not in ("stop", "length"):
        raise ValueError("请检查 smoke.json 中的模型、生成长度和结束原因")
    check_log(spec["arm"], (run / "serve.log").read_text(errors="replace"))
    print(spec["arm"], "生成 token 数", data["usage"]["completion_tokens"], "结束原因", choice["finish_reason"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    prep = commands.add_parser("prepare", help="将仓内参考接入固定版本的完整插件")
    prep.add_argument("plugin", type=Path)
    server = commands.add_parser("serve", help="启动四卡服务，写入新运行目录")
    server.add_argument("arm", choices=ARMS)
    for name in ("plugin", "model", "run"):
        server.add_argument("--" + name, type=Path, required=True)
    server.add_argument("--packed", type=Path)
    server.add_argument("--port", type=int, default=8000)
    server.add_argument("--context", type=int, default=32768)
    server.add_argument("--dry-run", action="store_true")
    smoke_parser = commands.add_parser("smoke", help="发一条请求并检查本轮日志")
    smoke_parser.add_argument("run", type=Path)
    args = parser.parse_args()
    if args.command == "prepare":
        prepare(args.plugin)
    elif args.command == "serve":
        serve(args)
    else:
        smoke(args.run)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
