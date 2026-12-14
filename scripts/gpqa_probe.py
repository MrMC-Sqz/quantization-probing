"""Run and compare GPQA Diamond arms with the same audited sampling protocol."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

from probe import JOINT, check_log, live_recipe

DATASET = "gpqa_gen_0_shot_cot_chat_prompt"


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def prompt_digest(prompt):
    # AISBench stores either text or its role/prompt representation in details.
    if isinstance(prompt, str):
        messages = [{"role": "user", "content": prompt}]
    else:
        roles = {"HUMAN": "user", "BOT": "assistant", "SYSTEM": "system"}
        messages = []
        for turn in prompt:
            if isinstance(turn, list) and len(turn) == 1:
                turn = turn[0]
            msg = dict(turn)
            role = msg["role"]
            msg["role"] = roles.get(role, role)
            if "prompt" in msg:
                msg["content"] = msg.pop("prompt")
            messages.append(msg)
    return hashlib.sha256(json.dumps(messages, sort_keys=True).encode()).hexdigest()


def run(args):
    spec = live_recipe(args.run)
    smoke = json.loads((args.run / "smoke.json").read_text())
    if smoke["usage"]["completion_tokens"] <= 0 or smoke["choices"][0]["finish_reason"] not in ("length", "stop"):
        raise ValueError("请先用 probe.py smoke 验证当前服务")
    check_log(spec["arm"], (args.run / "serve.log").read_text(errors="replace"))
    src = Path(os.environ["AISBENCH_SRC"]).resolve()
    bench = shutil.which(os.environ.get("AISBENCH_BIN", "ais_bench"))
    if not bench or not src.is_dir():
        raise ValueError("请设置 AISBENCH_SRC 和 AISBENCH_BIN")
    bench = str(Path(bench).resolve())
    context = int(spec["command"][spec["command"].index("--max-model-len") + 1])
    if args.cap >= context:
        raise ValueError("输出预算还需为输入提示预留上下文，32K 补测请用 --context 65536 启动服务")
    if args.cap <= 0 or not 1 <= args.questions <= 198:
        raise ValueError("需要正输出预算及 1 至 198 道题")
    out = args.output.resolve()
    dataset = DATASET
    subset = None
    if args.retry_from:
        plan = json.loads(args.retry_from.read_text())
        if (spec["arm"] not in plan["arms"] or plan["seed"] != args.seed or args.cap <= plan["cap"]
                or plan["total"] != 198 or args.questions != 198):
            raise ValueError("补测需沿用完整首轮的组别、种子及清单，并提高输出预算")
        subset = plan["retry_ids"]
        if not subset or any(type(i) is not int or not 0 <= i < 198 for i in subset):
            raise ValueError("补测清单为空或题号越界")
    out.mkdir(parents=True, exist_ok=False)
    cmd = [bench, "--models", "vllm_api_general_chat", "--host-ip", "127.0.0.1",
           "--model-name", "dsv41", "--max-out-len", str(args.cap), "--max-num-workers", "1",
           "--batch-size", "4", "--num-warmups", "0", "--dump-eval-details", "--work-dir", str(out / "work"),
           "--generation-kwargs", json.dumps(dict(temperature=1.0, top_p=1.0, seed=args.seed))]
    if subset is not None:
        # Select after GPQA has assigned option order and gold answers using the full CSV.
        config = out / "configs/datasets"
        config.mkdir(parents=True)
        dataset = "gpqa_probe_retry"
        # AISBench evaluates a string test_range against its ordered index_list.
        # Build it only from validated integer row numbers, in original order.
        ranges = " + index_list".join(f"[{i}:{i+1}]" for i in subset)
        original = src / "ais_bench/benchmark/configs/datasets/gpqa" / (DATASET + ".py")
        (config / (dataset + ".py")).write_text(
            original.read_text() + f"\ngpqa_datasets[0]['reader_cfg']['test_range'] = {ranges!r}\n")
        cmd.extend(["--config-dir", str(config.parent)])
    elif args.questions != 198:
        cmd.extend(["--num-prompts", str(args.questions)])
    cmd.extend(["--datasets", dataset])
    ready = out / "proxy.port"
    audit = [sys.executable, str(JOINT / "sampled_audit.py"), str(out / "http.jsonl"),
             "0", str(spec["port"]), str(args.seed), str(args.cap), str(ready)]
    with (out / "proxy.log").open("w") as log:
        proc = subprocess.Popen(audit, stdout=log, stderr=subprocess.STDOUT)
        try:
            for _ in range(200):
                if proc.poll() is not None:
                    raise ValueError(f"请求代理退出，见 {log.name}")
                if ready.is_file() and ready.read_text().strip():
                    break
                time.sleep(0.05)
            else:
                raise ValueError("请求代理未就绪")
            cmd.extend(["--host-port", ready.read_text().strip()])
            write_json(out / "evaluation.json", dict(arm=spec["arm"], recipe=spec, seed=args.seed,
                       cap=args.cap, count=len(subset) if subset else args.questions, command=cmd))
            with (out / "aisbench.log").open("w") as report:
                subprocess.run(cmd, cwd=src, stdout=report, stderr=subprocess.STDOUT, check=True)
        finally:
            if proc.poll() is None:
                proc.terminate()
            proc.wait()
    meta, rows = load(out)
    print(meta["arm"], "有效答卷", len(rows), "截断", sum(row["reason"] == "length" for row in rows.values()))


def load(directory):
    meta = json.loads((directory / "evaluation.json").read_text())
    files = list((directory / "work").glob("*/results/*/GPQA_diamond.json"))
    if len(files) != 1:
        raise ValueError(f"{directory} 需要一份带 details 的 GPQA_diamond.json")
    details = json.loads(files[0].read_text())["details"]
    reasons = {}
    for line in (directory / "http.jsonl").read_text().splitlines():
        req = json.loads(line)
        if req["status"] != 200:
            continue
        key = req["prompt_sha256"]
        protocol = (req["seed"], req["max_tokens"], req["temperature"], req["top_p"])
        if protocol != (meta["seed"], meta["cap"], 1, 1) or key in reasons:
            raise ValueError("成功请求重复或采样协议不符")
        if req["finish_reason"] not in ("stop", "length") or not (req.get("usage") or {}).get("completion_tokens"):
            raise ValueError(f"缺少有效生成记录 {key}")
        reasons[key] = req["finish_reason"]
    rows = {}
    for idx, item in details.items():
        if idx == "type":
            continue
        key = prompt_digest(item["prompt"])
        correct = item["correct"]
        if isinstance(correct, list) and len(correct) == 1:
            correct = correct[0]
        if key in rows or key not in reasons or type(correct) is not bool:
            raise ValueError(f"题目 {idx} 无法与唯一成功请求及评分配对")
        rows[key] = dict(id=int(idx), gold=item["references"], correct=correct, reason=reasons[key])
    if rows.keys() != reasons.keys() or len(rows) != meta["count"]:
        raise ValueError(f"{directory} 缺题或存在额外请求")
    return meta, rows


def compare(args):
    left, a = load(args.first)
    right, b = load(args.second)
    def check_pair():
        if a.keys() != b.keys() or any(row["gold"] != b[key]["gold"] for key, row in a.items()):
            raise ValueError("两组提示或标准答案不一致")
    check_pair()
    if (left["seed"], left["cap"]) != (right["seed"], right["cap"]):
        raise ValueError("两组种子或输出预算不一致")
    # Require the same model and serving parameters except the requested intervention,
    # port and process-specific alias.
    def controls(meta):
        recipe = meta["recipe"]
        cmd = recipe["command"].copy()
        cmd.remove(recipe["service_id"])
        cmd[cmd.index("--port") + 1] = ""
        i = cmd.index("--additional-config") + 1
        config = json.loads(cmd[i])
        config.pop("enable_dsv41_hif4_routed_w4a4")
        cmd[i] = json.dumps(config, sort_keys=True)
        return (recipe["plugin"], cmd, recipe["env"]["ASCEND_RT_VISIBLE_DEVICES"])
    if controls(left) != controls(right):
        raise ValueError("两组模型、插件路径、可见设备或服务参数不一致")
    wanted = {k for k in a if "length" in (a[k]["reason"], b[k]["reason"])}
    def scores():
        first = sum(r["correct"] for r in a.values())
        second = sum(r["correct"] for r in b.values())
        return dict(first_correct=first, second_correct=second, delta_pp=100*(second-first)/len(a),
                    newly_correct=sorted(a[k]["id"] for k in a if b[k]["correct"] and not a[k]["correct"]),
                    newly_wrong=sorted(a[k]["id"] for k in a if a[k]["correct"] and not b[k]["correct"]),
                    truncated_first=sorted(r["id"] for r in a.values() if r["reason"] == "length"),
                    truncated_second=sorted(a[k]["id"] for k in b if b[k]["reason"] == "length"))
    result = dict(arms=[left["arm"], right["arm"]], seed=left["seed"], cap=left["cap"],
                  total=len(a), fixed=scores(), retry_ids=sorted(a[k]["id"] for k in wanted))
    if args.retries:
        retry_caps = []
        for initial, rows, path in zip((left, right), (a, b), args.retries):
            meta, retry = load(path)
            if (meta["arm"], meta["seed"]) != (initial["arm"], initial["seed"]) or meta["cap"] <= initial["cap"]:
                raise ValueError("补测组别、种子或预算不符")
            if controls(meta) != controls(initial):
                raise ValueError("补测需要沿用首轮服务配置，包括足够容纳补测预算的上下文")
            if retry.keys() != wanted or any(r["gold"] != rows[k]["gold"] for k, r in retry.items()):
                raise ValueError("补测范围或答案与两组截断题并集不符")
            retry_caps.append(meta["cap"])
            for key, row in retry.items():
                rows[key] = dict(row, id=rows[key]["id"])
        if retry_caps[0] != retry_caps[1]:
            raise ValueError("两组补测预算不一致")
        result.update(retry_cap=retry_caps[0], merged=scores())
    print(json.dumps(result, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    runner = commands.add_parser("run")
    runner.add_argument("run", type=Path, help="服务运行目录")
    runner.add_argument("output", type=Path, help="本轮新答卷目录")
    runner.add_argument("--seed", type=int, default=1024)
    runner.add_argument("--cap", type=int, default=16384)
    runner.add_argument("--questions", type=int, default=198)
    runner.add_argument("--retry-from", type=Path, help="compare 首轮输出的 JSON")
    pair = commands.add_parser("compare")
    pair.add_argument("first", type=Path)
    pair.add_argument("second", type=Path)
    pair.add_argument("--retries", nargs=2, type=Path, metavar=("FIRST", "SECOND"))
    args = parser.parse_args()
    if args.command == "run":
        run(args)
    else:
        compare(args)


if __name__ == "__main__":
    try:
        main()
    except (KeyError, ValueError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
