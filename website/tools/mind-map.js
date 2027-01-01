/* Mind map maker for NotebookLM: paste an outline (a nested list or
   Markdown headings, e.g. a mind map NotebookLM wrote in chat) and download
   it as a picture (PNG, SVG, PDF) or as a file mind map apps open
   (OPML for XMind / MindNode / MindMeister, FreeMind .mm, Markdown).
   Everything runs in the browser. */
(() => {
  const { $, esc, copy, download } = window.NTTools;
  const COLORS = ["#0b57d0", "#7b3fe4", "#c5221f", "#e37400", "#188038", "#00838f", "#b0047a", "#5f6368"];
  const FONT = '"Google Sans", Roboto, "Segoe UI", Arial, sans-serif';
  const SAMPLE = `# Photosynthesis
- Light reactions
  - Take place in the thylakoid membranes
  - Water is split, releasing oxygen
  - Make ATP and NADPH
- Calvin cycle
  - Takes place in the stroma
  - Fixes CO2 with the enzyme RuBisCO
  - Uses ATP and NADPH to make glucose
- Factors that limit the rate
  - Light intensity
  - CO2 concentration
  - Temperature
- Why it matters
  - Produces the oxygen we breathe
  - Base of almost every food chain`;
  const PROMPT = "Write a mind map of my sources as a nested Markdown list: the main topic as a # heading, then up to 6 main branches as bullet points, each with 2 to 5 sub-points indented under it. Keep each point under 8 words. Output only the list.";

  let tree = null;
  let collapsed = new Set();

  /* ---------- Parse an outline into a tree ---------- */
  function parse(text) {
    const lines = String(text || "").replace(/\t/g, "    ").split(/\r?\n/).filter((l) => l.trim());
    const items = [];
    let headingLevel = -1;
    const indents = lines.map((l) => (/^\s*#{1,6}\s/.test(l) ? 0 : l.match(/^ */)[0].length)).filter((n) => n > 0);
    const unit = indents.length ? Math.min(...indents) : 2;
    for (const raw of lines) {
      const h = raw.match(/^\s*(#{1,6})\s+(.*)$/);
      let level;
      let label;
      if (h) {
        level = h[1].length - 1;
        headingLevel = level;
        label = h[2];
      } else {
        const indent = raw.match(/^ */)[0].length;
        level = headingLevel + 1 + Math.round(indent / unit);
        label = raw.trim().replace(/^([-*+•◦▪]|\d+[.)])\s+/, "");
      }
      label = label.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\[(.+?)\]\([^)]*\)/g, "$1").replace(/\s*\[\d+(?:[,\s–-]+\d+)*\]/g, "").trim();
      if (label) items.push({ level, label });
    }
    if (!items.length) return null;
    const min = Math.min(...items.map((i) => i.level));
    const roots = [];
    const stack = [];
    for (const it of items) {
      const node = { label: it.label, children: [], level: it.level - min };
      while (stack.length && stack[stack.length - 1].level >= node.level) stack.pop();
      if (stack.length) stack[stack.length - 1].children.push(node); else roots.push(node);
      stack.push(node);
    }
    const root = roots.length === 1 ? roots[0] : { label: "Mind map", children: roots };
    let n = 0;
    (function number(node, depth, color) {
      node.id = n++;
      node.depth = depth;
      node.color = color;
      node.children.forEach((c, i) => number(c, depth + 1, depth === 0 ? COLORS[i % COLORS.length] : color));
    })(root, 0, "#202124");
    return root;
  }

  /* ---------- Layout: left to right, like NotebookLM's mind maps ---------- */
  const ctx = document.createElement("canvas").getContext("2d");
  function wrap(label, depth) {
    const size = depth === 0 ? 18 : depth === 1 ? 15 : 14;
    ctx.font = `${depth < 2 ? 600 : 400} ${size}px ${FONT}`;
    const max = depth === 0 ? 220 : 240;
    const lines = [];
    let line = "";
    for (const w of label.split(/\s+/)) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width));
    return { lines, size, width: Math.ceil(width) + 28, height: lines.length * (size + 5) + 16 };
  }

  function layout(root) {
    const colWidth = [];
    const visit = (node) => {
      node.box = wrap(node.label, node.depth);
      colWidth[node.depth] = Math.max(colWidth[node.depth] || 0, node.box.width);
      node.open = !collapsed.has(node.id);
      if (node.open) node.children.forEach(visit);
    };
    visit(root);
    const gap = 56;
    const colX = [];
    colWidth.reduce((x, w, i) => { colX[i] = x; return x + w + gap; }, 24);
    let y = 24;
    const place = (node) => {
      node.x = colX[node.depth];
      const kids = node.open ? node.children : [];
      if (!kids.length) {
        node.y = y;
        y += node.box.height + 12;
      } else {
        kids.forEach(place);
        const first = kids[0];
        const last = kids[kids.length - 1];
        node.y = Math.max((first.y + first.box.height / 2 + last.y + last.box.height / 2) / 2 - node.box.height / 2, 0);
        y = Math.max(y, node.y + node.box.height + 12);
      }
    };
    place(root);
    const all = [];
    (function walk(n) { all.push(n); if (n.open) n.children.forEach(walk); })(root);
    const width = Math.max(...all.map((n) => n.x + n.box.width)) + 24;
    const height = Math.max(...all.map((n) => n.y + n.box.height)) + 24;
    return { all, width, height };
  }

  /* ---------- Draw as SVG ---------- */
  function svg(root, { interactive = false } = {}) {
    const { all, width, height } = layout(root);
    const parts = [];
    for (const n of all) {
      if (!n.open) continue;
      for (const c of n.children) {
        const x1 = n.x + n.box.width;
        const y1 = n.y + n.box.height / 2;
        const x2 = c.x;
        const y2 = c.y + c.box.height / 2;
        const mx = (x1 + x2) / 2;
        parts.push(`<path d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" fill="none" stroke="${c.color}" stroke-opacity=".55" stroke-width="2"/>`);
      }
    }
    for (const n of all) {
      const fill = n.depth === 0 ? "#202124" : n.depth === 1 ? n.color : "#fff";
      const stroke = n.depth < 2 ? "none" : n.color;
      const ink = n.depth < 2 ? "#fff" : "#202124";
      const lh = n.box.size + 5;
      const text = n.box.lines.map((l, i) => `<tspan x="${n.x + 14}" y="${n.y + 8 + n.box.size + i * lh - 2}">${esc(l)}</tspan>`).join("");
      const hasKids = n.children.length > 0;
      parts.push(`<g${interactive && hasKids ? ` class="mm-node" data-id="${n.id}" role="button" tabindex="0" aria-expanded="${n.open}"` : ""}>
        <rect x="${n.x}" y="${n.y}" width="${n.box.width}" height="${n.box.height}" rx="${Math.min(14, n.box.height / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
        <text font-family='${FONT}' font-size="${n.box.size}" font-weight="${n.depth < 2 ? 600 : 400}" fill="${ink}">${text}</text>
        ${hasKids && interactive ? `<circle cx="${n.x + n.box.width}" cy="${n.y + n.box.height / 2}" r="9" fill="#fff" stroke="${n.depth === 0 ? "#202124" : n.color}" stroke-width="1.5"/><text x="${n.x + n.box.width}" y="${n.y + n.box.height / 2 + 4.5}" text-anchor="middle" font-family="Arial" font-size="13" font-weight="700" fill="${n.depth === 0 ? "#202124" : n.color}">${n.open ? "−" : "+"}</text>` : ""}
      </g>`);
    }
    return { markup: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#fff"/>${parts.join("")}</svg>`, width, height };
  }

  /* ---------- Exports ---------- */
  const fileName = () => (tree?.label || "Mind map").replace(/[\\/:*?"<>|]+/g, " ").slice(0, 80).trim() || "Mind map";

  async function toCanvas(scale = 2) {
    const { markup, width, height } = svg(tree);
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = url; });
      const c = document.createElement("canvas");
      c.width = Math.round(width * scale);
      c.height = Math.round(height * scale);
      const g = c.getContext("2d");
      g.scale(scale, scale);
      g.drawImage(img, 0, 0);
      return c;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function markdown(node, depth = 0) {
    if (depth === 0) return `# ${node.label}\n\n${node.children.map((c) => markdown(c, 1)).join("")}`;
    return `${"  ".repeat(depth - 1)}- ${node.label}\n${node.children.map((c) => markdown(c, depth + 1)).join("")}`;
  }
  const xml = (s) => esc(s);
  function opml(node) {
    const out = (n) => (n.children.length ? `<outline text="${xml(n.label)}">${n.children.map(out).join("")}</outline>` : `<outline text="${xml(n.label)}"/>`);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0"><head><title>${xml(node.label)}</title></head><body>${out(node)}</body></opml>\n`;
  }
  function freemind(node) {
    const out = (n) => `<node TEXT="${xml(n.label)}"${n.depth === 1 ? ` COLOR="${n.color}"` : ""}>${n.children.map(out).join("")}</node>`;
    return `<map version="1.0.1">${out(node)}</map>\n`;
  }

  const EXPORTS = {
    png: async () => { const c = await toCanvas(2); c.toBlob((b) => saveBlob(b, `${fileName()}.png`), "image/png"); },
    svg: () => download(`${fileName()}.svg`, svg(tree).markup, "image/svg+xml"),
    pdf: async () => {
      const c = await toCanvas(2);
      const lib = await window.NTPdf.pdfLib();
      const pdf = await lib.PDFDocument.create();
      const png = await pdf.embedPng(await new Promise((r) => c.toBlob((b) => b.arrayBuffer().then(r), "image/png")));
      const w = c.width / 2;
      const h = c.height / 2;
      const page = pdf.addPage([w, h]);
      page.drawImage(png, { x: 0, y: 0, width: w, height: h });
      saveBlob(new Blob([await pdf.save()], { type: "application/pdf" }), `${fileName()}.pdf`);
    },
    opml: () => download(`${fileName()}.opml`, opml(tree), "text/x-opml"),
    mm: () => download(`${fileName()}.mm`, freemind(tree), "application/xml"),
    md: () => download(`${fileName()}.md`, markdown(tree), "text/markdown"),
  };

  /* ---------- UI ---------- */
  function render() {
    tree = parse($("#mmInput").value);
    const stage = $("#mmStage");
    const actions = $("#mmExports");
    if (!tree) {
      stage.innerHTML = '<p class="tool-empty">Paste an outline on the left, or click “Try a sample”.</p>';
      actions.hidden = true;
      $("#mmStats").textContent = "";
      return;
    }
    stage.innerHTML = svg(tree, { interactive: true }).markup;
    actions.hidden = false;
    let count = 0;
    (function walk(n) { count += 1; n.children.forEach(walk); })(tree);
    $("#mmStats").textContent = `${count} ideas · ${tree.children.length} branches`;
  }

  let timer = 0;
  $("#mmInput").addEventListener("input", () => { clearTimeout(timer); collapsed = new Set(); timer = setTimeout(render, 200); });
  $("#mmSample").addEventListener("click", () => { $("#mmInput").value = SAMPLE; collapsed = new Set(); render(); });
  $("#mmPrompt").addEventListener("click", (e) => copy(PROMPT, e.currentTarget));
  $("#mmFile").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    let text = await window.NTTools.readFile(f);
    if (/\.opml$/i.test(f.name) || /<opml/i.test(text)) {
      // OPML in: turn it back into an indented list
      const doc = new DOMParser().parseFromString(text, "text/xml");
      const lines = [];
      (function walk(el, depth) { for (const o of el.children) if (o.tagName === "outline") { lines.push(`${"  ".repeat(depth)}- ${o.getAttribute("text") || ""}`); walk(o, depth + 1); } })(doc.querySelector("body") || doc.documentElement, 0);
      text = lines.join("\n");
    }
    $("#mmInput").value = text;
    collapsed = new Set();
    render();
  });
  const toggle = (g) => { const id = Number(g.dataset.id); if (collapsed.has(id)) collapsed.delete(id); else collapsed.add(id); render(); };
  $("#mmStage").addEventListener("click", (e) => { const g = e.target.closest(".mm-node"); if (g) toggle(g); });
  $("#mmStage").addEventListener("keydown", (e) => { const g = e.target.closest(".mm-node"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(g); } });
  $("#mmExports").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-mm]");
    if (!b || !tree) return;
    b.disabled = true;
    try {
      await EXPORTS[b.dataset.mm]();
      try { window.piqo?.("Mind map exported", { format: b.dataset.mm }); } catch (_e) { /* analytics optional */ }
    } catch (_error) {
      $("#mmStats").textContent = "That export didn't work in this browser. Try PNG or SVG.";
    }
    b.disabled = false;
  });
  render();
})();
