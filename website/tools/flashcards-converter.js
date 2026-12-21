/* NotebookLM flashcards CSV → Anki import file or Quizlet paste text.
   Runs in the browser. The page says which target with data-target. */
(() => {
  const { $, esc, fmt, copy, download, readFile } = window.NTTools;
  const app = $("#fcApp");
  if (!app) return;
  const target = app.dataset.target; // "anki" | "quizlet"
  const input = $("#fcInput");
  let cards = [];

  // RFC 4180 reader: quoted fields may hold commas, tabs, quotes and line breaks.
  function parse(text) {
    const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    const firstLine = src.split("\n", 1)[0].replace(/"(?:[^"]|"")*"/g, "");
    const sep = firstLine.includes("\t") ? "\t" : firstLine.includes(";") && !firstLine.includes(",") ? ";" : ",";
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;
    for (let i = 0; i < src.length; i += 1) {
      const c = src[i];
      if (quoted) {
        if (c === '"' && src[i + 1] === '"') { cell += '"'; i += 1; } else if (c === '"') quoted = false; else cell += c;
      } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; } else if (c === sep) { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
  }

  const HEADER = /^(front|back|question|answer|term|definition|prompt|response)s?$/i;
  const oneLine = (s) => s.replace(/\s*\n\s*/g, " ").replace(/\t/g, " ").trim();
  const ankiCell = (s) => esc(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\t/g, " ").replace(/\n/g, "<br>");
  // A field that starts with a quote (or #, in the first field) needs quoting in Anki's text format.
  const ankiField = (s) => { const t = ankiCell(s); return /^[#"]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

  function run() {
    const rows = parse(input.value);
    const header = rows.length && rows[0].filter(Boolean).length > 1 && rows[0].every((c) => !c || HEADER.test(c));
    const body = header ? rows.slice(1) : rows;
    const swap = $("#fcSwap").checked;
    cards = body.filter((r) => r[0] && r[1]).map((r) => (swap ? [r[1], r[0]] : [r[0], r[1]]));
    const skipped = body.length - cards.length;
    $("#fcStats").textContent = cards.length
      ? `${fmt(cards.length)} card${cards.length === 1 ? "" : "s"} ready${skipped ? `, ${fmt(skipped)} row${skipped === 1 ? "" : "s"} skipped (needs two columns)` : ""}`
      : rows.length ? "No cards found. The file needs two columns: front and back." : "";
    $("#fcPreview").innerHTML = cards.length
      ? `<table class="post-table fc-table"><thead><tr><th>${target === "anki" ? "Front" : "Term"}</th><th>${target === "anki" ? "Back" : "Definition"}</th></tr></thead><tbody>${cards.slice(0, 6).map((c) => `<tr><td>${esc(c[0])}</td><td>${esc(c[1])}</td></tr>`).join("")}</tbody></table>${cards.length > 6 ? `<p class="tool-stats">First 6 of ${fmt(cards.length)} cards</p>` : ""}`
      : '<p class="tool-empty">Your cards appear here.</p>';
    app.querySelectorAll("[data-needs-cards]").forEach((b) => { b.disabled = !cards.length; });
  }

  function ankiText() {
    const deck = oneLine($("#fcDeck").value) || "NotebookLM flashcards";
    const tags = $("#fcTags").value.trim().split(/[\s,]+/).filter(Boolean).join(" ");
    return `#separator:tab\n#html:true\n#notetype:Basic\n#deck:${deck}\n${tags ? `#tags:${tags}\n` : ""}${cards.map((c) => `${ankiField(c[0])}\t${ankiField(c[1])}`).join("\n")}\n`;
  }
  const quizletText = () => cards.map((c) => `${oneLine(c[0])}\t${oneLine(c[1])}`).join("\n");
  const track = (name) => { try { window.piqo?.(name, { target, cards: cards.length }); } catch (_e) { /* analytics never breaks the tool */ } };

  input.addEventListener("input", run);
  $("#fcSwap").addEventListener("change", run);
  $("#fcOpen").addEventListener("click", () => $("#fcFile").click());
  async function open(file) {
    if (!file) return;
    if ($("#fcDeck") && !$("#fcDeck").value) $("#fcDeck").value = file.name.replace(/\.[^.]+$/, "");
    input.value = await readFile(file);
    run();
  }
  $("#fcFile").addEventListener("change", (e) => { open(e.target.files[0]); e.target.value = ""; });
  input.addEventListener("dragover", (e) => e.preventDefault());
  input.addEventListener("drop", (e) => { if (e.dataTransfer?.files?.length) { e.preventDefault(); open(e.dataTransfer.files[0]); } });
  $("#fcSample").addEventListener("click", () => {
    input.value = 'Front,Back\n"What does the mitochondrion produce?","ATP, the cell\'s main energy carrier"\n"Where does glycolysis happen?","In the cytoplasm"\n"Name the three stages of cellular respiration","1. Glycolysis\n2. Krebs cycle\n3. Electron transport chain"\n';
    run();
  });
  $("#fcAnki")?.addEventListener("click", () => {
    const name = (oneLine($("#fcDeck").value) || "notebooklm-flashcards").replace(/[<>:"/\\|?*]+/g, "-");
    download(`${name} (Anki).txt`, ankiText());
    track("Flashcards converted");
  });
  $("#fcQuizlet")?.addEventListener("click", (e) => { copy(quizletText(), e.currentTarget); track("Flashcards converted"); });
  $("#fcQuizletFile")?.addEventListener("click", () => { download("notebooklm-flashcards (Quizlet).txt", quizletText()); track("Flashcards converted"); });
  run();
})();
