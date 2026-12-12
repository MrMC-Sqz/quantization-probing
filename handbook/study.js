// Enhancements shared by the static chapters, including offline file:// use.
(() => {
  const article = $("article");
  const root = document.documentElement;
  const page = chapter.getAttribute("href");
  const prefix = "study:" + new URL(".", location.href).pathname;
  let available = true;
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
    catch { available = false; return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); }
    catch { available = false; }
  }
  function element(tag, cls, content) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (content) el.textContent = content;
    return el;
  }
  function button(label, action, cls) {
    const el = element("button", cls, label);
    el.type = "button";
    el.onclick = action;
    return el;
  }
  const prefs = read("preferences", {});
  const settings = element("dialog", "settings");
  settings.setAttribute("aria-label", "阅读设置与收藏");
  settings.innerHTML = `
    <form method="dialog"><strong>阅读设置</strong><button>关闭</button></form>
    <div class="options">
      <label>外观<select name="theme"><option value="light">浅色</option><option value="dark">深色</option><option value="system">跟随系统</option></select></label>
      <label>正文字号<select name="size"><option value="16">小 · 16</option><option selected value="17">标准 · 17</option><option value="19">大 · 19</option><option value="21">特大 · 21</option></select></label>
      <label>正文宽度<select name="width"><option value="660">紧凑</option><option selected value="800">标准</option><option value="940">宽松</option></select></label>
      <label>专注阅读 <kbd>F</kbd><input type="checkbox" name="focus"></label>
      <div class="saved"></div>
    </div>`;
  document.body.append(settings);
  const system = matchMedia("(prefers-color-scheme: dark)");
  const bar = $(".bar-inner");
  const openSettings = button("Aa", () => {
    renderSaved();
    settings.showModal();
  }, "appearance");
  openSettings.title = "阅读设置与收藏";
  openSettings.setAttribute("aria-label", openSettings.title);
  bar.append(openSettings);
  const exit = button("退出专注", () => toggleFocus(), "exit-focus");
  bar.insertBefore(exit, $("#find"));
  const inputs = [...settings.querySelectorAll("select,input")];
  const focus = settings.querySelector("input");
  for (const el of inputs) {
    if (el.type === "checkbox") el.checked = !!prefs.focus;
    else if ([...el.options].some(o => o.value === prefs[el.name])) el.value = prefs[el.name];
    el.onchange = apply;
  }
  function apply() {
    const anchor = document.elementFromPoint(innerWidth * .45, 100)?.closest("article > *");
    const offset = anchor?.getBoundingClientRect().top;
    for (const el of inputs) prefs[el.name] = el.type === "checkbox" ? el.checked : el.value;
    root.classList.toggle("night", prefs.theme === "dark" || (prefs.theme === "system" && system.matches));
    root.classList.toggle("focused", prefs.focus && !!chapterIndex);
    root.style.setProperty("--reading-size", prefs.size + "px");
    root.style.setProperty("--measure", prefs.width + "px");
    if (anchor && scrollY > 100) scrollBy(0, anchor.getBoundingClientRect().top - offset);
    save("preferences", prefs);
    update();
    if (!mobile.matches && !prefs.focus) revealChapter();
  }
  function toggleFocus() { focus.checked = !focus.checked; apply(); }
  system.addEventListener("change", apply);
  if (!chapterIndex) focus.closest("label").hidden = true;
  document.addEventListener("keydown", e => {
    if (chapterIndex && e.key.toLowerCase() === "f" && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !e.repeat && !e.isComposing && !$("dialog[open]") && !e.target.closest("input,textarea,select,[contenteditable]")) toggleFocus();
  });
  apply();

  // A compact outline stays reachable on narrow screens and in focus mode.
  const outline = element("dialog", "outline");
  outline.setAttribute("aria-label", "本页目录");
  outline.innerHTML = '<form method="dialog"><strong>本页目录</strong><button>关闭</button></form>';
  for (const link of toc) {
    const item = link.cloneNode(true);
    item.classList.remove("current");
    item.onclick = () => outline.close();
    outline.append(item);
  }
  const atlas = $(".bar-inner .push").cloneNode(true);
  atlas.textContent = "打开图集 ↗";
  outline.append(atlas);
  document.body.append(outline);
  const jump = button("目录", () => {
    [...outline.querySelectorAll("a")].forEach((a,i) => a.classList.toggle("current", i === activeSection));
    outline.showModal();
    outline.querySelector(".current")?.scrollIntoView({block:"nearest"});
  }, "jump");
  if (toc.length) bar.insertBefore(jump, $("#find"));

  const title = article.querySelector("h1");
  const status = read(page, {});
  const links = new Map(chapterLinks.map(a => [a.getAttribute("href"), a]));
  const label = a => a.querySelector("small").nextSibling.textContent.trim();
  function paint(link, record) {
    let badge = link.querySelector(".badge");
    if (!badge) {
      badge = element("span", "badge");
      link.append(badge);
    }
    badge.textContent = record.done ? "✓" : record.percent ? record.percent + "%" : "";
    badge.setAttribute("aria-label", record.done ? "已学完" : badge.textContent);
  }
  const names = new Map([...links].map(([url,a]) => [url,label(a)]));
  function showCounts() {
    for (const group of nav.querySelectorAll("strong")) {
      const pages = [];
      for (let a = group.nextElementSibling; a?.matches("a"); a = a.nextElementSibling) {
        if (a !== chapterLinks[0]) pages.push(a);
      }
      if (!pages.length) continue;
      const count = pages.filter(a => a.querySelector(".badge").textContent === "✓").length;
      group.dataset.count = count + " / " + pages.length;
    }
  }
  function absoluteTop(el) {
    let y = 0;
    for (; el; el = el.offsetParent) y += el.offsetTop;
    return y;
  }
  function storePosition() {
    if (!chapterIndex || panel.open) return;
    update();
    status.percent = Math.round($("progress").value * 100);
    const section = sections[activeSection];
    status.id = section?.id;
    status.offset = section ? scrollY - absoluteTop(section) : scrollY;
    save(page, status);
    save("last", page);
    paint(chapter, status);
  }
  let timer;
  addEventListener("scroll", () => {
    clearTimeout(timer);
    if (!panel.open) timer = setTimeout(storePosition, 300);
  }, {passive:true});
  addEventListener("pagehide", storePosition);
  function refreshProgress() {
    for (const [url,link] of links) if (link !== chapterLinks[0]) paint(link, read(url, {}));
    showCounts();
    if (chapterIndex) return;
    const last = read("last", "");
    if (names.has(last)) {
      const resume = $(".actions .pill");
      resume.href = last + "?resume";
      resume.textContent = "继续阅读 · " + names.get(last);
    }
  }
  refreshProgress();
  addEventListener("pageshow", event => { if (event.persisted) refreshProgress(); });
  if (chapterIndex) {
    const done = button("", () => {
      status.done = !status.done;
      save(page, status);
      paint(chapter, status);
      syncDone();
      showCounts();
    }, "finish");
    function syncDone() {
      done.textContent = status.done ? "✓ 已学完本章" : "标记本章为已学完";
      done.setAttribute("aria-pressed", String(!!status.done));
    }
    syncDone();
    article.after(done);
    if (location.search === "?resume" && !location.hash) {
      addEventListener("load", () => {
        const section = document.getElementById(status.id);
        scrollTo(0, (section ? absoluteTop(section) : 0) + (status.offset || 0));
        history.replaceState(null, "", location.pathname);
      }, {once:true});
    }
    const info = element("div","reading-info");
    const minutes = Math.ceil(article.textContent.replace(/\s/g,"").length / 320 + article.querySelectorAll("figure").length * .5);
    info.append("约 " + minutes + " 分钟", element("span", "", sections.filter(h => h.tagName === "H2").length + " 小节"));
    info.append(button("本章目录 ›", () => jump.click()));
    (article.querySelector(".lead") || title).after(info);
  }

  // Paragraph links work across chapters without a server.
  const paragraphs = [...article.querySelectorAll(":scope > p:not(.lead)")];
  paragraphs.forEach((p,i) => { if (!p.id) p.id = "para-" + (i + 1); });
  function renderSaved() {
    const list = $(".saved");
    list.replaceChildren(element("strong","","我的收藏"));
    const marks = read("marks", []);
    const p = paragraphs.find(p => p.getBoundingClientRect().bottom > 78 && p.getBoundingClientRect().top < innerHeight);
    if (p) {
      const url = page + "#" + p.id;
      const add = button("收藏当前段落", () => {
        marks.unshift({url, text:p.textContent.trim().slice(0,50)});
        save("marks", marks);
        renderSaved();
      });
      add.disabled = marks.some(m => m.url === url);
      add.textContent = add.disabled ? "当前段落已收藏" : "收藏当前段落";
      list.append(add, element("small","",p.textContent.trim().slice(0,40) + "…"));
    }
    if (!available) list.append(element("p","","浏览器未允许本地存储，阅读记录可能无法保存。"));
    else if (!marks.length) list.append(element("p","","暂无收藏。滚动到正文后，可在这里收藏顶部段落。"));
    marks.forEach((m,i) => {
      const name = names.get(m.url.split("#")[0]);
      if (!name) return;
      const row = element("div","mark");
      const a = element("a","",name + " · " + m.text);
      a.href = m.url;
      a.onclick = () => settings.close();
      row.append(a, button("移除", () => {
        marks.splice(i,1);
        save("marks",marks);
        renderSaved();
      }));
      list.append(row);
    });
  }

  // Keep code intact so copying and text selection never include the gutter.
  for (const pre of article.querySelectorAll("pre")) {
    const bar = pre.previousElementSibling;
    const code = pre.querySelector("code");
    const count = code.textContent.replace(/\n$/, "").split("\n").length;
    const file = pre.dataset.file;
    const gutter = element("span","gutter");
    pre.prepend(gutter);
    if (file) {
      const n = pre.dataset.start;
      const link = element("a","source-line",n);
      link.dataset.source = file;
      link.href = "../" + file + "#L" + n;
      link.title = "展开源码 · 第 " + n + " 行";
      link.setAttribute("aria-label",link.title);
      link.onclick = e => { e.preventDefault(); showSource(link); };
      gutter.append(link);
      pre.classList.add("highlight");
      bar.firstChild.replaceWith(element("span","file-label",file.split("/").pop()));
      bar.insertBefore(button("上下文", () => link.click()), bar.lastChild);
    } else {
      gutter.textContent = Array.from({length:count}, (_,i) => i+1).join("\n");
      gutter.setAttribute("aria-hidden","true");
    }
    if (count > 14) {
      pre.classList.add("folded");
      const expand = button("展开 " + count + " 行", () => {
        const folded = pre.classList.toggle("folded");
        expand.textContent = folded ? "展开 " + count + " 行" : "收起";
        expand.setAttribute("aria-expanded", String(!folded));
        if (folded) pre.scrollTop = 0;
      });
      expand.setAttribute("aria-expanded","false");
      bar.insertBefore(expand,bar.lastChild);
    }
  }

  // Explain the first occurrence in each section, leaving links and code alone.
  const glossary = {
    BF16:"16 位浮点格式。它与 FP32 一样使用 8 位指数，尾数精度更低。",
    MXFP4:"微缩放浮点格式。一组 4 位数共享一个缩放因子，用较少的空间存储权重。",
    HiF4:"本手册实验使用的分层缩放 4 位格式。这里通过舍入模拟它对数值的影响。",
    MoE:"混合专家模型。路由器根据 token 选择一部分专家参与计算。",
    token:"分词器切出的文字或符号片段，模型用编号查出对应向量。",
    w13:"第一次投影合并 gate 和 up 两组权重，一次乘法产生两组结果。",
    w2:"第二次投影用的权重，将门控后的向量映射回隐藏层宽度。",
    NPU:"神经网络处理器，用于加速矩阵乘法等计算。",
    FP32:"32 位单精度浮点格式，常用作比较数值误差的参考。"
  };
  const tip = element("div","definition");
  tip.id = "definition";
  tip.hidden = true;
  tip.setAttribute("role","tooltip");
  document.body.append(tip);
  let trigger;
  function hideTip() {
    trigger?.removeAttribute("aria-describedby");
    trigger = null;
    tip.hidden = true;
  }
  function explain(word) {
    hideTip();
    trigger = word;
    word.setAttribute("aria-describedby", tip.id);
    tip.replaceChildren(element("b","",word.textContent),glossary[word.textContent]);
    tip.hidden = false;
    const rect = word.getBoundingClientRect();
    tip.style.left = Math.max(12,Math.min(rect.left-16,innerWidth-tip.offsetWidth-12)) + "px";
    tip.style.top = (rect.bottom + tip.offsetHeight + 12 < innerHeight ?
      rect.bottom + 7 : rect.top - tip.offsetHeight - 7) + "px";
  }
  const termPattern = new RegExp("\\b(" + Object.keys(glossary).join("|") + ")\\b","g");
  const seen = new Set();
  for (const block of article.querySelectorAll("h2, p:not(.lead)")) {
    if (block.matches("h2")) { seen.clear(); continue; }
    const nodes = [...block.childNodes].filter(n => n.nodeType === Node.TEXT_NODE);
    for (const node of nodes) {
      let pos = 0;
      for (const match of node.data.matchAll(termPattern)) {
        const name = match[0];
        if (seen.has(name)) continue;
        seen.add(name);
        const word = button(name, () => explain(word), "term");
        word.onpointerenter = e => { if (e.pointerType === "mouse") explain(word); };
        word.onpointerleave = e => { if (e.pointerType === "mouse" && word === trigger) hideTip(); };
        word.onfocus = () => explain(word);
        word.onblur = hideTip;
        node.before(node.data.slice(pos, match.index),word);
        pos = match.index + name.length;
      }
      if (pos) node.data = node.data.slice(pos);
    }
  }
  addEventListener("scroll",hideTip,{passive:true});
  addEventListener("resize",hideTip);
  document.addEventListener("keydown",e => { if (e.key === "Escape") hideTip(); });
  document.addEventListener("pointerdown",e => { if (e.target !== trigger) hideTip(); });

  // Narrow screens can pan detailed artwork at a legible scale.
  article.querySelectorAll("figure img").forEach((img,i) => {
    const figure = img.closest("figure");
    const viewport = element("div","art");
    img.before(viewport);
    viewport.append(img);
    img.addEventListener("click", () => {
      if (innerWidth < 760 && !$("#zoom .large")) scale.click();
    });
    const caption = element("figcaption");
    caption.append(element("span","","图 " + (i+1) + "　" + img.alt),button("放大 ↗",() => img.click()));
    figure.append(caption);
  });
  function diagram(name) {
    const img = article.querySelector('img[src$="/' + name + '.svg"]');
    if (!img) return;
    const view = element("div","diagram");
    img.parentElement.before(view);
    return view;
  }
  const stack = diagram("stack");
  if (stack) {
    const layers = [
      ["模型","DeepSeek-V4.1-Flash-1017","跟随一个 token，观察它进入前馈网络后的计算。"],
      ["模块","MoE 路由专家","路由器选出专家，依次完成 gate/up 和 down 投影。"],
      ["方法","apply_gmm1  /  apply_gmm2","第一次传入 w13，第二次传入 w2。两条路径汇合到同一个函数。"],
      ["函数","grouped_linear","第 39 行舍入本次激活，随后按活跃专家切分输入。"],
      ["计算","expert_linear","第 25 行重建该专家的权重，调用 F.linear 完成乘法。"]
    ];
    const header = element("div","diagram-header");
    header.append(element("b","","从模型到乘法"), element("small","","选择一层查看说明"));
    stack.append(header);
    const note = element("div","diagram-note");
    note.setAttribute("aria-live","polite");
    stack.classList.add("layers");
    layers.forEach(([kind,name,detail],i) => {
      const row = button("", () => {
        for (const other of stack.querySelectorAll("button")) other.setAttribute("aria-pressed",String(other === row));
        note.textContent = detail;
      });
      row.append(element("small","","0" + (i+1)),element("span","",kind),element("b","",name));
      stack.append(row);
      if (i === 3) row.click();
    });
    stack.append(note);
  }
  const flow = diagram("widths");
  if (flow) {
    const choices = element("div","switches");
    const steps = element("div","steps");
    steps.setAttribute("aria-live","polite");
    const render = second => {
      first.setAttribute("aria-pressed",String(!second));
      last.setAttribute("aria-pressed",String(second));
      steps.replaceChildren();
      const nodes = second ?
        [["门控结果","2,304 个输入"],["HiF4 舍入","新激活"],["乘 w2","down"],["5,120 个输出","回到隐藏层宽度"]] :
        [["分发的 token","5,120 个输入"],["HiF4 舍入","初始激活"],["乘 w13","gate / up"],["4,608 个输出","各 2,304 个"]];
      for (const [key,desc] of nodes) {
        const node = element("div");
        node.append(element("b","",key),element("span","",desc));
        steps.append(node);
      }
    };
    const first = button("第一次 · w13", () => render(false));
    const last = button("第二次 · w2", () => render(true));
    choices.append(first,last);
    flow.append(choices,steps);
    render(false);
  }
  const breakpoint = diagram("breakpoint");
  if (breakpoint) {
    breakpoint.classList.add("breakpoint");
    breakpoint.innerHTML = `<b>第 39 行 · 两次调用，分别舍入</b>
      <div class="steps"><div>apply_gmm1</div><div>5,120 维</div><div>HiF4 舍入</div><div>按专家切片</div></div>
      <div class="steps"><div>apply_gmm2</div><div>2,304 维</div><div>HiF4 舍入</div><div>按专家切片</div></div>
      <div class="diagram-note">第 56 行进入 expert_linear，传入 quantize_activation=False，避免重复舍入。</div>`;
  }

  // Native pinch zoom stays enabled. Drag expanded artwork with a mouse.
  const canvas = $("#zoom div");
  let drag;
  canvas.onpointerdown = e => {
    if (e.pointerType !== "mouse" || e.button || !canvas.classList.contains("large")) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX + canvas.scrollLeft, e.clientY + canvas.scrollTop];
  };
  canvas.onpointermove = e => {
    if (drag) canvas.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
  };
  canvas.onlostpointercapture = () => { drag = null; };
  for (const d of [settings,outline]) d.onclick = e => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  };
})();
