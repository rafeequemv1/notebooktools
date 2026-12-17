/* ==========================================================================
   One shared "Add to" notebook for the whole side panel.

   Import, Bulk and Snapshots each keep their own picker (search, select,
   "new notebook" field) because their import code reads it. Those pickers
   are hidden; this bar is the only notebook control people see, and it
   writes the choice into every picker, including ones mounted later.
   ========================================================================== */
// Translation (i18n.js); falls back to English when it isn't loaded
globalThis.ntT ||= (text, subs) => String(text).replace(/\{(\w+)\}/g, (m, k) => subs?.[k] ?? m);
globalThis.ntName ||= (label) => String(label).toLowerCase();

(function () {
  "use strict";

  const PICKERS = [
    { select: "#notebookLmSelect", newName: "#newNotebookLmName", refresh: "#refreshNotebookLmButton" },
    { select: "#bulkNotebookSelect", newName: "#bulkNewNotebookName", refresh: "#bulkRefreshButton" },
    { select: "#snapshotsNotebookSelect", newName: "#snapshotsNewNotebookName", refresh: "#snapshotsRefreshNotebooksBtn" }
  ];
  const LAST_KEY = "lastNotebookId";

  const bar = document.querySelector("#spTarget");
  if (!bar) {
    return;
  }

  let notebooks = [];
  let current = { id: "", newName: "" };
  let open = false;
  let query = "";
  let creating = false;

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  // "🤖 Research — AI tools (12)" → { title, count }
  function parseOption(option) {
    const text = option.textContent.trim();
    const match = text.match(/^(.*?)\s*\((\d+)\)$/);
    return { id: option.value, title: match ? match[1] : text, count: match ? Number(match[2]) : null };
  }

  function readNotebooks() {
    const select = document.querySelector(PICKERS[0].select);
    if (!select) {
      return;
    }
    const list = Array.from(select.options).filter((o) => o.value).map(parseOption);
    if (list.length || !notebooks.length) {
      notebooks = list;
    }
    if (!current.id && !current.newName && select.value) {
      current.id = select.value;
    }
  }

  function loadingState() {
    const select = document.querySelector(PICKERS[0].select);
    const first = select?.options[0]?.textContent || "";
    if (/loading/i.test(first)) return "loading";
    if (/sign in/i.test(first)) return "signin";
    return "";
  }

  function fire(el, type) {
    el.dispatchEvent(new Event(type, { bubbles: true }));
  }

  /** Write the current choice into every mounted picker. */
  function sync() {
    for (const p of PICKERS) {
      const select = document.querySelector(p.select);
      const newName = document.querySelector(p.newName);
      if (current.newName) {
        if (newName && newName.value !== current.newName) {
          newName.value = current.newName;
          fire(newName, "input");
        }
        continue;
      }
      if (newName && newName.value) {
        newName.value = "";
        fire(newName, "input");
      }
      if (select && current.id && select.value !== current.id && Array.from(select.options).some((o) => o.value === current.id)) {
        select.value = current.id;
        fire(select, "change");
      }
    }
  }

  function choose(id) {
    current = { id, newName: "" };
    chrome.storage.local.set({ [LAST_KEY]: id });
    sync();
    close();
  }

  // After an import into a notebook made from "New notebook", the bar moves to
  // that notebook (so the next import doesn't make another one)
  document.addEventListener("notebooktools-target", (event) => {
    const id = event.detail?.id;
    if (!id) return;
    current = { id, newName: "" };
    chrome.storage.local.set({ [LAST_KEY]: id });
    sync();
    render();
  });

  function chooseNew(name) {
    const clean = String(name || "").trim();
    if (!clean) return;
    current = { id: "", newName: clean };
    sync();
    close();
  }

  // One dropdown open at a time
  document.addEventListener("notebooktools-dropdown-open", (event) => { if (event.detail !== "sp-target" && open) close(); });

  function close() {
    open = false;
    creating = false;
    query = "";
    render();
  }

  function label() {
    if (current.newName) {
      return `<span class="sp-target-new">${esc(ntT("New"))}</span><span class="sp-target-name">${esc(current.newName)}</span>`;
    }
    const nb = notebooks.find((n) => n.id === current.id);
    if (nb) {
      return `<span class="sp-target-name">${esc(nb.title)}</span>${nb.count != null ? `<span class="sp-target-count">${nb.count}</span>` : ""}`;
    }
    const state = loadingState();
    if (state === "loading") return `<span class="sp-target-name is-muted">${esc(ntT("Loading notebooks…"))}</span>`;
    if (state === "signin") return `<span class="sp-target-name is-muted">${esc(ntT("Sign in to NotebookLM"))}</span>`;
    return `<span class="sp-target-name is-muted">${esc(ntT("Choose a notebook"))}</span>`;
  }

  function menuHtml() {
    const needle = query.trim().toLowerCase();
    const items = notebooks.filter((n) => !needle || n.title.toLowerCase().includes(needle));
    const list = items.length
      ? items.map((n) => `
          <button type="button" class="sp-target-item${n.id === current.id && !current.newName ? " is-active" : ""}" data-pick="${esc(n.id)}">
            <svg class="sp-target-ic" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M9 8h6M9 12h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <span class="sp-target-item-name">${esc(n.title)}</span>
            ${n.count != null ? `<span class="sp-target-item-count">${n.count}</span>` : ""}
            ${n.id === current.id && !current.newName ? '<b class="sp-target-check">✓</b>' : ""}
          </button>`).join("")
      : `<p class="sp-target-empty">${esc(notebooks.length ? ntT("No notebook matches.") : loadingState() === "loading" ? ntT("Loading your notebooks…") : loadingState() === "signin" ? ntT("Sign in to NotebookLM in this browser, then refresh.") : ntT("No notebooks yet."))}</p>`;
    return `
      <div class="sp-target-menu" role="dialog" aria-label="${esc(ntT("Choose a notebook"))}">
        <input type="search" class="sp-target-search" placeholder="${esc(ntT("Search notebooks"))}" value="${esc(query)}" aria-label="${esc(ntT("Search notebooks"))}">
        <p class="sp-target-title">${esc(ntT("Add to notebook"))}</p>
        <div class="sp-target-list">${list}</div>
        ${creating
          ? `<form class="sp-target-create" data-create-form><input type="text" class="sp-target-create-input" placeholder="${esc(ntT("New notebook name"))}" maxlength="80" aria-label="${esc(ntT("New notebook name"))}"><button type="submit" class="sp-target-create-btn">${esc(ntT("Use"))}</button></form>`
          : `<button type="button" class="sp-target-item is-new" data-new><svg class="sp-target-ic" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${esc(ntT("New notebook…"))}</span></button>`}
        <div class="sp-target-foot" data-autoopen-slot></div>
        <button type="button" class="sp-target-refresh" data-refresh>${esc(ntT("Refresh"))}</button>
      </div>`;
  }

  function render() {
    readNotebooks();
    bar.classList.toggle("is-open", open);
    bar.innerHTML = `
      <span class="sp-target-label">${esc(ntT("Add to"))}</span>
      <button type="button" class="sp-target-btn" aria-haspopup="dialog" aria-expanded="${open}">
        ${label()}
        <svg class="sp-target-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 10 5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      ${open ? menuHtml() : ""}`;

    // The "open after import" switch lives in the menu (it was in the header)
    const holder = document.querySelector("#spAutoOpenHolder");
    const sw = document.querySelector("#autoOpenNotebookToggle")?.closest("label");
    const slot = bar.querySelector("[data-autoopen-slot]");
    if (sw) (slot || holder)?.appendChild(sw);

    if (open) {
      const search = bar.querySelector(".sp-target-search");
      const createInput = bar.querySelector(".sp-target-create-input");
      (createInput || search)?.focus();
      search?.addEventListener("input", () => {
        query = search.value;
        const pos = search.selectionStart;
        render();
        const again = bar.querySelector(".sp-target-search");
        again?.setSelectionRange(pos, pos);
      });
    }
  }

  bar.addEventListener("click", (event) => {
    const target = event.target;
    if (target.closest(".sp-target-btn")) {
      open = !open;
      if (open) document.dispatchEvent(new CustomEvent("notebooktools-dropdown-open", { detail: "sp-target" }));
      creating = false;
      render();
      return;
    }
    const pick = target.closest("[data-pick]");
    if (pick) return choose(pick.dataset.pick);
    if (target.closest("[data-new]")) {
      creating = true;
      render();
      return;
    }
    if (target.closest("[data-refresh]")) {
      for (const p of PICKERS) document.querySelector(p.refresh)?.click();
      close();
    }
  });

  bar.addEventListener("submit", (event) => {
    if (!event.target.closest("[data-create-form]")) return;
    event.preventDefault();
    chooseNew(bar.querySelector(".sp-target-create-input")?.value);
  });

  document.addEventListener("mousedown", (event) => {
    if (open && !bar.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (open && event.key === "Escape") close();
  });

  // Hidden on Prompts, where there is nothing to add
  function syncVisibility() {
    const promptsActive = document.querySelector('.sidepanel-tab.is-active')?.dataset.panel === "prompts";
    bar.hidden = promptsActive;
  }
  document.querySelector(".sidepanel-tabs")?.addEventListener("click", () => setTimeout(syncVisibility, 0));

  // Follow the pickers as they load, refresh and mount
  let scheduled = 0;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      const before = JSON.stringify(notebooks);
      readNotebooks();
      sync();
      syncVisibility();
      if (!open && JSON.stringify(notebooks) !== before) render();
    });
  }).observe(document.querySelector(".sidepanel-app") || document.body, { childList: true, subtree: true });

  // Start from the remembered notebook
  chrome.storage.local.get(LAST_KEY, (stored) => {
    if (stored?.[LAST_KEY] && !current.id) current.id = stored[LAST_KEY];
    render();
    syncVisibility();
  });

  // Redraw in the user's language once it has loaded, and when it changes
  globalThis.NotebookToolsI18n?.ready?.then(() => { if (!open) render(); });
  globalThis.NotebookToolsI18n?.onChange?.(() => { if (!open) render(); });
})();
