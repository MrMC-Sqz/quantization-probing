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

for (const pre of document.querySelectorAll("pre")) {
  const code = pre.querySelector("code");
  const bar = document.createElement("div");
  bar.className = "copybar";
  bar.textContent = code.className.replace("language-", "") || "text";
  const copy = document.createElement("button");
  copy.textContent = "复制";
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = "已复制";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy.textContent = "已选中，请手动复制";
    }
    setTimeout(() => copy.textContent = "复制", 2200);
  };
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
