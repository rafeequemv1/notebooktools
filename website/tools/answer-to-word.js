/* NotebookLM answer → Word (.docx). Paste an answer; headings, lists, tables,
   bold and italic are kept, citation chips are dropped. Runs in the browser:
   the pasted HTML is read into plain blocks and never put back into the page
   except through those blocks. Uses NTPdf.zip for the .docx container. */
(() => {
  const { $, esc, fmt, words } = window.NTTools;
  const box = $("#awInput");
  if (!box) return;
  let blocks = [];
  let source = null; // { html } or { text }

  /* ---------- Read ---------- */
  const strip = () => $("#awCitations").checked;
  const cleanText = (s) => (strip()
    ? s.replace(/\s*\[\d{1,3}(?:\s*[,–-]\s*\d{1,3})*\]/g, "")
    : s);
  // A bare number counts as a citation only when it is glued to the end of a word
  // or sentence ("costs more.3"). "12 of 40", "$12", m² and 10th are content.
  const glued = (el) => {
    let n = el;
    while (n && !n.previousSibling && !/^(P|LI|TD|TH|DIV|BODY)$/.test(n.tagName)) n = n.parentNode;
    const before = n?.previousSibling;
    return Boolean(before) && (/[\p{L}.,;:!?)”"’]$/u.test(before.textContent) || (before.nodeType === 1 && isCitation(before)));
  };
  const isCitation = (el) => el.tagName === "BUTTON" || /citation/i.test(el.getAttribute("class") || "")
    || (el.tagName === "SPAN" && /^\s*\d{1,3}\s*(…|\.\.\.)?\s*$/.test(el.textContent) && glued(el));

  function runsOf(node, style = {}, out = []) {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        const text = cleanText(n.nodeValue.replace(/\s+/g, " "));
        if (text) out.push({ text, ...style });
      } else if (n.nodeType === 1) {
        if (/^(SCRIPT|STYLE|SVG|IMG|UL|OL|TABLE|TEMPLATE|MAT-ICON)$/i.test(n.tagName)) return;
        if (isCitation(n)) { if (!strip() && n.textContent.trim()) out.push({ text: ` [${n.textContent.trim()}]`, ...style }); return; }
        if (n.tagName === "BR") { out.push({ br: true }); return; }
        const css = n.getAttribute("style") || "";
        runsOf(n, {
          b: style.b || /^(B|STRONG)$/.test(n.tagName) && !/font-weight:\s*(normal|400)/.test(css) || /font-weight:\s*(bold|[6-9]00)/.test(css),
          sup: style.sup || n.tagName === "SUP",
          i: style.i || /^(I|EM)$/.test(n.tagName) || /font-style:\s*italic/.test(css)
        }, out);
      }
    });
    return out;
  }
  function tidy(runs) {
    const out = [];
    runs.forEach((r) => {
      const last = out[out.length - 1];
      if (r.br) { out.push(r); return; }
      let text = r.text;
      if (!last || last.br) text = text.replace(/^\s+/, "");
      else if (/\s$/.test(last.text || "")) text = text.replace(/^\s+/, "");
      if (last && !last.br && /^[.,;:!?)]/.test(text)) last.text = last.text.replace(/\s+$/, "");
      if (text) out.push({ ...r, text });
    });
    while (out.length && (out[out.length - 1].br || !out[out.length - 1].text.trim())) out.pop();
    if (out.length) out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, "");
    return out;
  }
  const push = (b) => { if (b.rows ? b.rows.length : b.runs.length) blocks.push(b); };
  const BLOCK = "p,div,section,article,h1,h2,h3,h4,h5,h6,ul,ol,table,blockquote,pre,hr,li";

  function readHtml(html) {
    // Every node stays in this inert document: moved into the live page, pasted
    // images would load and their event handlers would run.
    const doc = new DOMParser().parseFromString(html, "text/html");
    const walk = (node, list) => {
      let inline = doc.createElement("div");
      const flush = () => { push({ type: "p", runs: tidy(runsOf(inline)) }); inline = doc.createElement("div"); };
      [...node.childNodes].forEach((n) => {
        const tag = n.nodeType === 1 ? n.tagName : "";
        const h = /^H([1-6])$/.exec(tag);
        if (h) { flush(); push({ type: "h", level: Math.min(3, Number(h[1])), runs: tidy(runsOf(n)) }); return; }
        if (tag === "UL" || tag === "OL") {
          flush();
          const depth = list ? list.depth + 1 : 0;
          let no = Number(n.getAttribute("start")) || 1;
          [...n.children].forEach((li) => {
            if (li.tagName === "LI") { push({ type: "li", ordered: tag === "OL", no, depth, runs: tidy(runsOf(li)) }); no += 1; }
            (li.tagName === "LI" ? [...li.querySelectorAll("ul,ol,table")].filter((x) => x.parentElement.closest("li") === li) : /^(UL|OL)$/.test(li.tagName) ? [li] : [])
              .forEach((sub) => { const wrap = doc.createElement("div"); wrap.append(sub.cloneNode(true)); walk(wrap, { depth }); });
          });
          return;
        }
        if (tag === "TABLE") {
          flush();
          push({ type: "table", rows: [...n.querySelectorAll("tr")].map((tr) => [...tr.children].filter((c) => /^T[DH]$/.test(c.tagName)).map((c) => ({ head: c.tagName === "TH", runs: tidy(runsOf(c)) }))).filter((r) => r.length) });
          return;
        }
        if (tag && !/^(SCRIPT|STYLE|TEMPLATE|HR)$/.test(tag) && (n.matches(BLOCK) || n.querySelector(BLOCK))) { flush(); walk(n, list); flush(); return; }
        if (tag !== "HR") inline.append(n.cloneNode(true));
      });
      flush();
    };
    walk(doc.body, null);
  }

  // Plain text or Markdown (NotebookLM's copy button)
  function inlineMd(text) {
    const runs = [];
    cleanText(text).split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/).forEach((part) => {
      if (!part) return;
      const b = /^\*\*(.+)\*\*$/.exec(part);
      const i = !b && /^\*(.+)\*$/.exec(part);
      runs.push(b ? { text: b[1], b: true } : i ? { text: i[1], i: true } : { text: part });
    });
    return tidy(runs);
  }
  function readText(text) {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    for (let n = 0; n < lines.length; n += 1) {
      const line = lines[n];
      if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[n + 1] || "")) {
        const rows = [];
        const cells = (l, head) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => ({ head, runs: inlineMd(c.trim()) }));
        rows.push(cells(line, true));
        n += 2;
        while (/^\s*\|.*\|\s*$/.test(lines[n] || "")) { rows.push(cells(lines[n], false)); n += 1; }
        n -= 1;
        push({ type: "table", rows });
        continue;
      }
      const h = /^(#{1,6})\s+(.*)$/.exec(line);
      const ul = /^(\s*)[-*•○◦▪]\s+(.*)$/.exec(line);
      const ol = /^(\s*)(\d{1,3})[.)]\s+(.*)$/.exec(line);
      const depth = (m) => Math.min(3, Math.floor(m[1].replace(/\t/g, "  ").length / 2));
      if (h) push({ type: "h", level: Math.min(3, h[1].length), runs: inlineMd(h[2]) });
      else if (ul) push({ type: "li", ordered: false, depth: depth(ul), runs: inlineMd(ul[2]) });
      else if (ol) push({ type: "li", ordered: true, no: Number(ol[2]), depth: depth(ol), runs: inlineMd(ol[3]) });
      else if (line.trim()) push({ type: "p", runs: inlineMd(line.trim()) });
    }
  }

  /* ---------- Show ---------- */
  const runsHtml = (runs) => runs.map((r) => (r.br ? "<br>" : `${r.b ? "<strong>" : ""}${r.i ? "<em>" : ""}${r.sup ? `<sup>${esc(r.text)}</sup>` : esc(r.text)}${r.i ? "</em>" : ""}${r.b ? "</strong>" : ""}`)).join("");
  function toHtml() {
    return blocks.map((b) => {
      if (b.type === "h") return `<h${b.level + 1}>${runsHtml(b.runs)}</h${b.level + 1}>`;
      if (b.type === "li") return `<p style="margin-left:${18 + b.depth * 18}px;text-indent:-16px">${b.ordered ? `${b.no}.` : "•"} ${runsHtml(b.runs)}</p>`;
      if (b.type === "table") return `<table class="post-table" border="1">${b.rows.map((r) => `<tr>${r.map((c) => `<${c.head ? "th" : "td"}>${runsHtml(c.runs)}</${c.head ? "th" : "td"}>`).join("")}</tr>`).join("")}</table>`;
      return `<p>${runsHtml(b.runs)}</p>`;
    }).join("");
  }
  function run() {
    blocks = [];
    if (source?.html) readHtml(source.html);
    else if (source?.text) readText(source.text);
    const out = $("#awPreview");
    out.innerHTML = blocks.length ? toHtml() : '<p class="tool-empty">Your document appears here.</p>';
    $("#awStats").textContent = blocks.length ? `${fmt(words(out.innerText))} words` : "";
    ["#awDownload", "#awCopy"].forEach((s) => { $(s).disabled = !blocks.length; });
  }

  /* ---------- Write .docx ---------- */
  // eslint-disable-next-line no-control-regex
  const x = (s) => esc(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");
  const wRuns = (runs, bold) => runs.map((r) => (r.br ? "<w:r><w:br/></w:r>" : `<w:r>${r.b || r.i || r.sup || bold ? `<w:rPr>${r.b || bold ? "<w:b/>" : ""}${r.i ? "<w:i/>" : ""}${r.sup ? '<w:vertAlign w:val="superscript"/>' : ""}</w:rPr>` : ""}<w:t xml:space="preserve">${x(r.text)}</w:t></w:r>`)).join("");
  function docx(title) {
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    // One numbering instance per ordered list, so each list starts at its own number.
    const starts = [];
    let open = null;
    const body = blocks.map((b) => {
      if (b.type !== "li") open = null;
      if (b.type === "h") return `<w:p><w:pPr><w:pStyle w:val="Heading${b.level}"/></w:pPr>${wRuns(b.runs)}</w:p>`;
      if (b.type === "li") {
        let num = 1;
        if (b.ordered) {
          if (!open) open = {};
          Object.keys(open).forEach((d) => { if (Number(d) > b.depth) delete open[d]; });
          if (!open[b.depth]) { starts.push({ start: b.no || 1, depth: b.depth }); open[b.depth] = starts.length + 1; }
          num = open[b.depth];
        }
        return `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="${b.depth}"/><w:numId w:val="${num}"/></w:numPr></w:pPr>${wRuns(b.runs)}</w:p>`;
      }
      if (b.type === "table") {
        const cols = Math.max(...b.rows.map((r) => r.length));
        const w = Math.floor(9360 / cols);
        return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="${w * cols}" w:type="dxa"/></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(cols)}</w:tblGrid>${b.rows.map((r) => `<w:tr>${Array.from({ length: cols }, (_, i) => r[i] || { runs: [] }).map((c) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr><w:p>${wRuns(c.runs, c.head)}</w:p></w:tc>`).join("")}</w:tr>`).join("")}</w:tbl><w:p/>`;
      }
      return `<w:p>${wRuns(b.runs)}</w:p>`;
    }).join("");
    const level = (i, fmtName, text) => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${fmtName}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + i * 360}" w:hanging="360"/></w:pPr></w:lvl>`;
    const nine = [...Array(9).keys()];
    const numbering = `${HEAD}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${nine.map((i) => level(i, "bullet", i % 2 ? "◦" : "•")).join("")}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${nine.map((i) => level(i, "decimal", `%${i + 1}.`)).join("")}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${starts.map((s, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="${s.depth}"><w:startOverride w:val="${s.start}"/></w:lvlOverride></w:num>`).join("")}</w:numbering>`;
    const heading = (n, size) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`;
    const edge = (k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`;
    const styles = `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${heading(1, 32)}${heading(2, 28)}${heading(3, 24)}<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:contextualSpacing/></w:pPr></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/></w:style><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(edge).join("")}</w:tblBorders><w:tblCellMar><w:left w:w="108" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
    const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const files = [
      { name: "[Content_Types].xml", data: `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[["document", "document.main"], ["styles", "styles"], ["numbering", "numbering"]].map(([f, t]) => `<Override PartName="/word/${f}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`).join("")}</Types>` },
      { name: "_rels/.rels", data: `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>` },
      { name: "word/_rels/document.xml.rels", data: `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${REL}/numbering" Target="numbering.xml"/></Relationships>` },
      { name: "word/document.xml", data: `${HEAD}<w:document ${NS}><w:body>${title ? `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t xml:space="preserve">${x(title)}</w:t></w:r></w:p>` : ""}${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>` },
      { name: "word/styles.xml", data: styles },
      { name: "word/numbering.xml", data: numbering }
    ];
    return new Blob([NTPdf.zip(files)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }

  /* ---------- Wire up ---------- */
  const track = (how) => { try { window.piqo?.("Answer converted to Word", { how }); } catch (_e) { /* analytics never breaks the tool */ } };
  box.addEventListener("paste", (e) => {
    const html = e.clipboardData?.getData("text/html");
    if (!html) return; // plain text: the input event reads it
    e.preventDefault();
    source = { html };
    box.value = e.clipboardData.getData("text/plain");
    run();
  });
  box.addEventListener("input", () => { source = { text: box.value }; run(); });
  $("#awCitations").addEventListener("change", run);
  $("#awDownload").addEventListener("click", () => {
    const title = $("#awTitle").value.trim();
    NTPdf.saveBlob(docx(title), `${NTPdf.baseName(`${title || "notebooklm-answer"}.docx`)}.docx`);
    track("docx");
  });
  $("#awCopy").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const label = btn.textContent;
    try {
      await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([toHtml()], { type: "text/html" }), "text/plain": new Blob([$("#awPreview").innerText], { type: "text/plain" }) })]);
      btn.textContent = "Copied";
      track("copy");
    } catch (_e) { btn.textContent = "Copy blocked by the browser"; }
    setTimeout(() => { btn.textContent = label; }, 1600);
  });
  $("#awSample").addEventListener("click", () => {
    box.value = "## Findings from the interviews\n\nCommuters named **three barriers** to buying an e-bike [1, 2]:\n\n1. The upfront price [1]\n2. Fear of theft at stations [3]\n3. Nowhere to charge at home\n\n| Barrier | Mentions |\n|---|---|\n| Price | 9 of 12 |\n| Theft | 7 of 12 |\n\n- Price matters most to *younger* commuters [4].\n- Theft matters most to train users.";
    source = { text: box.value };
    run();
  });
  run();
})();
