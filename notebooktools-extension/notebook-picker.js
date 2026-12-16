// Translation (i18n.js); falls back to English when it isn't loaded
globalThis.ntT ||= (text, subs) => String(text).replace(/\{(\w+)\}/g, (m, k) => subs?.[k] ?? m);
globalThis.ntName ||= (label) => String(label).toLowerCase();
const LAST_NOTEBOOK_KEY = "lastNotebookId";

function formatNotebookLabel(notebook) {
  if (typeof notebook.sourceCount === "number") {
    return `${notebook.title} (${notebook.sourceCount})`;
  }

  return notebook.title;
}

function createNotebookPicker(config) {
  const {
    searchInput = null,
    selectEl,
    newNameInput,
    refreshButton = null,
    onStatus = () => {},
    onNotebookChange = () => {}
  } = config;

  let notebooks = [];
  let busy = false;

  function setBusy(isBusy) {
    busy = isBusy;
    if (selectEl) {
      selectEl.disabled = isBusy;
    }
    if (newNameInput) {
      newNameInput.disabled = isBusy;
    }
    if (refreshButton) {
      refreshButton.disabled = isBusy;
    }
    if (searchInput) {
      searchInput.disabled = isBusy;
    }
  }

  function filterOptions(query) {
    if (!selectEl) {
      return;
    }

    const needle = String(query || "").trim().toLowerCase();

    for (const option of selectEl.options) {
      if (!option.value) {
        option.hidden = false;
        continue;
      }

      option.hidden = needle ? !option.textContent.toLowerCase().includes(needle) : false;
    }
  }

  async function rememberNotebook(notebookId) {
    if (!notebookId) {
      return;
    }

    await chrome.storage.local.set({ [LAST_NOTEBOOK_KEY]: notebookId });
  }

  async function applyLastNotebook() {
    if (!selectEl) {
      return;
    }

    const stored = await chrome.storage.local.get(LAST_NOTEBOOK_KEY);
    const lastId = stored[LAST_NOTEBOOK_KEY];

    if (lastId && notebooks.some((notebook) => notebook.id === lastId)) {
      selectEl.value = lastId;
    }
  }

  function selectedNotebookName() {
    return NotebookToolsStore.cleanNotebookName(newNameInput?.value || "");
  }

  function selectedNotebookId() {
    return selectEl?.value || "";
  }

  function getNotebookById(notebookId) {
    return notebooks.find((notebook) => notebook.id === notebookId) || null;
  }

  function notifyNotebookChange() {
    const newName = selectedNotebookName();
    const notebookId = selectedNotebookId();
    const notebook = notebookId ? getNotebookById(notebookId) : null;

    onNotebookChange({
      notebookId: newName ? "" : notebookId,
      isNewNotebook: Boolean(newName),
      cachedSourceCount: typeof notebook?.sourceCount === "number" ? notebook.sourceCount : null
    });
  }

  async function refresh({ silent = false } = {}) {
    setBusy(true);

    if (selectEl) {
      selectEl.innerHTML = '<option value="">Loading notebooks...</option>';
    }

    if (!silent) {
      onStatus(ntT("Loading notebooks…"), { loading: true });
    }

    try {
      notebooks = await NotebookToolsNotebookLM.listNotebookLmNotebooks();

      if (selectEl) {
        selectEl.innerHTML = '<option value="">Choose a notebook...</option>';

        for (const notebook of notebooks) {
          const option = document.createElement("option");
          option.value = notebook.id;
          option.textContent = formatNotebookLabel(notebook);
          selectEl.append(option);
        }
      }

      await applyLastNotebook();
      filterOptions(searchInput?.value || "");
      notifyNotebookChange();

      if (!silent) {
        onStatus(`${notebooks.length} notebook${notebooks.length === 1 ? "" : "s"} ready.`);
      }
    } catch (error) {
      notebooks = [];

      if (selectEl) {
        selectEl.innerHTML = '<option value="">Sign in to NotebookLM first</option>';
      }

      if (!silent) {
        onStatus(error.message || ntT("Could not load notebooks."), { type: "error" });
      }
    } finally {
      setBusy(false);
    }
  }

  async function resolveTarget() {
    const newName = selectedNotebookName();

    if (newName) {
      onStatus(ntT("Creating notebook…"), { loading: true });
      const created = await NotebookToolsNotebookLM.createNotebookLmNotebook(newName);
      await rememberNotebook(created.id);
      return created;
    }

    const target = getNotebookById(selectedNotebookId());

    if (!target) {
      throw new Error(ntT("Choose a notebook or enter a new name."));
    }

    await rememberNotebook(target.id);
    return target;
  }

  function setNewNotebookName(name) {
    if (!newNameInput) {
      return;
    }

    newNameInput.value = NotebookToolsStore.cleanNotebookName(name);

    if (selectEl) {
      selectEl.value = "";
    }

    notifyNotebookChange();
  }

  function bind() {
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        filterOptions(searchInput.value);
      });
    }

    if (selectEl) {
      selectEl.addEventListener("change", () => {
        if (selectEl.value && newNameInput) {
          newNameInput.value = "";
        }
        notifyNotebookChange();
      });
    }

    if (newNameInput) {
      newNameInput.addEventListener("input", () => {
        if (newNameInput.value.trim() && selectEl) {
          selectEl.value = "";
        }
        notifyNotebookChange();
      });
    }

    if (refreshButton) {
      refreshButton.addEventListener("click", () => refresh());
    }
  }

  return {
    bind,
    refresh,
    resolveTarget,
    rememberNotebook,
    getNotebookById,
    selectedNotebookId,
    selectedNotebookName,
    setBusy,
    setNewNotebookName,
    get notebooks() {
      return notebooks;
    }
  };
}

if (typeof window !== "undefined") {
  window.NotebookToolsPicker = {
    create: createNotebookPicker,
    LAST_NOTEBOOK_KEY
  };
}
