"""Run from the repository root with Python 3.10+.
Install markdown-it-py==3.0.0 and Pygments==2.21.0, then run
python .github/scripts/build_handbook.py to refresh the offline HTML.
"""
import json
import posixpath
import re
from html import escape, unescape
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

from markdown_it import MarkdownIt
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import BashLexer, CppLexer, DiffLexer, JsonLexer, PythonLexer, TextLexer

OUT = Path("handbook")
REMOTE = "https://github.com/MrMC-Sqz/quantization-probing/blob/main/"
BOOK = [
    ("导读", "index", "阅读路线", "README.md"),
    ("导读", "workflow", "从插件到配对答卷", "docs/从专家到Indexer的动手流程.md"),
    ("基础与数值", "intro", "从 token 到专家", "docs/从零*"),
    ("基础与数值", "cpu", "在 CPU 上验算舍入", "docs/06-*"),
    ("基础与数值", "precision", "模型结构与量化位置", "docs/hif4/README.md"),
    ("基础与数值", "memory", "四卡容量与算子", "docs/hif4/four-card.md"),
    ("对照与评测", "baseline", "建立原生对照", "docs/01-*"),
    ("对照与评测", "aisbench", "追踪一次判分", "docs/02-*"),
    ("对照与评测", "paired", "截断与成对补测", "docs/03-*"),
    ("对照与评测", "agent", "Agent 评测", "docs/04-*"),
    ("实现与部署", "source", "路由专家源码", "docs/05-*"),
    ("实现与部署", "offline", "离线专家权重", "docs/离线*"),
    ("实现与部署", "lab", "四卡端到端实操", "docs/08-*"),
    ("实现与部署", "coding", "手写离线 HiF4", "docs/09-*"),
    ("实现与部署", "design", "独立设计实验", "docs/07-*"),
    ("工程扩展", "weights", "转换与加载", "implementation/offline_hif4/README.md"),
    ("工程扩展", "indexer", "Indexer 缓存", "implementation/joint_hif4/INDEXER.md"),
    ("工程扩展", "cache", "主机缓存练习", "docs/路由专家权重能否预量化.md"),
    ("工程扩展", "graph", "NPU 局部图", "implementation/graph_hif4/README.md"),
]
sources = []
for _, _, _, pattern in BOOK:
    source, = Path(".").glob(pattern)
    sources.append(source)
pages = {src.as_posix(): key + ".html" for src, (_, key, _, _) in zip(sources, BOOK)}
search = []
previews = {}
LEXERS = {".py": PythonLexer, ".sh": BashLexer, ".patch": DiffLexer,
          ".cpp": CppLexer, ".json": JsonLexer, ".txt": TextLexer}


def preview(path):
    # Keep offline file:// reading independent of fetch and GitHub availability.
    file = Path(path)
    if path.startswith("../") or file.suffix not in LEXERS or not file.is_file():
        return ""
    if path not in previews:
        code = file.read_text(encoding="utf8")
        lexer = LEXERS[file.suffix](stripnl=False, ensurenl=False)
        previews[path] = highlight(code, lexer, HtmlFormatter(nowrap=True)).splitlines()
    return f'data-source="{escape(path)}" aria-haspopup="dialog" '



def syntax(code, lang, _attrs):
    lexer = {"python": PythonLexer, "bash": BashLexer, "sh": BashLexer}.get(lang)
    if not lexer:
        return escape(code)
    return highlight(code, lexer(), HtmlFormatter(nowrap=True))


md = MarkdownIt("commonmark", {"highlight": syntax}).enable("table")


def link(match, src):
    attr, url = match.groups()
    parts = urlsplit(unescape(url))
    if url.startswith("https://github.com/") and attr == "href":
        return f'target="_blank" rel="noopener noreferrer" {match[0]}'
    if parts.scheme or not parts.path:
        return match[0]
    path = posixpath.normpath(posixpath.join(src.parent.as_posix(), unquote(parts.path)))
    tail = "#" + parts.fragment if parts.fragment else ""
    if path in pages:
        return f'href="{pages[path]}{tail}"'
    local = quote("../" + path) + tail
    hint = preview(path) if attr == "href" else ""
    if Path(path).suffix not in {".svg", ".html", ".png", ".json", ".jpg"}:
        remote = REMOTE.replace("/blob/", "/tree/") if Path(path).is_dir() else REMOTE
        return f'{hint}data-pages-href="{remote}{quote(path)}{tail}" href="{local}"'
    return f'{hint}{attr}="{local}"'


def render(src, key, name):
    text = src.read_text(encoding="utf8")
    if key == "index":
        text = re.sub(r"<!-- github-only -->.*?<!-- /github-only -->", "", text, flags=re.S)
    tokens = md.parse(text)
    headings = []
    section = ""
    for i, token in enumerate(tokens):
        if token.type == "heading_open":
            label = tokens[i+1].content
            if token.tag == "h1":
                title = label
            else:
                section = re.sub(r"[^\w -]", "", label.lower()).replace(" ", "-")
                token.attrSet("id", section)
                headings.append(f'<a href="#{section}">{escape(label)}</a>')
        if token.type == "inline":
            plain = "".join(c.content for c in token.children if c.type in ("text", "code_inline", "image"))
        elif token.type == "fence":
            plain = token.content
        else:
            continue
        if plain.strip():
            search.append([key + ".html#" + section, name, plain.strip()])
    body = md.renderer.render(tokens, md.options, {})
    body = re.sub(r'(href|src)="([^"]+)"', lambda m: link(m, src), body)
    body = body.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")
    body = re.sub(r'<p>(<img [^>]*>)</p>', r'<figure>\1</figure>', body)
    cover = ""
    if key == "index":
        lead, body = body.split("</p>", 1)
        lead = lead[lead.index("<p>"):]
        cover = f"""<section class="cover">
<div class="eyebrow">DeepSeek-V4.1-Flash-1017 · HiF4 伪量化教学</div>
<h1>{escape(title)}</h1>
{lead}</p>
<div class="actions"><a class="pill" href="workflow.html">跟着做一遍</a><a href="#chapters">浏览章节 ›</a></div>
<div class="routes">
<a href="cpu.html">
<svg aria-hidden="true" viewBox="0 0 48 40"><path d="M3 26h42M7 21v10m34-10v10M18 23v6m12-6v6"/><circle cx="24" cy="12" r="4"/><path d="M29 12h12l-5-5m5 5-5 5"/></svg>
<b>CPU 验算</b><span>先手算，再用 PyTorch 核对四种 W/A 组合</span></a>
<a href="precision.html">
<svg aria-hidden="true" viewBox="0 0 48 40"><rect x="5" y="6" width="38" height="28" rx="5"/><path d="M12 15l3 3 5-6m-8 13 3 3 5-6m6-7h10m-10 10h10"/></svg>
<b>模型结构</b><span>从解码层追到专家与 Indexer 的算子</span></a>
<a href="lab.html">
<svg aria-hidden="true" viewBox="0 0 48 40"><rect x="9" y="5" width="30" height="30" rx="5"/><path d="M17 1v4m7-4v4m7-4v4M17 35v4m7-4v4m7-4v4M5 13h4m-4 7h4m-4 7h4m30-14h4m-4 7h4m-4 7h4M16 12h16v16H16zM16 20h16m-8-8v16"/></svg>
<b>四卡实操</b><span>准备四张 Ascend 950DT，练习加载、回放与推理</span></a>
</div></section>"""
    return title, body, "".join(headings), cover


def navigation(current):
    links = []
    last = None
    for i, (group, key, name, _) in enumerate(BOOK):
        if group != last:
            links.append(f"<strong>{group}</strong>")
            last = group
        active = ' aria-current="page"' if i == current else ""
        links.append(f'<a href="{key}.html"{active}><small>{i:02}</small>{name}</a>')
    return "\n".join(links)


def neighbor(i, label):
    if not 0 <= i < len(BOOK):
        return "<span></span>"
    _, key, name, _ = BOOK[i]
    return f'<a href="{key}.html"><small>{label}</small>{name}</a>'


OUT.mkdir(exist_ok=True)
for i, (group, key, name, _) in enumerate(BOOK):
    src = sources[i]
    title, body, toc, cover = render(src, key, name)
    path = quote(src.as_posix())
    page_title = "量化穿刺教学手册 · DeepSeek-V4.1-Flash-1017 与 HiF4" if key == "index" else f"{title} · 量化穿刺手册"
    page = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(page_title)}</title>
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="reader.css">
<script defer src="search.js"></script>
<link rel="stylesheet" href="study.css">
<script defer src="reader.js"></script>
<script defer src="study.js"></script>
</head>
<body class="{key}">
<header class="site-bar"><div class="bar-inner">
<button id="menu" aria-label="章节目录" aria-expanded="false"><svg width="18" height="16" aria-hidden="true"><path stroke="currentColor" stroke-width="1.6" d="M1 5h16M1 11h16"/></svg></button>
<a class="brand" href="index.html">量化穿刺</a>
<a class="wide" href="intro.html">基础入门</a>
<a class="wide" href="aisbench.html">评测</a>
<a class="wide" href="lab.html">部署</a>
<a class="wide" href="source.html">源码</a>
<a class="push" href="../docs/visuals/figure-atlas.html">图集</a>
<button id="find"><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>搜索<kbd>/</kbd></button>
</div><progress max="1" value="0" aria-label="阅读进度"></progress></header>
{cover}
<div class="layout" id="chapters">
<nav aria-label="章节">{navigation(i)}</nav>
<main>
<div class="meta">{group}　/　{i:02}　{name}</div>
<details class="mobile-toc"><summary>本页目录</summary>{toc}</details>
<article>{body}</article>
<footer>{neighbor(i-1,'← 上一篇')}{neighbor(i+1,'下一篇 →')}</footer>
</main>
<aside><strong>本页目录</strong>{toc}
<hr><a data-pages-href="{REMOTE}{path}" href="../{path}">Markdown 原文 ↗</a>
<a href="#top">回到顶部 ↑</a></aside>
</div>
<dialog id="search"><form method="dialog"><input type="search" aria-label="搜索全书" placeholder="输入章节、术语或函数名" autofocus><button>关闭</button></form><div id="results"></div></dialog>
<dialog id="zoom"><form method="dialog"><span></span><button type="button" id="scale">放大</button><button>关闭</button></form><div><img alt=""></div></dialog>
<dialog id="source" aria-labelledby="filename">
<div class="source-head"><strong id="filename"></strong>
<a id="github" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
<button id="dismiss" aria-label="关闭源码预览">关闭</button></div>
<div id="filepath"></div>
<div class="source-tools"><span id="lines"></span>
<button id="wrap" aria-pressed="false">自动换行</button><button id="copy-source">复制代码</button></div>
<div id="listing" tabindex="0" aria-label="源代码"></div>
</dialog>
</body></html>
"""
    (OUT / (key + ".html")).write_text(page, encoding="utf8", newline="\n")
(OUT / "search.js").write_text("const passages = " + json.dumps(search, ensure_ascii=False, indent=1) + ";\n",
                               encoding="utf8", newline="\n")

(OUT / "sources.js").write_text("window.sourceFiles = " + json.dumps(previews, ensure_ascii=False,
                               sort_keys=True) + ";\n", encoding="utf8", newline="\n")
