"""Run from the repository root with Python 3.10+.
Install markdown-it-py==4.3.0 and Pygments==2.21.0, then run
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
from pygments.lexers import BashLexer, PythonLexer

OUT = Path("handbook")
REMOTE = "https://github.com/MrMC-Sqz/quantization-probing/blob/main/"
BOOK = [
    ("导读", "index", "阅读路线", "README.md"),
    ("基础与数值", "intro", "从 token 到专家", "docs/从零*"),
    ("基础与数值", "cpu", "在 CPU 上验算舍入", "docs/06-*"),
    ("基础与数值", "precision", "精度格式与论文", "docs/hif4/README.md"),
    ("基础与数值", "memory", "四卡容量与精度", "docs/hif4/four-card.md"),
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
    ("工程扩展", "graph", "NPU 局部图", "implementation/graph_hif4/README.md"),
]
sources = []
for _, _, _, pattern in BOOK:
    source, = Path(".").glob(pattern)
    sources.append(source)
pages = {src.as_posix(): key + ".html" for src, (_, key, _, _) in zip(sources, BOOK)}
search = []


def syntax(code, lang, _attrs):
    lexer = {"python": PythonLexer, "bash": BashLexer, "sh": BashLexer}.get(lang)
    if not lexer:
        return escape(code)
    return highlight(code, lexer(), HtmlFormatter(nowrap=True))


md = MarkdownIt("commonmark", {"highlight": syntax}).enable("table")


def link(match, src):
    attr, url = match.groups()
    parts = urlsplit(unescape(url))
    if parts.scheme or not parts.path:
        return match[0]
    path = posixpath.normpath(posixpath.join(src.parent.as_posix(), unquote(parts.path)))
    tail = "#" + parts.fragment if parts.fragment else ""
    if path in pages:
        return f'href="{pages[path]}{tail}"'
    local = quote("../" + path) + tail
    if Path(path).suffix not in {".svg", ".html", ".png", ".json", ".jpg"}:
        remote = REMOTE.replace("/blob/", "/tree/") if Path(path).is_dir() else REMOTE
        return f'data-pages-href="{remote}{quote(path)}{tail}" href="{local}"'
    return f'{attr}="{local}"'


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
    if key == "index":
        routes = """<div class="routes">
<a href="intro.html"><b>入门</b>从一个 token 跟到一次点积<span>→</span></a>
<a href="baseline.html"><b>评测</b>建立对照，复核每道题的得分<span>→</span></a>
<a href="lab.html"><b>实操</b>在四张卡上部署离线 HiF4<span>→</span></a>
</div>"""
        body = body.replace("</p>", "</p>" + routes, 1)
    return title, body, "".join(headings)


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
    title, body, toc = render(src, key, name)
    path = quote(src.as_posix())
    page = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · 量化穿刺手册</title>
<link rel="stylesheet" href="reader.css">
<script defer src="search.js"></script>
<script defer src="reader.js"></script>
</head>
<body>
<header><div>
<button id="menu" aria-label="章节目录" aria-expanded="false">☰</button>
<a class="brand" href="index.html"><i></i>量化穿刺</a>
<span class="edition">DeepSeek-V4.1 &nbsp; / &nbsp; HiF4</span>
<button id="find">搜索全书 <kbd>/</kbd></button>
<a href="../docs/visuals/figure-atlas.html">图集 ↗</a>
</div><progress max="1" value="0" aria-label="阅读进度"></progress></header>
<div class="layout">
<nav aria-label="章节">{navigation(i)}</nav>
<main>
<div class="meta">{group}　 /　 {i:02}　 {name}</div>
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
</body></html>
"""
    (OUT / (key + ".html")).write_text(page, encoding="utf8", newline="\n")
(OUT / "search.js").write_text("const passages = " + json.dumps(search, ensure_ascii=False, indent=1) + ";\n",
                               encoding="utf8", newline="\n")
