"""Render experiment records for standalone pages and in-reader reports."""
import json
from html import escape
from pathlib import Path


def metric(value, label):
    return f'<div><b>{value}</b><small>{label}</small></div>'


def status(ok):
    return '<em>✓ 一致</em>' if ok else '<em class="warn">不一致</em>'


def replay(data):
    rows = sorted(data["npu_replay"], key=lambda row: row["rank"])
    checked = data["weight_elements_checked"]
    exact = sum(r["weight_elements_exact"] for r in rows)
    passed = sum(r["both_projection_outputs_exact"] is True for r in rows)
    ok = {row["rank"] for row in rows} == set(range(4)) and len(rows) == 4 and checked > 0 and passed == len(rows) and exact == checked
    summary = f"{len(rows)} 个进程中，{passed} 个进程的两次投影输出均与在线参考一致。"
    metrics = metric(f"{checked:,}", "核对的权重元素") + metric(f"{checked - exact:,}", "不一致的元素")
    table = '<div class="rank-grid"><div class="rank-head"><span>进程</span><span>抽样层</span><span>一致元素数</span><span>两次投影</span></div>'
    for row in rows:
        layers = " · ".join(str(int(n)) for n in row["layers"])
        table += (f'<div><b>Rank {row["rank"]:d}</b><span>{layers}</span>'
                  f'<span>{row["weight_elements_exact"]:,}</span>'
                  f'{status(row["both_projection_outputs_exact"] is True)}</div>')
    counts = sorted({r["experts_per_layer"] for r in rows})
    note = f'每层抽取 {counts[0]:d} 个专家，' if len(counts) == 1 else ''
    return summary, metrics, table + "</div>", note + "使用真实权重和合成输入回放 w13 与 w2。结果仅覆盖抽样计算。", ok


def readback(d):
    ok = d["all_readback_sha256_ok"] is True
    summary = "所有分片的 SHA-256 回读校验通过。" if ok else "部分分片未通过 SHA-256 校验。"
    metrics = metric(f'{d["shards"]:,}', "权重分片") + metric(f'{d["experts"]:,}', "路由专家")
    content = f'<p>文件合计 {d["shard_bytes"]:,} 字节</p><small>索引 SHA-256</small><code>{escape(d["index_sha256"])}</code>'
    return summary, metrics, content, "回读校验检查文件完整性。投影数值需要另做回放验证。", ok


def startup(d):
    ranks = sorted(d["ranks_layers_loaded"].items(), key=lambda pair: int(pair[0]))
    summary = f'{len(ranks)} 个进程记录了权重加载情况，测试请求生成 {d["smoke_tokens"]:d} 个 token。'
    metrics = metric(d["pid"], "服务 PID") + metric(d["smoke_tokens"], "生成 token 数")
    content = "".join(f'<div class="rank-load">Rank {int(rank)}<b>加载 {count:d} 层</b></div>' for rank, count in ranks)
    return summary, metrics, content, "启动记录反映模型加载与请求生成情况，答题正确率需单独评测。", None


def timing(d):
    ok = d["bitwise_equal"] is True
    summary = "局部图与 eager 的输出逐位一致。" if ok else "局部图与 eager 的输出存在差异。"
    metrics = metric(d["comparisons"], "输出对比次数") + metric(d["graphs"], "捕获的局部图")
    content = ""
    ceiling = max(d[k][m] for k in ("w13", "w2") for m in ("eager_p50_ms", "graph_p50_ms"))
    for key in ("w13", "w2"):
        eager, graph = d[key]["eager_p50_ms"], d[key]["graph_p50_ms"]
        content += f'<div class="rank-load">{key}<b>{eager / graph:.2f}×</b></div>'
        for name, t in [("eager", eager), ("局部图", graph)]:
            content += f'<div class="duration">{name}<meter max="{ceiling}" value="{t}"></meter>{t:.3f} ms</div>'
    return summary, metrics, content, "分组投影的同步耗时中位数，单位为毫秒。整机吞吐需单独测量。", ok


def build_reports(out):
    reports = {}
    folder = out / "reports"
    folder.mkdir(exist_ok=True)
    for name, title, render in [
        ("verification", "四卡投影回放", replay),
        ("readback", "权重分片回读", readback),
        ("offline-verified", "服务启动核验", startup),
        ("grouped-times", "局部图性能对比", timing),
    ]:
        group = "graph_hif4" if render is timing else "offline_hif4"
        path = f"implementation/{group}/{name}.json"
        raw = Path(path).read_text(encoding="utf8")
        summary, metrics, content, note, ok = render(json.loads(raw))
        state = {True: "通过", False: "需核查", None: "运行记录"}[ok]
        body = f"""<section class="record">
<div class="record-title"><h1>{title}</h1><em class="state-{ok}">{state}</em></div>
<p>{summary}</p><div class="metrics">{metrics}</div>
<div class="breakdown">{content}</div><p class="footnote">{note}</p>
</section>"""
        reports[path] = (name, title, body)
        page = f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · 量化穿刺</title>
<link rel="stylesheet" href="../base.css"><link rel="stylesheet" href="../reports.css"></head>
<body class="standalone"><div class="site-bar"><div class="bar-inner">
<a class="brand" href="../index.html">量化穿刺</a>
<a class="push" href="../{'graph' if render is timing else 'weights'}.html">阅读相关章节 ›</a></div></div>
<main>{body}<details><summary>原始 JSON</summary>
<a href="../../{path}" download>下载 {name}.json</a><pre>{escape(raw)}</pre></details></main>
</body></html>"""
        (folder / f"{name}.html").write_text(page + "\n", encoding="utf8", newline="\n")
    return reports
