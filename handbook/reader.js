const $ = selector => document.querySelector(selector);
const nav = $("nav");
const menu = $("#menu");
const mobile = matchMedia("(max-width: 833px)");

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const chapter = nav.querySelector("[aria-current]");
const chapterLinks = [...nav.querySelectorAll("a")];
const chapterIndex = chapterLinks.indexOf(chapter);
const navKey = "handbook:chapter:" + new URL(".", location.href).pathname;

// Carry the sidebar position across static pages, including offline file:// links.
function rememberChapter() {
  if (mobile.matches || !nav.clientHeight) return;
  try {
    sessionStorage.setItem(navKey, JSON.stringify({index:chapterIndex, top:nav.scrollTop}));
  } catch { /* Storage can be unavailable for local files. */ }
}

function revealChapter() {
  const margin = 12;
  const start = chapter.offsetTop - margin;
  const end = chapter.offsetTop + chapter.offsetHeight + margin;
  if (start < nav.scrollTop) nav.scrollTop = start;
  else if (end > nav.scrollTop + nav.clientHeight) nav.scrollTop = end - nav.clientHeight;
}

function restoreChapter() {
  if (mobile.matches) return;
  let previous;
  try { previous = JSON.parse(sessionStorage.getItem(navKey)); } catch {}
  const from = chapterLinks[previous?.index];
  if (from) nav.scrollTop = previous.top;
  revealChapter();
  if (!from || from === chapter || reducedMotion.matches) return;
  const distance = from.offsetTop - previous.top - (chapter.offsetTop - nav.scrollTop);
  chapter.style.setProperty("--from-y", Math.max(-320, Math.min(320, distance)) + "px");
  chapter.classList.add("arriving");
  chapter.addEventListener("animationend", () => chapter.classList.remove("arriving"), {once:true});
}

addEventListener("pagehide", rememberChapter);
addEventListener("pageshow", e => { if (e.persisted) restoreChapter(); });
restoreChapter();

// One shared hover surface follows the pointer without moving the labels.
const hoverBand = document.createElement("div");
hoverBand.className = "chapter-hover";
hoverBand.setAttribute("aria-hidden", "true");
nav.append(hoverBand);
for (const link of chapterLinks) {
  link.addEventListener("pointerenter", e => {
    if (mobile.matches || reducedMotion.matches || e.pointerType === "touch") return;
    hoverBand.style.height = link.offsetHeight + "px";
    hoverBand.style.transform = "translateY(" + link.offsetTop + "px)";
    hoverBand.classList.toggle("tracking", link !== chapter);
  });
}
nav.addEventListener("pointerleave", () => hoverBand.classList.remove("tracking"));
nav.addEventListener("pointerover", e => {
  if (!e.target.closest("a")) hoverBand.classList.remove("tracking");
});

function showMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  if (open) revealChapter();
}
showMenu(false);
mobile.onchange = () => { showMenu(false); if (!mobile.matches) revealChapter(); };
const chapters = $(".cover a[href='#chapters']");
if (chapters) chapters.onclick = e => {
  if (mobile.matches) {
    e.preventDefault();
    e.stopPropagation();
    showMenu(true);
    chapter.focus({preventScroll:true});
  }
};
menu.onclick = () => showMenu(!nav.classList.contains("open"));
document.addEventListener("click", e => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) showMenu(false);
});

const sections = [...document.querySelectorAll("article h2, article h3")];
const toc = [...document.querySelectorAll("aside a[href^='#']:not([href='#top'])")];
let activeSection = -1;
function update() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("progress").value = max > 0 ? scrollY / max : 1;
  const current = sections.filter(h => h.getBoundingClientRect().top <= 112).length - 1;
  if (current !== activeSection) {
    const before = toc[activeSection];
    const next = toc[current];
    before?.classList.remove("current");
    if (next) {
      next.style.setProperty("--from-y", (before ? before.offsetTop - next.offsetTop : 0) + "px");
      next.classList.add("current");
    }
    activeSection = current;
  }
}
addEventListener("scroll", update, {passive:true});
addEventListener("resize", update);
addEventListener("load", update);

async function copyCode(copy, code, text) {
  try {
    await navigator.clipboard.writeText(text);
    copy.textContent = "已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = "已选中，请手动复制";
  }
  setTimeout(() => copy.textContent = "复制", 2200);
}

for (const pre of document.querySelectorAll("pre")) {
  const code = pre.querySelector("code");
  const bar = document.createElement("div");
  bar.className = "copybar";
  bar.textContent = code.className.replace("language-", "") || "text";
  const copy = document.createElement("button");
  copy.textContent = "复制";
  copy.onclick = () => copyCode(copy, code, code.textContent);
  bar.append(copy);
  pre.before(bar);
}

const zoom = $("#zoom");
const scale = $("#scale");
scale.onclick = () => {
  scale.textContent = $("#zoom div").classList.toggle("large") ? "适应窗口" : "放大";
};
for (const img of document.querySelectorAll("article img")) {
  img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.onclick = () => {
    $("#zoom img").src = img.src;
    $("#zoom img").alt = $("#zoom span").textContent = img.alt;
    $("#zoom div").classList.remove("large");
    scale.textContent = "放大";
    zoom.showModal();
    $("#zoom div").scrollTo(0, 0);
  };
  img.onkeydown = e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); img.click(); }
  };
}

const search = $("#search");
const input = $("#search input");
const results = $("#results");
function find() {
  results.replaceChildren();
  const term = input.value.trim().toLowerCase();
  const seen = new Set();
  for (const [url, title, text] of passages) {
    const pos = text.toLowerCase().indexOf(term);
    if (seen.has(url) || (pos < 0 && !title.toLowerCase().includes(term))) continue;
    if (!term && !url.endsWith("#")) continue;
    seen.add(url);
    const a = document.createElement("a");
    a.href = url;
    const b = document.createElement("b");
    b.textContent = title;
    const start = Math.max(0, pos - 28);
    a.append(b, (start ? "…" : "") + text.slice(start, start + 88) + (text.length > start + 88 ? "…" : ""));
    a.onclick = () => search.close();
    results.append(a);
  }
  if (!seen.size) results.textContent = "没有找到匹配内容，试试更短的关键词。";
  results.scrollTop = 0;
}
input.oninput = find;
input.onkeydown = e => {
  if (e.key === "Enter" && !e.isComposing) {
    e.preventDefault();
    results.querySelector("a")?.click();
  }
};
$("#find").onclick = () => {
  search.showModal();
  input.select();
  find();
};
document.addEventListener("keydown", e => {
  if (e.key === "Escape") showMenu(false);
  if (e.key === "/" && !document.querySelector("dialog[open]")) {
    e.preventDefault();
    $("#find").click();
  }
});

// Source snapshots are generated from the same checkout as the handbook.
const panel = $("#source");
const listing = $("#listing");
const narrow = matchMedia("(max-width: 960px)");
let sourceRequest, currentLink, originalY, splitY;

function loadSources() {
  if (!sourceRequest) {
    sourceRequest = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "sources.js";
      script.onload = () => resolve(window.sourceFiles);
      script.onerror = reject;
      document.head.append(script);
    }).catch(() => { sourceRequest = null; });
  }
  return sourceRequest;
}

const reportView = $("#report-view");
function displayReport(show) {
  reportView.hidden = !show;
  $("#report-toggle").textContent = show ? "查看原始 JSON" : "返回报告";
  (show ? reportView : listing).focus({preventScroll:true});
}
$("#report-toggle").onclick = () => displayReport(reportView.hidden);

function showSource(link) {
  const path = link.dataset.source;
  const previousTop = link.getBoundingClientRect().top;
  if (!panel.open) {
    originalY = scrollY;
    listing.classList.toggle("wrapped", narrow.matches);
    $("#wrap").setAttribute("aria-pressed", String(narrow.matches));
  } else if (Math.abs(scrollY - splitY) >= 2) {
    originalY = null;
  }
  currentLink?.classList.remove("previewing");
  currentLink = link;
  link.classList.add("previewing");
  $("#filename").textContent = path.split("/").pop();
  $("#filepath").textContent = path;
  $("#github").href = "https://github.com/MrMC-Sqz/quantization-probing/blob/main/" + encodeURI(path) + link.hash;
  $("#lines").textContent = "正在加载…";
  listing.replaceChildren();
  $("#copy-source").disabled = true;
  if (!panel.open) {
    if (narrow.matches) panel.showModal();
    else panel.show();
  }
  if (!narrow.matches) {
    scrollBy(0, link.getBoundingClientRect().top - previousTop);
    splitY = scrollY;
  }
  const report = link.dataset.report;
  $("#report-actions").hidden = !report;
  reportView.replaceChildren();
  if (report) {
    $("#report-open").href = link.href;
    reportView.append($("#report-" + report).content.cloneNode(true));
  }
  displayReport(Boolean(report));
  reportView.scrollTop = 0;
  loadSources().then(files => {
    if (currentLink !== link || !panel.open) return;
    const rows = files?.[path];
    if (!rows) {
      $("#lines").textContent = "加载失败，请重试或打开 GitHub";
      return;
    }
    const range = link.hash.match(/^#L(\d+)(?:-L?(\d+))?$/);
    const first = range && Number(range[1]);
    const last = range && Number(range[2] || range[1]);
    $("#lines").textContent = (first ? "L" + first + (last > first ? "–" + last : "") + " · " : "") + rows.length + " 行";
    // Each row contains only escaped source and spans from Pygments.
    listing.innerHTML = rows.map((html, i) =>
      '<div data-line="' + (i + 1) + '"' + (i + 1 >= first && i + 1 <= last ? ' class="hit"' : '') + '>' + html + '</div>'
    ).join("");
    listing.scrollTo(0, Math.max(0, (listing.querySelector(".hit")?.offsetTop || 0) - 72));
    $("#copy-source").disabled = false;
  });
}

document.querySelectorAll("article a[data-source]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    showSource(link);
  });
});

function closeSource() {
  if (!panel.open) return;
  const anchor = currentLink;
  const restore = originalY !== null && !panel.matches(":modal") && Math.abs(scrollY - splitY) < 2;
  const top = anchor.getBoundingClientRect().top;
  anchor.classList.remove("previewing");
  currentLink = null;
  panel.close();
  if (restore) scrollTo(0, originalY);
  else scrollBy(0, anchor.getBoundingClientRect().top - top);
  anchor.focus({preventScroll:true});
  // Leave the code visible during the closing transition.
  if (!panel.getAnimations().length) listing.replaceChildren();
  else Promise.allSettled(panel.getAnimations().map(a => a.finished)).then(() => {
    if (!panel.open) listing.replaceChildren();
  });
}
$("#dismiss").onclick = closeSource;
panel.oncancel = event => { event.preventDefault(); closeSource(); };
narrow.onchange = closeSource;
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && peek.hidden && !document.querySelector("dialog:modal")) closeSource();
});
$("#wrap").onclick = event => {
  const row = [...listing.children].find(el => el.offsetTop + el.offsetHeight > listing.scrollTop);
  const delta = row ? listing.scrollTop - row.offsetTop : 0;
  event.currentTarget.setAttribute("aria-pressed", String(listing.classList.toggle("wrapped")));
  if (row) listing.scrollTop = row.offsetTop + delta;
};
$("#copy-source").onclick = () => copyCode($("#copy-source"), listing,
  Array.from(listing.children, line => line.textContent).join("\n"));

// A short dwell avoids opening a preview while the pointer crosses the article.
const peek = document.createElement("div");
peek.className = "peek";
peek.hidden = true;
peek.setAttribute("role", "region");
peek.setAttribute("aria-label", "快速预览");
document.body.append(peek);
const hoverCapable = matchMedia("(any-hover: hover) and (min-width: 834px)");
let hovered, openTimer, hideTimer;

function hidePeek() {
  clearTimeout(openTimer);
  clearTimeout(hideTimer);
  hovered = null;
  peek.hidden = true;
}

function deferHide() {
  clearTimeout(openTimer);
  hideTimer = setTimeout(hidePeek, 220);
}

async function previewLink(link) {
  const path = link.dataset.source;
  const report = link.dataset.report;
  const rows = report ? null : (await loadSources())?.[path];
  if (hovered !== link || (!rows && !report)) return;
  const rect = link.getBoundingClientRect();
  peek.replaceChildren();
  const title = document.createElement("strong");
  const open = document.createElement("button");
  title.textContent = path.split("/").pop();
  open.textContent = report ? "查看完整报告 ›" : "展开源码 ›";
  open.onclick = () => link.click();
  peek.append(title);
  if (report) {
    const record = $("#report-" + report).content;
    const heading = record.querySelector("h1").cloneNode(true);
    const summary = record.querySelector("p").cloneNode(true);
    peek.append(heading, summary, record.querySelector(".metrics").cloneNode(true));
  } else {
    const range = link.hash.match(/^#L(\d+)(?:-L?(\d+))?$/);
    const symbol = rows.findIndex(row => /^(?:async )?(?:def|class) /.test(row.replace(/<[^>]+>/g, "")));
    const start = range ? Number(range[1]) - 1 : Math.max(0, symbol);
    const end = range ? Number(range[2] || range[1]) : 0;
    const code = document.createElement("div");
    code.className = "snippet";
    code.innerHTML = rows.slice(start, start + 7).map((html, i) =>
      '<div' + (start + i < end ? ' class="marked"' : '') + '><i>' + (start + i + 1) + '</i>' + html + '</div>'
    ).join("");
    peek.append(code);
  }
  peek.classList.toggle("record", Boolean(report));
  peek.append(open);
  peek.hidden = false;
  const below = innerHeight - rect.bottom - 18;
  const above = rect.top - 58;
  peek.style.maxHeight = Math.max(above, below) + "px";
  peek.style.left = Math.max(12, Math.min(rect.left - 12, innerWidth - peek.offsetWidth - 12)) + "px";
  peek.style.top = (below >= peek.offsetHeight || below >= above ?
    rect.bottom + 7 : rect.top - peek.offsetHeight - 7) + "px";
  peek.scrollTop = 0;
}

document.querySelectorAll("article a[data-source]").forEach(link => {
  link.addEventListener("pointerenter", e => {
    if (!hoverCapable.matches || e.pointerType === "touch" || link === currentLink) return;
    hidePeek();
    hovered = link;
    openTimer = setTimeout(() => previewLink(link), 310);
  });
  link.addEventListener("pointerleave", deferHide);
  link.addEventListener("click", hidePeek);
});
peek.onpointerenter = () => clearTimeout(hideTimer);
peek.onpointerleave = deferHide;
addEventListener("resize", hidePeek);
addEventListener("scroll", hidePeek, {passive:true});
addEventListener("blur", hidePeek);
document.addEventListener("keydown", hidePeek);
