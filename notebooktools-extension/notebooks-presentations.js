/* ==========================================================================
   Presentations tab: slide decks being edited in the slide editor, saved on
   this computer (slide-editor/deck-store.js, IndexedDB). Open, rename, delete.
   Nothing here is uploaded.
   ========================================================================== */
window.NotebookToolsPresentations = (() => {
  let viewEl = null;
  let query = "";
  let ctx = null; // { notebooks, authOptions } from the notebooks page
  const imp = { running: false, text: "", done: "" };

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ago = (t) => {
    const s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return "just now";
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} h ago`;
    const d = Math.round(h / 24);
    return d < 30 ? `${d} day${d === 1 ? "" : "s"} ago` : new Date(t).toLocaleDateString();
  };
  const size = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
  const editorUrl = (q) => chrome.runtime.getURL(`slide-editor.html${q ? `?${q}` : ""}`);

  async function render() {
    if (!viewEl) return;
    const store = window.NTDeckStore;
    let list = [];
    try { list = store ? await store.list() : []; } catch (_error) { list = []; }
    const total = list.reduce((n, m) => n + (m.bytes || 0), 0);
    const needle = query.trim().toLowerCase();
    const shown = list.filter((m) => !needle || `${m.title} ${m.source?.title || ""}`.toLowerCase().includes(needle));
    viewEl.innerHTML = `
      <div class="stl-head">
        <div>
          <h1 class="nbx-h1">Presentations <span class="nbx-count">${list.length}</span></h1>
          <p class="stl-sub">Slide decks you're editing, saved on this computer${list.length ? ` · ${size(total)}` : ""}. Nothing is uploaded.</p>
        </div>
        <div class="pres-head-actions">
          <button type="button" class="nbx-bulk-btn" data-pres="import-all"${imp.running ? " disabled" : ""} title="Bring every slide deck from your notebooks into Presentations">${imp.running ? "Importing…" : "Import all from NotebookLM"}</button>
          <button type="button" class="nbx-primary" data-pres="new">Open a deck</button>
        </div>
      </div>
      ${imp.running || imp.done ? `<p class="stl-status pres-import-status" role="status">${esc(imp.running ? imp.text : imp.done)}</p>` : ""}
      ${list.length > 4 ? `<div class="stl-tools"><label class="stl-search"><input type="search" placeholder="Search presentations" value="${esc(query)}" data-pres="search" aria-label="Search presentations"></label></div>` : ""}
      ${list.length ? `<div class="pres-grid">${shown.map((m) => `
        <article class="pres-card" data-id="${esc(m.id)}">
          <button type="button" class="pres-thumb" data-pres="open" title="Open in the slide editor">${m.thumb ? `<img src="${m.thumb}" alt="">` : ""}</button>
          <div class="pres-body">
            <p class="pres-title" title="${esc(m.title)}">${esc(m.title)}</p>
            <p class="pres-meta">${m.slideCount} slide${m.slideCount === 1 ? "" : "s"} · edited ${ago(m.updatedAt)}${m.bytes ? ` · ${size(m.bytes)}` : ""}</p>
            ${m.source?.notebookId ? `<p class="pres-src">From NotebookLM${m.source.title && m.source.title !== m.title ? ` · ${esc(m.source.title)}` : ""}</p>` : ""}
          </div>
          <div class="pres-actions">
            <button type="button" class="pres-btn is-primary" data-pres="open">Open</button>
            <button type="button" class="pres-btn" data-pres="rename">Rename</button>
            <button type="button" class="pres-btn is-danger" data-pres="delete">Delete</button>
          </div>
        </article>`).join("") || '<p class="stl-status">No presentation matches.</p>'}</div>`
        : `<div class="stl-empty"><p>No presentations yet. Open a slide deck from a notebook's Studio panel with <b>Edit</b>, or open a PDF in the slide editor. Your edits are saved here as you go.</p><button type="button" class="nbx-primary" data-pres="new">Open a deck</button></div>`}`;
  }

  /* ---------- Import every slide deck from the notebooks ----------
     Each deck's PDF (or its slide pictures) is saved as a presentation with
     its slides still to read: the text is read when the deck is first opened
     in the slide editor, as with any saved deck. Decks already saved are skipped. */
  const SLIDE_W = 1600;
  const api = () => window.NotebookToolsNotebookLM;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function withAccount(url) {
    const authUser = ctx?.authOptions?.authUser;
    if (authUser === undefined || authUser === null || authUser === "") return url;
    try {
      const u = new URL(url);
      if (/(^|\.)(googleusercontent\.com|google\.com|ggpht\.com)$/i.test(u.hostname) && !u.searchParams.has("authuser")) u.searchParams.set("authuser", authUser);
      return u.toString();
    } catch (_error) { return url; }
  }

  async function download(url, notebookId) {
    let lastError = null;
    for (const attempt of [withAccount(url), url].filter((v, i, a) => a.indexOf(v) === i)) {
      try {
        const res = await fetch(attempt, { credentials: "include" });
        if (res.ok) return await res.blob();
        lastError = new Error(`HTTP ${res.status}`);
      } catch (error) { lastError = error; }
    }
    const viaTab = await chrome.runtime.sendMessage({ type: "notebooktools-fetch-via-notebook-tab", url: withAccount(url), notebookId }).catch(() => null);
    if (viaTab?.ok && viaTab.data) {
      const bytes = Uint8Array.from(atob(viaTab.data), (c) => c.charCodeAt(0));
      return new Blob([bytes], { type: viaTab.type || "application/octet-stream" });
    }
    throw new Error(viaTab?.error || lastError?.message || "Download failed");
  }

  function scaled(source, sw, sh) {
    const h = Math.max(1, Math.round(SLIDE_W * sh / sw));
    const c = document.createElement("canvas");
    c.width = SLIDE_W; c.height = h;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, SLIDE_W, h);
    g.drawImage(source, 0, 0, SLIDE_W, h);
    return c;
  }

  /** Slide canvases (1600 px wide) for one NotebookLM deck: its PDF, else its pictures. */
  async function deckCanvases(deck, notebookId) {
    if (deck.pdfUrl && window.NTPdf) {
      try {
        const blob = await download(deck.pdfUrl, notebookId);
        if (blob.size > 1000) {
          const pdf = await window.NTPdf.openPdfjs(new Uint8Array(await blob.arrayBuffer()));
          const out = [];
          for (let n = 1; n <= pdf.numPages; n += 1) {
            const page = await pdf.getPage(n);
            out.push(await window.NTPdf.renderPage(pdf, n, SLIDE_W / page.getViewport({ scale: 1 }).width));
          }
          pdf.destroy?.();
          if (out.length) return out;
        }
      } catch (_error) { /* fall back to the slide pictures */ }
    }
    const urls = (deck.slides || []).map((x) => x.imageUrl).filter(Boolean);
    if (!urls.length) throw new Error("no download");
    const out = [];
    for (const url of urls) {
      const bitmap = await createImageBitmap(await download(url, notebookId));
      out.push(scaled(bitmap, bitmap.width, bitmap.height));
      bitmap.close?.();
    }
    return out;
  }

  const toBlob = (canvas, type, q) => new Promise((resolve) => canvas.toBlob(resolve, type, q));

  async function saveDeck(deck, nb, canvases) {
    const store = window.NTDeckStore;
    const id = `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const slides = [];
    let bytes = 0;
    for (let i = 0; i < canvases.length; i += 1) {
      const c = canvases[i];
      const original = await toBlob(c, "image/webp", 0.95);
      bytes += original?.size || 0;
      slides.push({ id: `${id}s${i}`, w: c.width, h: c.height, status: "pending", bgMode: "image", bgColor: "#ffffff", notes: "", transition: null, elements: [], original, clean: null, cleanIsOriginal: false });
    }
    const first = canvases[0];
    const t = document.createElement("canvas");
    t.width = 320; t.height = Math.round(320 * first.height / first.width);
    t.getContext("2d").drawImage(first, 0, 0, t.width, t.height);
    const title = (deck.title || "Slide deck").replace(/[<>:"/\\|?*]+/g, "-").slice(0, 90);
    const now = Date.now();
    await store.save({
      id, title, slideCount: slides.length, createdAt: now, updatedAt: now, thumb: t.toDataURL("image/webp", 0.8), bytes,
      source: { notebookId: nb.id, artifactId: deck.id || "", authUser: ctx?.authOptions?.authUser ?? "", title: deck.title || title },
      lang: null
    }, { id, slides });
  }

  async function importAll() {
    if (imp.running) return;
    const store = window.NTDeckStore;
    if (!store || !api()) { imp.done = "Import isn't available here. Reload this page and try again."; return void render(); }
    // The page's current account and notebook list (read now: they load after this tab opens)
    if (ctx?.getAuthOptions) ctx.authOptions = ctx.getAuthOptions() || {};
    let notebooks = ((ctx?.getNotebooks ? ctx.getNotebooks() : ctx?.notebooks) || []).filter((n) => n.id);
    imp.running = true;
    imp.done = "";
    if (!notebooks.length) {
      imp.text = "Loading your notebooks…";
      void render();
      try { notebooks = ((await api().listNotebookLmNotebooks(ctx?.authOptions || {})) || []).filter((n) => n.id); } catch (_error) { notebooks = []; }
    }
    if (!notebooks.length) {
      imp.running = false;
      imp.done = "Couldn't load your notebooks. Check that you're signed in to NotebookLM with the Google account picked above, then try again.";
      return void render();
    }
    imp.text = `Looking for slide decks… 0 of ${notebooks.length} notebooks`;
    void render();
    const found = [];
    let scanned = 0, scanFailed = 0;
    const work = [...notebooks];
    const worker = async () => {
      while (work.length) {
        const nb = work.shift();
        try {
          const records = await api().listNotebookLmArtifactRecords(nb.id, ctx?.authOptions || {});
          records.map((r) => api().parseSlideDeckArtifact(r)).filter(Boolean).forEach((deck) => found.push({ deck, nb }));
        } catch (_error) { scanFailed += 1; }
        scanned += 1;
        imp.text = `Looking for slide decks… ${scanned} of ${notebooks.length} notebooks · ${found.length} found`;
        void render();
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, notebooks.length) }, worker));

    let added = 0, skipped = 0, generating = 0, failed = 0;
    for (let i = 0; i < found.length; i += 1) {
      const { deck, nb } = found[i];
      if (deck.status === "generating") { generating += 1; continue; }
      if (await store.findBySource(nb.id, deck.id || "").catch(() => null)) { skipped += 1; continue; }
      imp.text = `Importing ${i + 1} of ${found.length}: “${deck.title}”`;
      void render();
      try {
        await saveDeck(deck, nb, await deckCanvases(deck, nb.id));
        added += 1;
        void render();
      } catch (_error) { failed += 1; }
      await sleep(150);
    }
    imp.running = false;
    const bits = [`Imported ${added} slide deck${added === 1 ? "" : "s"} from ${notebooks.length} notebooks`];
    if (skipped) bits.push(`${skipped} already here`);
    if (generating) bits.push(`${generating} still generating`);
    if (failed) bits.push(`${failed} couldn't be downloaded (open those from the Studio tab with Edit)`);
    if (scanFailed) bits.push(`${scanFailed} notebook${scanFailed === 1 ? "" : "s"} couldn't be read`);
    imp.done = found.length ? `${bits.join(" · ")}. Text is read when you open a deck.` : `No slide decks found in your ${notebooks.length} notebooks.`;
    void render();
  }

  function bind() {
    viewEl.addEventListener("click", async (event) => {
      const btn = event.target.closest("[data-pres]");
      if (!btn) return;
      const act = btn.dataset.pres;
      const card = btn.closest(".pres-card");
      const id = card?.dataset.id;
      if (act === "new") return void chrome.tabs.create({ url: editorUrl("") });
      if (act === "import-all") return void importAll();
      if (!id) return;
      if (act === "open") return void chrome.tabs.create({ url: editorUrl(`deck=${encodeURIComponent(id)}`) });
      if (act === "rename") {
        const current = card.querySelector(".pres-title")?.textContent || "";
        const name = prompt("Rename presentation", current);
        if (name && name.trim() && name.trim() !== current) { await window.NTDeckStore.rename(id, name.trim()); void render(); }
        return;
      }
      if (act === "delete") {
        const name = card.querySelector(".pres-title")?.textContent || "this presentation";
        if (!confirm(`Delete “${name}” from this computer? Its edits can't be recovered.`)) return;
        await window.NTDeckStore.remove(id);
        void render();
      }
    });
    viewEl.addEventListener("input", (event) => {
      if (event.target.dataset.pres !== "search") return;
      query = event.target.value;
      const pos = event.target.selectionStart;
      void render().then(() => { const input = viewEl.querySelector('[data-pres="search"]'); input?.focus(); input?.setSelectionRange(pos, pos); });
    });
    // Edits saved in the editor show up when you come back to this tab
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !viewEl.hidden) void render(); });
  }

  return {
    open(context) {
      if (context) ctx = context;
      viewEl ||= document.querySelector("#presentationsView");
      if (!viewEl) return;
      if (!viewEl.dataset.bound) { viewEl.dataset.bound = "1"; bind(); }
      viewEl.hidden = false;
      void render();
    },
    close() {
      (viewEl || document.querySelector("#presentationsView"))?.setAttribute("hidden", "");
    }
  };
})();
