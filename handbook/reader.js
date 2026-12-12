const $ = selector => document.querySelector(selector);
const nav = $("nav");
const menu = $("#menu");
const mobile = matchMedia("(max-width: 833px)");

function showMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  const active = nav.querySelector("[aria-current]");
  if (active.offsetTop > nav.clientHeight) nav.scrollTop = active.offsetTop - nav.clientHeight / 2;
}
showMenu(false);
mobile.onchange = () => showMenu(false);
const chapters = $(".cover a[href='#chapters']");
if (chapters) chapters.onclick = e => {
  if (mobile.matches) {
    e.preventDefault();
    e.stopPropagation();
    showMenu(true);
    nav.querySelector("a").focus();
  }
};
menu.onclick = () => showMenu(!nav.classList.contains("open"));
document.addEventListener("click", e => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) showMenu(false);
});

const sections = [...document.querySelectorAll("article h2, article h3")];
const toc = [...document.querySelectorAll("aside a[href^='#']:not([href='#top'])")];
function update() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("progress").value = max > 0 ? scrollY / max : 1;
  const current = sections.filter(h => h.getBoundingClientRect().top <= 112).length - 1;
  toc.forEach((a, i) => a.classList.toggle("current", i === current));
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
  listing.focus({preventScroll:true});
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
  listing.replaceChildren();
}
$("#dismiss").onclick = closeSource;
panel.oncancel = event => { event.preventDefault(); closeSource(); };
narrow.onchange = closeSource;
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !document.querySelector("dialog:modal")) closeSource();
});
$("#wrap").onclick = event => {
  const row = [...listing.children].find(el => el.offsetTop + el.offsetHeight > listing.scrollTop);
  const delta = row ? listing.scrollTop - row.offsetTop : 0;
  event.currentTarget.setAttribute("aria-pressed", String(listing.classList.toggle("wrapped")));
  if (row) listing.scrollTop = row.offsetTop + delta;
};
$("#copy-source").onclick = () => copyCode($("#copy-source"), listing,
  Array.from(listing.children, line => line.textContent).join("\n"));
