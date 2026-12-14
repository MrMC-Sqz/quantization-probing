import contextlib
import io
import json
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import gpqa_probe
import probe


def service(arm):
    args = SimpleNamespace(arm=arm, plugin=Path("/plugin"), model=Path("/model"),
                           packed=Path("/packed") if probe.ARMS[arm][1] else None,
                           port=8000, context=65536)
    spec = probe.recipe(args)
    spec["service_id"] = "test-" + arm
    spec["command"].insert(spec["command"].index("--data-parallel-size"), spec["service_id"])
    return spec


def answers(path, arm, cap, rows):
    results = path / "work/stamp/results/dsv41"
    results.mkdir(parents=True)
    gpqa_probe.write_json(path / "evaluation.json", dict(arm=arm, seed=1024, cap=cap,
                          count=len(rows), recipe=service(arm)))
    details = {"type": "GEN"}
    with (path / "http.jsonl").open("w") as audit:
        for idx, (text, correct, reason) in enumerate(rows):
            prompt = [{"role": "HUMAN", "prompt": text}]
            details[str(idx)] = dict(prompt=prompt, references="B", correct=[correct])
            key = gpqa_probe.prompt_digest([{"role": "user", "content": text}])
            audit.write(json.dumps(dict(prompt_sha256=key, seed=1024, max_tokens=cap,
                        temperature=1, top_p=1, status=200, finish_reason=reason,
                        usage={"completion_tokens": 5})) + "\n")
    gpqa_probe.write_json(results / "GPQA_diamond.json", {"details": details})


class ProbeTests(unittest.TestCase):
    def test_recipes(self):
        for arm, (expert, offline, indexer) in probe.ARMS.items():
            spec = service(arm)
            config = json.loads(spec["command"][-1])
            self.assertEqual(config["enable_dsv41_hif4_routed_w4a4"], expert)
            self.assertEqual("DSV41_HIF4_PACKED_DIR" in spec["env"], offline)
            self.assertEqual(spec["env"]["DSV41_HIF4_INDEXER"], str(int(indexer)))
            self.assertFalse(config["enable_dsv41_hif4_fake_quant"])

    def test_evidence_from_all_ranks(self):
        markers = "reference projection w13\nreference projection w2\nJoint HiF4 indexer selection active\n"
        lines = [f"Worker_DP{r} Loaded offline routed HiF4 weights for model.layers.{l}.experts"
                 for r in range(4) for l in range(40)]
        probe.check_log("joint", markers + "\n".join(lines))
        with self.assertRaises(ValueError):
            probe.check_log("joint", markers + "\n".join(lines[1:]))
        with self.assertRaises(ValueError):
            probe.check_log("native", markers)

    def test_merge_reordered_questions_and_paired_length_retries(self):
        with tempfile.TemporaryDirectory() as tmp:
            first, second, ra, rb = (Path(tmp) / name for name in ("a", "b", "ra", "rb"))
            answers(first, "native", 16, [("q0", True, "stop"), ("q1", False, "length"), ("q2", True, "stop")])
            answers(second, "joint", 16, [("q2", False, "length"), ("q1", True, "stop"), ("q0", True, "stop")])
            answers(ra, "native", 32, [("q1", True, "stop"), ("q2", True, "stop")])
            answers(rb, "joint", 32, [("q2", False, "length"), ("q1", True, "stop")])
            args = SimpleNamespace(first=first, second=second, retries=[ra, rb])
            with contextlib.redirect_stdout(io.StringIO()) as output:
                gpqa_probe.compare(args)
            result = json.loads(output.getvalue())
            self.assertEqual(result["retry_ids"], [1, 2])
            self.assertEqual(result["fixed"]["newly_correct"], [1])
            self.assertEqual(result["merged"]["newly_wrong"], [2])
            self.assertEqual(result["merged"]["truncated_second"], [2])
            (rb / "http.jsonl").write_text("")
            with self.assertRaises(ValueError):
                gpqa_probe.compare(args)


if __name__ == "__main__":
    unittest.main()
