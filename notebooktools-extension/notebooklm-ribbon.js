/* ==========================================================================
   NotebookTools ribbon inside a Gemini Notebook notebook, between the page
   header and the Sources / Chat / Studio panels. It is split into three bars,
   each sitting right above the panel its tools belong to. When the panels
   can't be matched (narrow window, unusual layout) it falls back to one bar.
   ========================================================================== */
(function () {
  "use strict";

  const RIBBON_ID = "notebooktools-ribbon";
  const COLLAPSE_KEY = "notebooktoolsRibbonCollapsed";
  const store = window.NotebookToolsNotebookFolders;
  // Translate by English text (i18n.js); falls back to English
  const T = (text, subs) => (window.NotebookToolsI18n ? window.NotebookToolsI18n.tr(text, subs) : String(text).replace(/\{(\w+)\}/g, (m, k) => subs?.[k] ?? m));
  let renderTimer = 0;
  let lastUrl = location.href;
  let collapsed = false;
  let sizedRow = null;

  const I = {
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3-8.7 8.7-8.3-8.3Z"/><circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none"/>',
    star: '<path d="M12 3.5l2.55 5.17 5.7.83-4.12 4.02.97 5.67L12 16.9l-5.1 2.69.97-5.67-4.12-4.02 5.7-.83L12 3.5Z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
    tabs: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M8 6V4h8v2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
    studio: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.5v7M13.5 17h7"/>',
    camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.5"/>',
    slash: '<path d="M15 4 9 20"/>',
    grid: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9.5 9.5v10"/>',
    doc: '<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M9.5 12.5h6M9.5 16h6"/>',
    carousel: '<rect x="6.5" y="4.5" width="11" height="15" rx="2"/><path d="M3.5 7v10M20.5 7v10"/>',
    chevron: '<path d="m6 15 6-6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    queue: '<path d="M4 6h11M4 12h11M4 18h7"/><path d="M17 15l4 3-4 3z" fill="currentColor"/>',
    cards: '<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/><path d="M7 12h5M7 15.5h3"/>',
    caret: '<path d="m7 10 5 5 5-5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.4"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/>',
    key: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M7.5 14h9"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    tour: '<path d="M12 3l2.2 5.6L20 9.3l-4.4 3.9 1.3 5.8L12 16l-4.9 3 1.3-5.8L4 9.3l5.8-.7Z"/>'
  };

  // Keyboard shortcuts on the notebook page (shown in tooltips and the NotebookTools menu)
  const SHORTCUTS = { export: "Alt+Shift+E", queue: "Alt+Shift+Q", hub: "Alt+Shift+N" };
  const TOUR_KEY = "notebooktoolsRibbonTourDone";

  function icon(name, size = 16) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name]}</svg>`;
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  function notebookId() {
    return location.pathname.match(/\/notebook\/([^/?#]+)/i)?.[1] || "";
  }

  function isNotebookPage() {
    return Boolean(notebookId());
  }

  function send(message) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage(message, (response) => {
          void chrome.runtime.lastError;
          resolve(response || null);
        });
      } catch (_error) {
        resolve(null);
      }
    });
  }

  function toast(message, isError = false) {
    document.querySelector(".ntr-toast")?.remove();
    const node = document.createElement("div");
    node.className = `ntr-toast${isError ? " is-error" : ""}${isDarkPage() ? " is-dark" : ""}`;
    node.textContent = message;
    document.body.append(node);
    window.setTimeout(() => node.remove(), 2600);
  }

  /* ---------- Theme: follow the page ---------- */
  function luminance(color) {
    const m = String(color).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(",").map((v) => parseFloat(v));
    if (a === 0) return null;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  function isDarkPage() {
    for (const node of [document.body, document.documentElement, document.querySelector("main")]) {
      if (!node) continue;
      const lum = luminance(getComputedStyle(node).backgroundColor);
      if (lum !== null) return lum < 0.45;
    }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches || false;
  }

  /* ---------- Where the ribbon goes ---------- */
  function findChatInput() {
    return document.querySelector(
      "textarea[placeholder*='Ask'], textarea[aria-label='Query box'], textarea[aria-label*='Query'], textarea[placeholder*='question'], textarea[placeholder*='Start typing']"
    );
  }

  // The lowest ancestor of the chat box that spans (almost) the full width is
  // the row holding Sources, Chat and Studio. The ribbon goes right above it.
  function findPanelRow() {
    const input = findChatInput();
    if (!input) return null;
    const minWidth = window.innerWidth * 0.82;
    let node = input.parentElement;
    while (node && node !== document.body) {
      const rect = node.getBoundingClientRect();
      if (rect.width >= minWidth && rect.top > 24 && node.parentElement) {
        return node;
      }
      node = node.parentElement;
    }
    return null;
  }

  function fitRow(row, ribbon) {
    if (sizedRow && sizedRow !== row) {
      sizedRow.style.removeProperty("height");
      sizedRow.style.removeProperty("min-height");
    }
    sizedRow = row;
    row.style.removeProperty("height");
    const overflow = document.documentElement.scrollHeight - window.innerHeight;
    if (overflow > 0 && overflow <= ribbon.offsetHeight + 24) {
      row.style.setProperty("min-height", "0");
      row.style.setProperty("height", `${Math.max(240, row.getBoundingClientRect().height - overflow)}px`);
    }
  }

  // Shrink in steps until everything fits: group names, tighter spacing,
  // secondary labels, the ▾ carets, smaller buttons, and only then (long
  // translations on narrow windows) icons without names.
  const FIT_LEVELS = ["fit-1", "fit-tight", "fit-2", "fit-3", "fit-4", "fit-5"];

  function fitRibbon(ribbon) {
    if (!ribbon) return;
    const segs = [...ribbon.querySelectorAll(".ntr-seg")];
    segs.forEach((seg) => seg.classList.remove(...FIT_LEVELS));
    if (ribbon.classList.contains("is-split")) {
      // Each bar shrinks on its own to fit the panel below it.
      for (const seg of segs) {
        for (const level of FIT_LEVELS) {
          if (seg.scrollWidth <= seg.clientWidth + 1) break;
          seg.classList.add(level);
        }
      }
      return;
    }
    for (const level of FIT_LEVELS) {
      if (ribbon.scrollWidth <= ribbon.clientWidth + 1) return;
      segs.forEach((seg) => seg.classList.add(level));
    }
  }

  /* ---------- Three bars above the three panels ---------- */
  // The panels are the children of the panel row: Sources, Chat (holds the
  // chat box) and Studio. Thin children such as resize handles are skipped.
  function findColumns(row) {
    const input = findChatInput();
    let chat = input;
    while (chat && chat.parentElement !== row) chat = chat.parentElement;
    if (!chat) return null;
    const kids = [...row.children].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 120;
    });
    const i = kids.indexOf(chat);
    if (i < 1 || i > kids.length - 2) return null;
    return { sources: kids[i - 1], chat, studio: kids[i + 1] };
  }

  function layoutSegments(ribbon, row) {
    const cols = row && findColumns(row);
    const segs = {
      sources: ribbon.querySelector('[data-seg="sources"]'),
      chat: ribbon.querySelector('[data-seg="chat"]'),
      studio: ribbon.querySelector('[data-seg="studio"]')
    };
    if (!cols || window.innerWidth < 900) {
      ribbon.classList.remove("is-split");
      Object.values(segs).forEach((seg) => {
        seg?.style.removeProperty("left");
        seg?.style.removeProperty("width");
      });
      return;
    }
    ribbon.classList.add("is-split");
    const origin = ribbon.getBoundingClientRect().left;
    for (const [name, col] of Object.entries(cols)) {
      const r = col.getBoundingClientRect();
      const seg = segs[name];
      if (!seg) continue;
      seg.style.left = `${Math.round(r.left - origin)}px`;
      seg.style.width = `${Math.max(48, Math.round(r.width))}px`;
    }
  }

  /* ---------- Organize (folders, tags, favorite) ---------- */
  async function organizeState() {
    if (!store) return { folder: "", tags: [], favorite: false, folders: [], allTags: [] };
    const state = await store.getState();
    const id = notebookId();
    return {
      folder: state.assignments[id] || "",
      tags: Array.isArray(state.tagAssignments[id]) ? state.tagAssignments[id] : [],
      favorite: state.favorites.includes(id),
      folders: state.folders,
      allTags: state.tags
    };
  }


  async function renderOrganize(ribbon) {
    const slot = ribbon.querySelector("[data-ntr-organize]");
    if (!slot) return;
    const s = await organizeState();
    slot.innerHTML = `
      <button type="button" class="ntr-btn ntr-chip" data-ntr="folder" title="${esc(T("Move this notebook to a folder"))}" aria-label="${esc(T("Folder: {name}. Move this notebook to a folder", { name: s.folder || T("none") }))}">${icon("folder")}<span class="ntr-label">${esc(s.folder || T("Folder"))}</span>${icon("caret", 13)}</button>
      <button type="button" class="ntr-btn ntr-chip" data-ntr="tags" title="${esc(T("Tag this notebook"))}" aria-label="${esc(T("Tags: {names}. Tag this notebook", { names: s.tags.join(", ") || T("none") }))}">${icon("tag")}<span class="ntr-label">${s.tags.length ? esc(s.tags.slice(0, 2).join(", ")) + (s.tags.length > 2 ? ` +${s.tags.length - 2}` : "") : esc(T("Tags"))}</span>${icon("caret", 13)}</button>
      <button type="button" class="ntr-btn ntr-icon${s.favorite ? " is-on" : ""}" data-ntr="favorite" title="${esc(s.favorite ? T("Remove from favorites") : T("Add to favorites"))}" aria-label="${esc(T("Favorite"))}" aria-pressed="${s.favorite}">${icon("star")}</button>`;
    fitRibbon(ribbon);
  }

  /* ---------- Menus ---------- */
  function closeMenu() {
    document.querySelector(".ntr-menu:not(.ntr-sf-menu)")?.remove();
  }

  // One NotebookTools dropdown open at a time: close when another one opens
  document.addEventListener("notebooktools-dropdown-open", (event) => { if (event.detail !== "ribbon") closeMenu(); });

  function openMenu(anchor, html, onClick) {
    document.dispatchEvent(new CustomEvent("notebooktools-dropdown-open", { detail: "ribbon" }));
    closeMenu();
    const menu = document.createElement("div");
    menu.className = `ntr-menu${isDarkPage() ? " is-dark" : ""}`;
    menu.setAttribute("role", "menu");
    menu.innerHTML = html;
    menu.querySelectorAll(".ntr-menu-item").forEach((el) => el.setAttribute("role", "menuitem"));
    document.body.append(menu);
    const rect = anchor.getBoundingClientRect();
    const width = menu.offsetWidth;
    menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
    menu.style.top = `${rect.bottom + 6}px`;
    menu.addEventListener("click", (event) => {
      event.stopPropagation();
      const item = event.target.closest("[data-value]");
      if (item) onClick(item.dataset.value, menu);
    });
    const input = menu.querySelector("input");
    input?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && input.value.trim()) onClick(`new:${input.value.trim()}`, menu);
      if (event.key === "Escape") closeMenu();
    });
    return menu;
  }

  async function folderMenu(anchor, ribbon) {
    const s = await organizeState();
    const items = ["", ...s.folders]
      .map((f) => `<button type="button" class="ntr-menu-item${s.folder === f ? " is-active" : ""}" data-value="${esc(f)}">${icon(f ? "folder" : "list", 15)}<span>${esc(f || T("Unfiled"))}</span></button>`)
      .join("");
    openMenu(anchor, `<p class="ntr-menu-title">${esc(T("Move to folder"))}</p>${items}<div class="ntr-menu-new"><input type="text" placeholder="${esc(T("New folder…"))}" maxlength="40"></div>`, async (value) => {
      let folder = value;
      if (value.startsWith("new:")) {
        folder = value.slice(4);
        await store.addFolder(folder);
      }
      await store.setNotebookFolder(notebookId(), folder);
      closeMenu();
      toast(folder ? T("Moved to {folder}", { folder }) : T("Moved to Unfiled"));
      renderOrganize(ribbon);
    });
  }

  async function tagMenu(anchor, ribbon) {
    const s = await organizeState();
    const items = s.allTags.length
      ? s.allTags.map((t) => `<button type="button" class="ntr-menu-item${s.tags.includes(t) ? " is-active" : ""}" data-value="${esc(t)}">${icon("tag", 15)}<span>${esc(t)}</span>${s.tags.includes(t) ? '<b class="ntr-check">✓</b>' : ""}</button>`).join("")
      : `<p class="ntr-menu-empty">${esc(T("No tags yet"))}</p>`;
    openMenu(anchor, `<p class="ntr-menu-title">${esc(T("Tags"))}</p>${items}<div class="ntr-menu-new"><input type="text" placeholder="${esc(T("New tag…"))}" maxlength="32"></div>`, async (value) => {
      let tag = value;
      if (value.startsWith("new:")) {
        tag = value.slice(4);
        await store.addTag(tag);
      }
      await store.toggleNotebookTag(notebookId(), tag);
      await renderOrganize(ribbon);
      tagMenu(ribbon.querySelector('[data-ntr="tags"]') || anchor, ribbon);
    });
  }

  // What the chat holds right now, so menu items can be greyed out before a click
  function chatState() {
    try {
      const payload = window.NotebookToolsNotebookLmChatExtract?.extractNotebookLmChat?.();
      const messages = payload?.messages || [];
      return { any: messages.length > 0, answer: messages.some((m) => m.role && m.role !== "You") };
    } catch {
      return { any: false, answer: false };
    }
  }

  function menuItem(value, ic, label, { note = "", disabled = false, why = "" } = {}) {
    const small = disabled ? "" : note;
    return `<button type="button" class="ntr-menu-item" data-value="${esc(value)}"${disabled ? ` disabled aria-disabled="true" title="${esc(why)}"` : ""}>${icon(ic, 15)}<span>${esc(label)}${small ? `<small>${esc(small)}</small>` : ""}</span></button>`;
  }

  function exportMenu(anchor) {
    const formats = window.NotebookToolsChatExport?.listFormats?.() || [];
    const chat = chatState();
    const noAnswer = { disabled: !chat.answer, why: T("No answer yet. Ask a question in the chat first.") };
    const noChat = { disabled: !chat.any, why: T("No chat yet. Ask a question in the chat first.") };
    const answer = [
      ["answer:pdf", "doc", T("PDF (print-ready)")],
      ["answer:word", "doc", "Word (.doc)"],
      ["answer:markdown", "copy", "Markdown"],
      ["answer:cite", "copy", T("Copy with citations")]
    ].map(([v, ic, label]) => menuItem(v, ic, label, noAnswer)).join("");
    const items = menuItem("copy-chat", "copy", T("Copy chat as Markdown"), noChat)
      + formats.map((f) => menuItem(f.id, "download", T(f.label), noChat)).join("");
    const whole = menuItem("notebook:zip", "download", T("Sources and notes (ZIP)"));
    const why = (state) => (state.disabled ? `<p class="ntr-menu-why">${esc(state.why)}</p>` : "");
    openMenu(anchor, `<p class="ntr-menu-title">${esc(T("Last answer"))}</p>${why(noAnswer)}${answer}<p class="ntr-menu-title">${esc(T("Whole chat"))}</p>${why(noChat)}${items}<p class="ntr-menu-title">${esc(T("Whole notebook"))}</p>${whole}`, async (formatId) => {
      closeMenu();
      try {
        if (formatId === "copy-chat") return copyChat();
        if (formatId === "notebook:zip") {
          return void window.NotebookToolsNotebookExport?.openDialog([{ id: notebookId(), title: notebookTitle() }]);
        }
        // Answers and whole-chat exports: 5 free a day
        if (window.NotebookToolsPlan && !(await window.NotebookToolsPlan.use("chat-export"))) return;
        if (formatId === "answer:cite") {
          if (!window.NotebookToolsAnswerExport?.copyWithCitations) throw new Error(T("Export is still loading. Try again in a moment."));
          return toast(await window.NotebookToolsAnswerExport.copyWithCitations());
        }
        if (formatId.startsWith("answer:")) {
          if (!window.NotebookToolsAnswerExport) throw new Error(T("Export is still loading. Try again in a moment."));
          return toast(await window.NotebookToolsAnswerExport.exportLastAnswer(formatId.slice(7)));
        }
        const payload = window.NotebookToolsNotebookLmChatExtract.extractNotebookLmChat();
        const result = await window.NotebookToolsChatExport.exportConversation(payload, formatId);
        toast(result?.openedPrintDialog ? T("PDF view opened. Choose Save as PDF.") : T("Exported {file}", { file: result?.filename || T("chat") }));
      } catch (error) {
        toast(error.message || T("Export failed."), true);
      }
    });
  }

  function notebookTitle() {
    return (document.title || "").replace(/\s*[-–|]\s*(NotebookLM|Gemini Notebook).*$/i, "").trim() || T("This notebook");
  }

  // NotebookTools: one home for the items that aren't about one panel
  async function toolsMenu(anchor, ribbon) {
    const pro = window.NotebookToolsPlan ? await window.NotebookToolsPlan.isPro().catch(() => false) : false;
    const sc = (k) => (SHORTCUTS[k] ? `<kbd class="ntr-kbd">${SHORTCUTS[k]}</kbd>` : "");
    const row = (value, ic, label, note = "", key = "") =>
      `<button type="button" class="ntr-menu-item" data-value="${value}">${icon(ic, 15)}<span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ""}</span>${sc(key)}</button>`;
    openMenu(anchor, `<p class="ntr-menu-title">NotebookTools</p>
      ${row("hub", "grid", T("All notebooks"), T("Folders, tags and search in a table"), "hub")}
      ${row("manage-prompts", "slash", T("Manage my prompts"))}
      ${row("settings", "gear", T("Settings"))}
      ${row("account", "user", pro ? T("Account · Pro") : T("Account · Free"), pro ? T("Pro is active on this browser") : T("Sign in, or upgrade to Pro"))}
      <div class="ntr-menu-sep"></div>
      ${row("labels", "chevron", collapsed ? T("Show button names") : T("Hide button names"))}
      ${row("shortcuts", "key", T("Keyboard shortcuts"))}
      ${row("tour", "tour", T("Show the tour again"))}
      ${row("help", "help", T("Help and support"))}
      ${row("report", "doc", T("Report a problem"), T("Emails us with your version and this page"))}`, (value) => {
      closeMenu();
      switch (value) {
        case "hub": return handle("hub", anchor, ribbon);
        case "manage-prompts": return openHub("prompts");
        case "settings": send({ type: "notebooktools-ribbon-open-panel", query: "settings=1" }); return;
        case "account": send({ type: "notebooktools-ribbon-open-panel", query: "account=1" }); return;
        case "labels": return toggleLabels(ribbon);
        case "shortcuts": return showShortcuts(anchor);
        case "tour": return startTour(ribbon, true);
        case "help": window.open("https://www.notebooktools.com/support", "_blank", "noopener"); return;
        case "report": return reportProblem();
        default:
      }
    });
  }

  // Opens the user's mail app with what we need to help: version, page, browser
  function reportProblem() {
    const version = chrome.runtime.getManifest().version;
    const body = `What happened?\n\n\nWhat did you expect?\n\n\n---\nNotebookTools ${version}\nPage: ${location.origin}${location.pathname}\nBrowser: ${navigator.userAgent}`;
    window.open(`mailto:rafeequemavoor@gmail.com?subject=${encodeURIComponent(`NotebookTools ${version}: problem report`)}&body=${encodeURIComponent(body)}`, "_blank");
  }

  function showShortcuts(anchor) {
    const line = (label, key) => `<div class="ntr-menu-item is-static"><span>${esc(label)}</span><kbd class="ntr-kbd">${key}</kbd></div>`;
    openMenu(anchor, `<p class="ntr-menu-title">${esc(T("Keyboard shortcuts"))}</p>${line(T("Export"), SHORTCUTS.export)}${line(T("Prompt queue"), SHORTCUTS.queue)}${line(T("All notebooks"), SHORTCUTS.hub)}${line(T("Insert a prompt"), esc(T("/ in the chat box")))}${line(T("Close any menu or panel"), "Esc")}`, () => closeMenu());
  }

  function openHub(view) {
    send({ type: "notebooktools-ribbon-open-hub", ...(view ? { view } : {}) });
    toast(view === "prompts" ? T("Your prompts opened in a new tab.") : T("All notebooks opened in a new tab."));
  }

  function toggleLabels(ribbon) {
    collapsed = !collapsed;
    chrome.storage.local.set({ [COLLAPSE_KEY]: collapsed });
    ribbon.classList.toggle("is-collapsed", collapsed);
    fitRibbon(ribbon);
    fitRow(sizedRow || findPanelRow(), ribbon);
  }

  // Create: things NotebookTools makes from this notebook. Each item runs the
  // same action (and Pro check) its old button did.
  async function createMenu(anchor, ribbon) {
    const pro = window.NotebookToolsPlan ? await window.NotebookToolsPlan.isPro().catch(() => false) : true;
    const items = [
      ["blog", "doc", T("Blog post"), T("with slide images")],
      ["carousel", "carousel", T("Carousel"), T("from a slide deck")],
      ["snapdoc", "camera", T("Snapshots"), T("capture, review, write")],
      ["editdeck", "studio", T("Edit a slide deck"), T("editable text, PowerPoint")],
      ["editinfographic", "studio", T("Edit an infographic"), T("editable text, PNG")],
      ["study", "cards", T("Export flashcards & quizzes"), T("Anki, Quizlet, Kahoot, print")]
    ].map(([value, ic, label, hint]) => `<button type="button" class="ntr-menu-item" data-value="${value}">${icon(ic, 15)}<span>${esc(label)} <small class="ntr-menu-hint">${esc(hint)}</small></span>${!pro && PRO_ACTIONS[value] ? '<span class="ntr-pro">Pro</span>' : ""}</button>`).join("");
    openMenu(anchor, `<p class="ntr-menu-title">${esc(T("Create from this notebook"))}</p>${items}`, (value) => {
      closeMenu();
      handle(value, anchor, ribbon);
    });
  }

  /* ---------- Actions ---------- */
  async function copyChat() {
    try {
      const payload = window.NotebookToolsNotebookLmChatExtract.extractNotebookLmChat();
      const text = payload?.markdown || payload?.plainText;
      if (!text) throw new Error(T("No chat messages to copy yet."));
      await navigator.clipboard.writeText(text);
      toast((payload.messages?.length || 1) === 1 ? T("Copied 1 message as Markdown") : T("Copied {n} messages as Markdown", { n: payload.messages.length }));
    } catch (error) {
      toast(error.message || T("Could not copy the chat."), true);
    }
  }

  const CUSTOM_PROMPTS_KEY = "notebooktoolsCustomPrompts";
  const setChatText = (input, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };

  // Prompts: insert one with /, save what's in the chat box as your own, or
  // manage your prompts in the notebooks dashboard. Your prompts come first in
  // the / menu (notebooklm-prompt-slash.js reads the same storage key).
  function promptsMenu(anchor) {
    const input = findChatInput();
    const text = (input?.value || "").trim();
    const canSave = Boolean(text) && !text.startsWith("/");
    const item = (value, ic, label, note = "") =>
      `<button type="button" class="ntr-menu-item${value === "save" && !canSave ? " is-quiet" : ""}" data-value="${value}">${icon(ic, 15)}<span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ""}</span></button>`;
    openMenu(anchor, `<p class="ntr-menu-title">${esc(T("Prompts"))}</p>${item("insert", "copy", T("Insert a prompt"), T("Type / in the chat box"))}${item("save", "plus", T("Save chat box text as a prompt"), canSave ? "" : T("Write a prompt in the chat box first"))}${item("queue", "queue", T("Prompt queue"), `${T("Run several prompts in a row")} · ${SHORTCUTS.queue}`)}${item("manage", "grid", T("Manage my prompts"), T("Opens in a new tab"))}`, async (value) => {
      closeMenu();
      if (value === "queue") return openQueue();
      if (window.NotebookToolsPlan && !(await window.NotebookToolsPlan.can("prompt-library"))) return window.NotebookToolsPlan.showUpgrade("prompt-library");
      if (value === "insert") return insertPrompt();
      if (value === "save") return saveChatPrompt();
      if (value === "manage") return openHub("prompts");
    });
  }

  // Free: flashcards and quizzes out to Anki, Quizlet, Kahoot and more (study-export.js)
  function openStudyExport() {
    if (!window.NotebookToolsStudyExport) return toast(T("Flashcard export is still loading. Try again in a moment."), true);
    const title = (document.title || "").replace(/\s*[-–|]\s*(NotebookLM|Gemini Notebook).*$/i, "").trim();
    window.NotebookToolsStudyExport.open({ notebookId: notebookId(), notebookTitle: title || T("This notebook") }).catch((error) => toast(error.message || T("Couldn't open flashcard export."), true));
  }

  function openQueue() {
    if (!window.NotebookToolsPromptQueue) return toast(T("Prompt queue is still loading. Try again in a moment."), true);
    window.NotebookToolsPromptQueue.open();
  }

  function insertPrompt() {
    const input = findChatInput();
    if (!input) return toast(T("Chat box not found."), true);
    input.focus();
    if (input.value.trim() && !input.value.startsWith("/")) return toast(T("Clear the chat box to pick a prompt, or save this text as a prompt."));
    if (!input.value.startsWith("/")) setChatText(input, "/");
  }

  async function saveChatPrompt() {
    const input = findChatInput();
    const text = (input?.value || "").trim();
    if (!text || text.startsWith("/")) return toast(T("Write or paste a prompt in the chat box first."), true);
    const suggested = text.split(/\n/)[0].replace(/\s+/g, " ").slice(0, 60);
    const title = window.prompt(T("Name this prompt"), suggested);
    if (title === null) return;
    try {
      const stored = await chrome.storage.local.get(CUSTOM_PROMPTS_KEY);
      const items = Array.isArray(stored[CUSTOM_PROMPTS_KEY]) ? stored[CUSTOM_PROMPTS_KEY] : [];
      const now = Date.now();
      items.unshift({ id: `custom-${now}-${Math.random().toString(36).slice(2, 8)}`, title: title.trim() || suggested || T("Untitled prompt"), prompt: text, type: "text", createdAt: now, updatedAt: now });
      await chrome.storage.local.set({ [CUSTOM_PROMPTS_KEY]: items });
      toast(T("Saved \"{name}\". Type / to use it in any notebook.", { name: title.trim() || suggested }));
    } catch (error) {
      toast(error.message || T("Could not save the prompt."), true);
    }
  }

  // The Blog and Snapshot workflows keep their own menus. Their original
  // buttons stay hidden; we park them under the ribbon button that was
  // clicked so their menus open right below it.
  function clickWorkflow(selector, name, from) {
    const button = document.querySelector(selector);
    if (!button) return toast(T("{name} is still loading. Try again in a moment.", { name }), true);
    const rect = from.getBoundingClientRect();
    const root = document.documentElement.style;
    root.setProperty("--ntr-anchor-top", `${Math.round(rect.bottom - 2)}px`);
    root.setProperty("--ntr-anchor-left", `${Math.round(rect.right - 2)}px`);
    window.requestAnimationFrame(() => button.click());
  }

  // Ribbon actions that need Pro (feature keys from plan-gate.js). Others are free.
  const PRO_ACTIONS = {
    folder: "organize",
    tags: "organize",
    favorite: "organize",
    "manage-sources": "manage-sources",
    "studio-files": "studio-files",
    blog: "blog-maker",
    carousel: "carousel-maker",
    snapdoc: "snapshots",
    hub: "notebooks-hub",
  };

  async function handle(action, button, ribbon) {
    const proKey = PRO_ACTIONS[action];
    // Opening the source manager or a maker uses one free run; other keys only check
    const countsOnOpen = ["manage-sources", "blog-maker", "carousel-maker"].includes(proKey);
    if (proKey && window.NotebookToolsPlan && !(await (countsOnOpen ? window.NotebookToolsPlan.use(proKey, { silent: true }) : window.NotebookToolsPlan.can(proKey)))) {
      window.NotebookToolsPlan.showUpgrade(proKey);
      return;
    }
    switch (action) {
      case "folder": return folderMenu(button, ribbon);
      case "tags": return tagMenu(button, ribbon);
      case "favorite":
        await store.toggleFavorite(notebookId());
        return renderOrganize(ribbon);
      case "copy": return copyChat();
      case "export": return exportMenu(button);
      case "add-links": return send({ type: "notebooktools-ribbon-open-panel", query: "panel=bulk" });
      case "from-tabs": return send({ type: "notebooktools-ribbon-open-panel", query: "panel=bulk&tabs=1" });
      case "manage-sources":
        if (!window.NotebookToolsSourcesModal) return toast(T("{name} is still loading. Try again in a moment.", { name: T("Manage") }), true);
        return window.NotebookToolsSourcesModal.open(notebookId());
      case "studio-files":
        if (!window.NotebookToolsStudioModal) return toast(T("{name} is still loading. Try again in a moment.", { name: T("Files") }), true);
        return window.NotebookToolsStudioModal.open(notebookId());
      case "create": return createMenu(button, ribbon);
      case "blog": return clickWorkflow(".notebooktools-blog-workflow-btn", T("Blog post"), button);
      case "editdeck":
        return window.NotebookToolsStudioModal?.open(notebookId(), { type: "Slide deck" });
      case "editinfographic":
        return window.NotebookToolsStudioModal?.open(notebookId(), { type: "Infographic" });
      case "carousel":
        if (!window.NotebookToolsCarousel) return toast(T("{name} is still loading. Try again in a moment.", { name: T("Carousel") }), true);
        return window.NotebookToolsCarousel.open(notebookId());
      case "snapdoc": return clickWorkflow(".notebooktools-snapshot-workflow-btn", T("Snapshots"), button);
      case "prompts": return promptsMenu(button);
      case "queue": return openQueue();
      case "study": return openStudyExport();
      case "hub": return openHub();
      case "tools": return toolsMenu(button, ribbon);
      default:
    }
  }

  /* ---------- Build ---------- */
  function btn(action, iconName, label, title, extra = "", caret = false) {
    return `<button type="button" class="ntr-btn${extra}${caret ? " has-caret" : ""}" data-ntr="${action}" title="${esc(title || label)}" aria-label="${esc(label)}"${caret ? ' aria-haspopup="menu"' : ""}>${icon(iconName)}<span class="ntr-label">${esc(label)}</span>${caret ? icon("caret", 13) : ""}</button>`;
  }

  function buildRibbon() {
    const ribbon = document.createElement("div");
    ribbon.id = RIBBON_ID;
    ribbon.className = `ntr${isDarkPage() ? " is-dark" : ""}${collapsed ? " is-collapsed" : ""}`;
    ribbon.setAttribute("role", "toolbar");
    ribbon.setAttribute("aria-label", "NotebookTools");
    ribbon.innerHTML = `
      <div class="ntr-seg" data-seg="sources" role="group" aria-label="${esc(T("Sources tools"))}">
        <div class="ntr-group" data-group="Sources"><div class="ntr-items">
          ${btn("manage-sources", "list", T("Manage"), T("Manage sources: search, filter, find duplicates, re-sync and delete"))}
        </div></div>
      </div>
      <div class="ntr-seg" data-seg="chat" role="group" aria-label="${esc(T("Notebook and chat tools"))}">
        <div class="ntr-group" data-group="Notebook"><div class="ntr-items" data-ntr-organize></div></div>
        <div class="ntr-spacer"></div>
        <div class="ntr-end" data-group="Chat">
          ${btn("prompts", "slash", T("Prompts"), T("Insert or save a prompt, or run a prompt queue (type / in the chat box)"), " ntr-pill", true)}
          ${btn("export", "download", T("Export"), `${T("Export the last answer, the whole chat or the notebook")} (${SHORTCUTS.export})`, "", true)}
          <button type="button" class="ntr-btn ntr-brandbtn has-caret" data-ntr="tools" title="${esc(T("NotebookTools: all notebooks, my prompts, settings, shortcuts and help"))}" aria-label="${esc(T("NotebookTools menu"))}" aria-haspopup="menu"><img src="${chrome.runtime.getURL("icons/icon48.png")}" alt="" width="16" height="16"><span class="ntr-label">NotebookTools</span>${icon("caret", 13)}</button>
        </div>
      </div>
      <div class="ntr-seg" data-seg="studio" role="group" aria-label="${esc(T("Studio tools"))}">
        <div class="ntr-group" data-group="Studio"><div class="ntr-items">
          ${btn("studio-files", "studio", T("Files"), T("Studio files: search, open, download and delete"))}
          ${btn("create", "plus", T("Create"), T("Blog post, carousel, snapshots, slide or infographic editing, flashcard export"), "", true)}
        </div></div>
        <div class="ntr-group" data-group="Filter"><div class="ntr-items" data-ntr-studiofilter></div></div>
      </div>`;

    ribbon.addEventListener("click", (event) => {
      const button = event.target.closest("[data-ntr]");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      handle(button.dataset.ntr, button, ribbon);
    });
    return ribbon;
  }

  function mount() {
    const existing = document.getElementById(RIBBON_ID);
    if (!isNotebookPage()) {
      existing?.remove();
      document.documentElement.classList.remove("ntr-on");
      return;
    }
    const row = findPanelRow();
    if (!row) return;
    if (existing && existing.nextElementSibling === row) {
      existing.classList.toggle("is-dark", isDarkPage());
      layoutSegments(existing, row);
      fitRibbon(existing);
      window.NotebookToolsStudioFilter?.refresh();
      return;
    }
    existing?.remove();
    const ribbon = buildRibbon();
    row.parentElement.insertBefore(ribbon, row);
    document.documentElement.classList.add("ntr-on");
    renderOrganize(ribbon);
    window.NotebookToolsStudioFilter?.attach(ribbon.querySelector("[data-ntr-studiofilter]"), () => {
      const panelRow = findPanelRow();
      return panelRow ? findColumns(panelRow)?.studio || null : null;
    });
    layoutSegments(ribbon, row);
    fitRibbon(ribbon);
    fitRow(row, ribbon);
    window.setTimeout(() => startTour(ribbon, false), 1200);
  }

  /* ---------- First-run tour ---------- */
  // Built when shown, so it's in the current language
  const tourSteps = () => [
    ["[data-ntr-organize]", T("Organize"), T("Star this notebook, put it in a folder and add tags. See them all in the notebooks table.")],
    ['[data-ntr="prompts"]', T("Prompts"), T("Insert a saved prompt (or type / in the chat), save your own, and run several in a row with the prompt queue.")],
    ['[data-ntr="export"]', T("Export"), T("Save an answer or the whole chat as PDF, Word or Markdown, or download the notebook's sources.")],
    ['[data-ntr="create"]', T("Create"), T("Make a blog post or carousel, edit slide decks and infographics, and export flashcards to Anki or Quizlet.")]
  ];
  let tourStep = -1;

  function endTour() {
    document.querySelector(".ntr-tour")?.remove();
    tourStep = -1;
    chrome.storage.local.set({ [TOUR_KEY]: true });
  }

  async function startTour(ribbon, force) {
    if (!ribbon?.isConnected || tourStep >= 0) return;
    if (!force) {
      const stored = await chrome.storage.local.get(TOUR_KEY);
      if (stored[TOUR_KEY]) return;
    }
    tourStep = 0;
    showTourStep(ribbon);
  }

  function showTourStep(ribbon) {
    document.querySelector(".ntr-tour")?.remove();
    const TOUR = tourSteps();
    const step = TOUR[tourStep];
    if (!step) return endTour();
    const target = ribbon.querySelector(step[0]);
    const r = target?.getBoundingClientRect();
    if (!r || !r.width) { tourStep += 1; return showTourStep(ribbon); }
    const last = tourStep === TOUR.length - 1;
    const tip = document.createElement("div");
    tip.className = `ntr-tour${ribbon.classList.contains("is-dark") ? " is-dark" : ""}`;
    tip.setAttribute("role", "dialog");
    tip.setAttribute("aria-label", T("NotebookTools tip: {title}", { title: step[1] }));
    tip.innerHTML = `<p class="ntr-tour-step">${esc(T("{i} of {n}", { i: tourStep + 1, n: TOUR.length }))}</p><p class="ntr-tour-title">${esc(step[1])}</p><p class="ntr-tour-text">${esc(step[2])}</p>
      <div class="ntr-tour-row"><button type="button" class="ntr-tour-skip" data-tour="skip">${last ? "" : esc(T("Skip"))}</button><button type="button" class="ntr-tour-next" data-tour="next">${esc(last ? T("Done") : T("Next"))}</button></div>`;
    document.body.append(tip);
    const width = tip.offsetWidth;
    tip.style.top = `${Math.round(r.bottom + 10)}px`;
    tip.style.left = `${Math.round(Math.min(Math.max(8, r.left + r.width / 2 - width / 2), window.innerWidth - width - 8))}px`;
    tip.style.setProperty("--ntr-tour-arrow", `${Math.round(r.left + r.width / 2 - parseFloat(tip.style.left))}px`);
    tip.addEventListener("click", (event) => {
      const action = event.target.closest("[data-tour]")?.dataset.tour;
      if (action === "skip") return endTour();
      if (action === "next") { tourStep += 1; return showTourStep(ribbon); }
    });
    tip.querySelector(".ntr-tour-next").focus({ preventScroll: true });
  }

  function schedule() {
    window.clearTimeout(renderTimer);
    renderTimer = window.setTimeout(mount, 250);
  }

  function onNavigation() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      closeMenu();
      window.NotebookToolsSourcesModal?.close();
      window.NotebookToolsStudioModal?.close();
      const ribbon = document.getElementById(RIBBON_ID);
      if (ribbon) renderOrganize(ribbon);
    }
    schedule();
  }

  document.addEventListener("mousedown", (event) => {
    const menu = document.querySelector(".ntr-menu");
    if (menu && !menu.contains(event.target) && !event.target.closest?.(`#${RIBBON_ID}`)) closeMenu();
  }, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (document.querySelector(".ntr-tour")) { event.stopPropagation(); return endTour(); }
      if (document.querySelector(".ntr-menu:not(.ntr-sf-menu)")) { event.preventDefault(); event.stopPropagation(); closeMenu(); }
      return;
    }
    if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || !isNotebookPage()) return;
    const ribbon = document.getElementById(RIBBON_ID);
    if (!ribbon) return;
    const action = { KeyE: "export", KeyQ: "queue", KeyN: "hub" }[event.code];
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    handle(action, ribbon.querySelector('[data-ntr="export"]') || ribbon, ribbon);
  }, true);
  window.addEventListener("resize", () => {
    const ribbon = document.getElementById(RIBBON_ID);
    if (ribbon) layoutSegments(ribbon, sizedRow || findPanelRow());
    if (ribbon) fitRibbon(ribbon);
    if (ribbon && sizedRow) fitRow(sizedRow, ribbon);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.notebooktoolsNotebookFolders) {
      const ribbon = document.getElementById(RIBBON_ID);
      if (ribbon) renderOrganize(ribbon);
    }
  });

  // Rebuild in the new language when it changes in Settings
  window.NotebookToolsI18n?.onChange(() => {
    closeMenu();
    document.getElementById(RIBBON_ID)?.remove();
    schedule();
  });

  const languageReady = Promise.race([window.NotebookToolsI18n?.ready, new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  chrome.storage.local.get(COLLAPSE_KEY, async (stored) => {
    collapsed = Boolean(stored?.[COLLAPSE_KEY]);
    await languageReady;
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener("popstate", onNavigation);
    window.setInterval(onNavigation, 600);
    schedule();
  });
})();
