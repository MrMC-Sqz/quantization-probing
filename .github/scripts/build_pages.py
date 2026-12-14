"""Build the HTML directory and retain the published decoder-tree deep links."""
import re
import shutil
import subprocess
import sys
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote

TREE = Path("implementation/vllm-ascend-c12397a08-hif4-split.html")
WEB_ASSETS = set("""
.css .js .mjs .wasm .json .csv .xml .webmanifest .svg .png .jpg .jpeg .gif
.webp .avif .ico .woff .woff2 .ttf .otf .webm .mp4 .mp3 .ogg .pdf
""".split())


class PageTitle(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inside = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == "title" and not self.parts:
            self.inside = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.inside = False

    def handle_data(self, data):
        if self.inside:
            self.parts.append(data)


def build(destination):
    destination.mkdir(parents=True, exist_ok=True)
    entries = []
    tracked = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
    for name in filter(None, tracked):
        source = Path(name)
        ext = source.suffix.lower()
        if source.is_symlink() or not source.is_file():
            continue
        if ext not in WEB_ASSETS and ext not in {".html", ".htm"}:
            continue
        target = destination / source
        target.parent.mkdir(parents=True, exist_ok=True)
        if ext in WEB_ASSETS:
            shutil.copyfile(source, target)
            continue
        # Keep local checkout links in the source HTML, use their web equivalents on Pages.
        text = source.read_text(encoding="utf-8")
        text = re.sub(r' data-pages-href="([^"]*)" href="[^"]*"', r' href="\1"', text)
        title = PageTitle()
        title.feed(text)
        label = "".join(title.parts).strip() or source.stem
        if source == TREE:
            label = "GPQA 原生基线与 HiF4 左右调用树"
            text = text.replace("</header>", '<a href="../pages.html">全部网页</a></header>', 1)
        # Root aliases belong to the directory and to previously shared tree links.
        if name in {"pages.html", "index.html"}:
            target = destination / (name + ".html")
            while target.relative_to(destination).as_posix() in tracked:
                target = target.with_suffix(target.suffix + ".html")
        target.write_text(text, encoding="utf-8")
        # The handbook has its own chapter navigation.
        if source.parent == Path("handbook") and source.name != "index.html":
            continue
        path = quote(target.relative_to(destination).as_posix())
        entries.append((source != TREE, path + ("#decoder-trees" if source == TREE else ""), label))

    items = "\n".join(f'<li><a href="{escape(url)}">{escape(label)}</a></li>'
                      for _, url, label in sorted(entries))
    directory = """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>量化穿刺 · 网页目录</title>
<link rel="stylesheet" href="handbook/base.css">
<link rel="stylesheet" href="handbook/lessons.css">
<body class="lesson-page directory">
<div class="site-bar"><div class="bar-inner"><a href="handbook/index.html" class="brand">量化穿刺</a>
<a class="push" href="docs/visuals/figure-atlas.html">图集</a></div></div>
<main><h1>网页目录</h1><a class="pill" href="handbook/index.html">打开阅读手册</a><ul>""" + items + "</ul></main></body></html>"
    (destination / "pages.html").write_text(directory, encoding="utf-8")
    home = "handbook/index.html" if (destination / "handbook/index.html").is_file() else "pages.html"
    tree = TREE.as_posix() if (destination / TREE).is_file() else home
    # Meta refresh also provides a usable default for clients without JavaScript.
    (destination / "index.html").write_text(
        f'<!doctype html><meta charset="utf-8"><title>量化穿刺</title>'
        f'<script>location.replace((location.hash ? "{tree}" : "{home}") + location.search + location.hash)</script>'
        f'<meta http-equiv="refresh" content="0;url={home}">'
        f'<a href="{home}">查看网页</a>', encoding="utf-8")


if __name__ == "__main__":
    build(Path(sys.argv[1]))
