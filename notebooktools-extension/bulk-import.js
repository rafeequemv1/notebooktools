// Translation (i18n.js); falls back to English when it isn't loaded
globalThis.ntT ||= (text, subs) => String(text).replace(/\{(\w+)\}/g, (m, k) => subs?.[k] ?? m);
const NotebookToolsBulkImportUI = (() => {
  let root = null;
  let picker = null;
  let statusBox = null;
  let importButton = null;
  let cancelButton = null;
  let openNotebookLink = null;
  let pasteInput = null;
  let progressFill = null;
  let progressLabel = null;
  let summaryEl = null;
  let limitNote = null;
  let running = false;
  let cancelRequested = false;
  let mounted = false;
  let bulkNotebookState = { notebookId: "", isNewNotebook: false, cachedSourceCount: null };
  let youtubeBatchHint = null;
  let youtubeBatchDetails = null;
  let youtubeBatchList = null;
  let youtubeBatchLoading = false;

  function setStatus(message, options = {}) {
    NotebookToolsUI.setImportStatus(statusBox, {
      message,
      type: options.type || "success",
      loading: options.loading === true,
      done: options.done === true
    });
  }

  function showOpenNotebook(notebookId) {
    if (!openNotebookLink || !notebookId) {
      return;
    }

    openNotebookLink.hidden = false;
    openNotebookLink.href = `https://notebook.google.com/notebook/${encodeURIComponent(notebookId)}`;
  }

  function countMeta(items) {
    const pending = items.filter((item) => item.selected && item.status === "pending").length;
    const youtube = items.filter((item) => item.type === "youtube").length;
    const webpage = items.length - youtube;
    return { pending, youtube, webpage, total: items.length };
  }

  function renderQueueItem(item) {
    const statusClass =
      item.status === "failed"
        ? " is-failed"
        : item.status === "success"
          ? " is-success"
          : item.status === "skipped"
            ? " is-skipped"
            : "";

    return `
      <div class="bulk-queue-item${statusClass}" data-item-id="${item.id}">
        <input
          class="bulk-queue-check"
          type="checkbox"
          data-toggle-id="${item.id}"
          ${item.selected ? "checked" : ""}
          ${running || item.status !== "pending" ? "disabled" : ""}
        >
        <div class="bulk-queue-copy">
          <span class="bulk-queue-name">${NotebookToolsStore.escapeHtml(item.title)}</span>
          <span class="bulk-queue-url">${NotebookToolsStore.escapeHtml(item.url)}</span>
          ${item.error ? `<span class="bulk-queue-error">${NotebookToolsStore.escapeHtml(item.error)}</span>` : ""}
        </div>
        <span class="bulk-type-pill is-${item.type}">${({ youtube: "YouTube", webpage: ntT("Web"), pdf: "PDF", text: ntT("Text") })[item.type] || item.type}</span>
      </div>
    `;
  }

  function renderQueue(items) {
    const list = root.querySelector("#bulkQueueList");
    const meta = root.querySelector("#bulkQueueMeta");
    const stats = countMeta(items);

    if (meta) {
      meta.textContent = items.length
        ? `${stats.total} items · ${stats.pending} ready · ${stats.youtube} YT`
        : "0 items";
    }

    if (!list) {
      return;
    }

    if (!items.length) {
      list.innerHTML = `<p class="bulk-queue-empty">${ntT("Add open tabs or paste links to build your queue.")}</p>`;
      return;
    }

    list.innerHTML = items.map(renderQueueItem).join("");
    void updateLimitNote(stats.pending);
    updateImportButton(stats.pending);
  }

  async function updateLimitNote(pendingCount) {
    if (!limitNote) {
      return;
    }

    const adding = pendingCount || 0;

    if (!adding && !bulkNotebookState.notebookId && !bulkNotebookState.isNewNotebook) {
      limitNote.textContent = ntT("NotebookLM supports about {n} sources per notebook.", { n: NotebookToolsBulkQueue.NOTEBOOK_SOURCE_LIMIT });
      limitNote.classList.remove("is-warning", "is-error");
      return;
    }

    await NotebookToolsSourceLimits.updateLimitNote(limitNote, {
      ...bulkNotebookState,
      adding
    });
  }

  function updateImportButton(pendingCount) {
    if (!importButton) {
      return;
    }

    importButton.textContent = pendingCount
      ? (pendingCount === 1 ? ntT("Import 1 source") : ntT("Import {n} sources", { n: pendingCount }))
      : ntT("Import queue");
    importButton.disabled = running || !pendingCount;
  }

  function setRunning(isRunning) {
    running = isRunning;
    cancelRequested = false;

    root.querySelectorAll(".bulk-secondary-btn, .bulk-paste, #bulkAddPasteButton, .bulk-youtube-btn, .youtube-batch-tool").forEach((el) => {
      el.disabled = isRunning;
    });

    if (picker) {
      picker.setBusy(isRunning);
    }

    if (cancelButton) {
      cancelButton.classList.toggle("is-visible", isRunning);
    }

    if (progressFill?.parentElement?.parentElement) {
      progressFill.parentElement.parentElement.classList.toggle("is-visible", isRunning);
    }

    updateImportButton(NotebookToolsBulkQueue.getSelectedPending().length);
  }

  async function addOpenTabs() {
    const tabs = await chrome.tabs.query({ windowId: await NotebookToolsStore.browserWindowId() });
    const candidates = [];

    for (const tab of tabs) {
      const classified = NotebookToolsStore.classifyImportUrl(tab.url || "");

      if (!classified) {
        continue;
      }

      candidates.push({
        ...classified,
        title: tab.title || classified.url
      });
    }

    const result = NotebookToolsBulkQueue.addMany(candidates);
    await NotebookToolsBulkQueue.persist();

    const parts = [ntT("Added: {n}", { n: result.added })];

    if (result.skipped) {
      parts.push(ntT("Duplicates skipped: {n}", { n: result.skipped }));
    }

    if (!result.added && !candidates.length) {
      setStatus(ntT("No importable tabs in this window."), { type: "error" });
      return;
    }

    setStatus(parts.join(" · "));
  }

  async function addPastedLinks() {
    const parsed = NotebookToolsStore.parseLinkList(pasteInput?.value || "");
    const result = NotebookToolsBulkQueue.addMany(
      parsed.map((entry) => ({ ...entry, title: entry.url }))
    );
    await NotebookToolsBulkQueue.persist();

    if (!parsed.length) {
      setStatus(ntT("Paste one URL per line."), { type: "error" });
      return;
    }

    const parts = [ntT("Added: {n}", { n: result.added })];

    if (result.skipped) {
      parts.push(ntT("Duplicates skipped: {n}", { n: result.skipped }));
    }

    const invalidCount = parsed.length - result.added - result.skipped;

    if (invalidCount > 0) {
      parts.push(ntT("Invalid lines skipped: {n}", { n: invalidCount }));
    }

    setStatus(parts.join(" · "));
  }

  async function extractLinksFromActiveTab() {
    if (!chrome?.tabs?.query) {
      setStatus(ntT("Link extraction is not available here."), { type: "error" });
      return;
    }

    setStatus(ntT("Extracting links from page…"), { loading: true });

    try {
      const [tab] = await chrome.tabs.query({ active: true, windowId: await NotebookToolsStore.browserWindowId() });

      if (!tab?.id) {
        throw new Error(ntT("No active tab found."));
      }

      const response = await chrome.runtime.sendMessage({
        type: "notebooktools-extract-tab-links",
        tabId: tab.id
      });

      if (!response?.ok) {
        throw new Error(response?.error || ntT("Could not extract links."));
      }

      const links = response.links || [];

      if (!links.length) {
        setStatus(ntT("No links found on this page."), { type: "error" });
        return;
      }

      if (pasteInput) {
        pasteInput.value = NotebookToolsLinkExtract.linksToText(links);
      }

      const importable = NotebookToolsLinkExtract.filterImportableLinks(links);
      setStatus(
        ntT("Links found in the main content: {n} ({ok} can be imported). Review them below, then click Add.", { n: links.length, ok: importable.length })
      );
    } catch (error) {
      setStatus(error.message || ntT("Could not extract links."), { type: "error" });
    }
  }

  async function applyPendingLinkExtract() {
    const stored = await chrome.storage.session.get("pendingLinkExtract");
    const payload = stored?.pendingLinkExtract;

    if (!payload?.links?.length) {
      return false;
    }

    if (pasteInput) {
      pasteInput.value = NotebookToolsLinkExtract.linksToText(payload.links);
    }

    const importable = NotebookToolsLinkExtract.filterImportableLinks(payload.links);
    setStatus(
      ntT("Links taken from {page}: {n} ({ok} can be imported).", { page: payload.pageTitle || ntT("this page"), n: payload.links.length, ok: importable.length })
    );

    await chrome.storage.session.remove("pendingLinkExtract");
    return true;
  }

  async function readYouTubeCollection() {
    if (NotebookToolsYouTubeBatchPreview.getVideos().length) {
      const selected = NotebookToolsYouTubeBatchPreview.getSelected();

      if (!selected.length) {
        throw new Error(ntT("Select at least one video to import."));
      }

      return {
        collection: NotebookToolsYouTubeBatchPreview.getCollection(),
        videos: selected
      };
    }

    const [tab] = await chrome.tabs.query({ active: true, windowId: await NotebookToolsStore.browserWindowId() });

    if (!NotebookToolsStore.isYouTubeBatchUrl(tab?.url || "")) {
      throw new Error(ntT("Open a YouTube playlist or channel /videos page first."));
    }

    const collection = await NotebookToolsYouTubeCollector.collectFromTab(tab.id);

    if (!collection?.videos?.length) {
      throw new Error(
        collection?.playlistUrl
          ? ntT("No videos found. Try opening the full playlist page or scroll the playlist panel.")
          : ntT("No videos found. Open a playlist or channel /videos page first.")
      );
    }

    return { collection, videos: collection.videos };
  }

  function renderBulkYouTubePreview() {
    if (!youtubeBatchList) {
      return;
    }

    const hasVideos = NotebookToolsYouTubeBatchPreview.getVideos().length > 0;

    if (youtubeBatchDetails) {
      youtubeBatchDetails.hidden = !hasVideos;
      if (hasVideos) {
        youtubeBatchDetails.open = true;
      }
    }

    NotebookToolsYouTubeBatchPreview.updateMetaElements({
      titleEl: root.querySelector("#bulkYouTubeBatchTitle"),
      countEl: root.querySelector("#bulkYouTubeBatchMeta"),
      selectedEl: root.querySelector("#bulkYouTubeBatchSelected")
    });
    NotebookToolsYouTubeBatchPreview.renderList(youtubeBatchList, {
      disabled: youtubeBatchLoading || running
    });
    NotebookToolsYouTubeBatchPreview.bindList(youtubeBatchList, {
      disabled: youtubeBatchLoading || running,
      onChange: () => {
        renderBulkYouTubePreview();
        void updateLimitNote(NotebookToolsYouTubeBatchPreview.selectedCount());
      }
    });

    const selected = NotebookToolsYouTubeBatchPreview.selectedCount();
    const oneClick = root.querySelector("#bulkYouTubeOneClickButton");

    if (oneClick) {
      oneClick.textContent = selected
        ? ntT("Import {n} selected to a new notebook", { n: selected })
        : ntT("Import selected to a new notebook");
      oneClick.disabled = running || youtubeBatchLoading || !selected;
    }

    const queueBtn = root.querySelector("#bulkYouTubeQueueButton");

    if (queueBtn) {
      queueBtn.disabled = running || youtubeBatchLoading || !selected;
    }
  }

  async function loadYouTubeBatchPreview({ force = false } = {}) {
    const [tab] = await chrome.tabs.query({ active: true, windowId: await NotebookToolsStore.browserWindowId() });

    if (!NotebookToolsStore.isYouTubeBatchUrl(tab?.url || "")) {
      NotebookToolsYouTubeBatchPreview.reset();
      renderBulkYouTubePreview();
      return;
    }

    youtubeBatchLoading = true;
    renderBulkYouTubePreview();
    setStatus(ntT("Loading playlist videos…"), { loading: true });

    try {
      await NotebookToolsYouTubeBatchPreview.loadFromActiveTab({ force });
      const collection = NotebookToolsYouTubeBatchPreview.getCollection();

      if (collection) {
        picker?.setNewNotebookName(collection.notebookName || NotebookToolsStore.suggestBatchNotebookName(collection));
      }

      renderBulkYouTubePreview();
      void updateLimitNote(NotebookToolsYouTubeBatchPreview.selectedCount());
      setStatus(ntT("Videos loaded: {n}. Uncheck any you don't want.", { n: NotebookToolsYouTubeBatchPreview.getVideos().length }));
    } catch (error) {
      NotebookToolsYouTubeBatchPreview.reset();
      renderBulkYouTubePreview();
      setStatus(error.message || ntT("Could not load YouTube page."), { type: "error" });
    } finally {
      youtubeBatchLoading = false;
      renderBulkYouTubePreview();
    }
  }

  async function addYouTubeBatchToQueue() {
    setStatus(ntT("Reading videos from YouTube…"), { loading: true });

    try {
      const { collection, videos } = await readYouTubeCollection();
      const result = NotebookToolsBulkQueue.addMany(
        videos.map((video) => ({
          type: "youtube",
          url: video.url,
          title: video.title
        }))
      );
      await NotebookToolsBulkQueue.persist();
      picker.setNewNotebookName(NotebookToolsStore.suggestBatchNotebookName(collection));

      const parts = [ntT("Videos added: {n}", { n: result.added })];

      if (result.skipped) {
        parts.push(ntT("Duplicates skipped: {n}", { n: result.skipped }));
      }

      if (videos.length > NotebookToolsBulkQueue.NOTEBOOK_SOURCE_LIMIT) {
        parts.push(ntT("Will be split across {n} notebooks", { n: Math.ceil(videos.length / NotebookToolsBulkQueue.NOTEBOOK_SOURCE_LIMIT) }));
      }

      setStatus(parts.join(" · "));
    } catch (error) {
      setStatus(error.message || ntT("Could not read YouTube page."), { type: "error" });
    }
  }

  async function runNotebookChunkImport({ notebookId, videos, chunkIndex, chunkCount, onItemProgress }) {
    const queueItems = videos.map((video, index) => ({
      id: `yt-batch-${chunkIndex}-${index}-${video.url}`,
      url: video.url,
      title: video.title,
      type: "youtube",
      status: "pending",
      error: "",
      selected: true,
      addedAt: Date.now()
    }));

    let completed = 0;
    const total = queueItems.length;

    return NotebookToolsBulkRunner.run({
      items: queueItems,
      notebookId,
      shouldCancel: () => cancelRequested,
      onProgress: ({ item, summary: liveSummary, phase }) => {
        if (phase === "importing" && progressLabel) {
          const label = chunkCount > 1 ? `${ntT("Part {i}/{n}", { i: chunkIndex + 1, n: chunkCount })} · ` : "";
          progressLabel.textContent = `${label}${ntT("Importing {i} of {n}…", { i: Math.min(completed + 1, total), n: total })}`;
        }

        if (phase === "done" || phase === "failed") {
          completed += 1;
        }

        if (progressFill && total > 0) {
          const chunkBase = chunkIndex / chunkCount;
          const chunkSpan = 1 / chunkCount;
          progressFill.style.width = `${Math.round((chunkBase + (completed / total) * chunkSpan) * 100)}%`;
        }

        if (typeof onItemProgress === "function") {
          onItemProgress({ item, summary: liveSummary, phase, completed, total });
        }

        if (liveSummary?.stoppedByLimit && phase === "failed") {
          setStatus(ntT("Notebook source limit reached. Remaining items skipped."), { type: "error" });
        }
      }
    });
  }

  async function oneClickYouTubeBatch() {
    if (running) {
      return;
    }

    setRunning(true);
    cancelRequested = false;

    if (progressFill?.parentElement?.parentElement) {
      progressFill.parentElement.parentElement.classList.add("is-visible");
    }

    try {
      const { collection, videos } = await readYouTubeCollection();
      const limit = NotebookToolsBulkQueue.NOTEBOOK_SOURCE_LIMIT;
      const baseName = NotebookToolsStore.suggestBatchNotebookName(collection);
      const chunks = NotebookToolsStore.chunkItems(videos, limit);

      NotebookToolsBulkQueue.clearQueue();
      NotebookToolsBulkQueue.addMany(
        videos.map((video) => ({
          type: "youtube",
          url: video.url,
          title: video.title
        }))
      );
      await NotebookToolsBulkQueue.persist();
      picker.setNewNotebookName(baseName);

      let totalSuccess = 0;
      let totalFailed = 0;
      const createdNotebooks = [];

      for (let index = 0; index < chunks.length; index += 1) {
        if (cancelRequested) {
          break;
        }

        const partLabel = chunks.length > 1 ? ` (${index + 1}/${chunks.length})` : "";
        const notebookName = `${baseName}${partLabel}`.slice(0, 80);

        setStatus(ntT("Creating \"{name}\"…", { name: notebookName }), { loading: true });
        const notebook = await NotebookToolsNotebookLM.createNotebookLmNotebook(notebookName);
        createdNotebooks.push(notebook);

        setStatus(chunks[index].length === 1 ? ntT("Importing 1 video…") : ntT("Importing {n} videos…", { n: chunks[index].length }), { loading: true });

        const summary = await runNotebookChunkImport({
          notebookId: notebook.id,
          videos: chunks[index],
          chunkIndex: index,
          chunkCount: chunks.length,
          onItemProgress: ({ item, phase }) => {
            if (phase === "importing") {
              setStatus(ntT("Importing {name}…", { name: item.title.slice(0, 48) }), { loading: true });
            }
          }
        });

        totalSuccess += summary.success;
        totalFailed += summary.failed;

        if (summary.stoppedByLimit || summary.cancelled) {
          break;
        }
      }

      if (!createdNotebooks.length) {
        throw new Error(ntT("Could not create a notebook for this import."));
      }

      const lastNotebook = createdNotebooks[createdNotebooks.length - 1];
      picker.setNewNotebookName("");
      await picker.refresh({ silent: true });
      root.querySelector("#bulkNotebookSelect").value = lastNotebook.id;
      bulkNotebookState = {
        notebookId: lastNotebook.id,
        isNewNotebook: false,
        cachedSourceCount: totalSuccess
      };
      void updateLimitNote(0);
      showOpenNotebook(lastNotebook.id);
      await NotebookToolsSettings.openNotebookIfEnabled(lastNotebook.id);

      const summaryParts = [
        ntT("Videos added: {n}", { n: totalSuccess }),
        createdNotebooks.length > 1 ? ntT("Notebooks: {n}", { n: createdNotebooks.length }) : ntT("Notebook: \"{name}\"", { name: baseName }),
        totalFailed ? ntT("Failed: {n}", { n: totalFailed }) : "",
        cancelRequested ? ntT("Cancelled") : ""
      ].filter(Boolean);

      if (summaryEl) {
        summaryEl.textContent = summaryParts.join(" · ");
      }

      setStatus(`${ntT("Playlist import complete.")} ${summaryParts.join(" · ")}`, {
        done: totalFailed === 0 && !cancelRequested
      });
    } catch (error) {
      setStatus(error.message || ntT("Playlist import failed."), { type: "error" });
    } finally {
      setRunning(false);

      if (progressFill) {
        progressFill.style.width = "0%";
      }
    }
  }

  async function refreshYouTubeBatchHint() {
    if (!youtubeBatchHint) {
      return;
    }

    const [tab] = await chrome.tabs.query({ active: true, windowId: await NotebookToolsStore.browserWindowId() });
    const batch = NotebookToolsStore.classifyYouTubeBatchUrl(tab?.url || "");

    // The playlist card only shows on a YouTube playlist or channel page
    const card = root?.querySelector(".bulk-youtube-card");
    if (card) card.hidden = !batch;

    if (!batch) {
      youtubeBatchHint.textContent = ntT("Open a playlist or channel /videos page, then import in one click.");
      return;
    }

    youtubeBatchHint.textContent =
      batch.type === "playlist"
        ? ntT("Playlist detected. Videos load below for review.")
        : ntT("Channel detected. Videos load below for review.");

    void loadYouTubeBatchPreview();
  }

  async function runBulkImport() {
    const pending = NotebookToolsBulkQueue.getSelectedPending();

    if (!pending.length) {
      setStatus(ntT("Add sources to the queue first."), { type: "error" });
      return;
    }

    setRunning(true);
    setStatus(ntT("Preparing bulk import…"), { loading: true });

    try {
      await NotebookToolsSourceLimits.assertCanImport({
        ...bulkNotebookState,
        adding: pending.length
      });

      const targetNotebook = await picker.resolveTarget();
      const items = NotebookToolsBulkQueue.getItems();
      let completed = 0;
      const total = pending.length;

      const summary = await NotebookToolsBulkRunner.run({
        items,
        notebookId: targetNotebook.id,
        shouldCancel: () => cancelRequested,
        onProgress: ({ item, summary: liveSummary, phase }) => {
          NotebookToolsBulkQueue.updateItem(item.id, {
            status: item.status,
            error: item.error || ""
          });

          if (phase === "importing") {
            if (progressLabel) {
              progressLabel.textContent = ntT("Importing {i} of {n}…", { i: Math.min(completed + 1, total), n: total });
            }
            setStatus(ntT("Importing {name}…", { name: item.title.slice(0, 48) }), { loading: true });
          }

          if (phase === "done" || phase === "failed") {
            completed += 1;
          }

          if (progressFill && total > 0) {
            progressFill.style.width = `${Math.round((completed / total) * 100)}%`;
          }

          if (progressLabel && (phase === "done" || phase === "failed")) {
            progressLabel.textContent = ntT("{i} of {n} processed", { i: completed, n: total });
          }

          if (liveSummary && phase === "failed" && liveSummary.stoppedByLimit) {
            setStatus(ntT("Notebook source limit reached. Remaining items skipped."), { type: "error" });
          }
        }
      });

      await NotebookToolsBulkQueue.persist();

      if (summary.success > 0) {
        void globalThis.NotebookToolsStats?.recordBulkRun();
      }

      root.querySelector("#bulkNewNotebookName").value = "";
      await picker.refresh({ silent: true });
      root.querySelector("#bulkNotebookSelect").value = targetNotebook.id;
      bulkNotebookState = {
        notebookId: targetNotebook.id,
        isNewNotebook: false,
        cachedSourceCount: typeof bulkNotebookState.cachedSourceCount === "number"
          ? bulkNotebookState.cachedSourceCount + summary.success
          : summary.success
      };
      void updateLimitNote(NotebookToolsBulkQueue.getSelectedPending().length);
      showOpenNotebook(targetNotebook.id);
      await NotebookToolsSettings.openNotebookIfEnabled(targetNotebook.id);

      const summaryParts = [
        ntT("Added: {n}", { n: summary.success }),
        summary.failed ? ntT("Failed: {n}", { n: summary.failed }) : "",
        summary.skipped ? ntT("Skipped: {n}", { n: summary.skipped }) : "",
        summary.cancelled ? ntT("Cancelled") : ""
      ].filter(Boolean);

      if (summaryEl) {
        summaryEl.textContent = summaryParts.join(" · ");
      }

      setStatus(`${ntT("Bulk import complete.")} ${summaryParts.join(" · ")}`, {
        done: summary.failed === 0 && !summary.cancelled
      });
    } catch (error) {
      setStatus(error.message || ntT("Bulk import failed."), { type: "error" });
    } finally {
      setRunning(false);
      if (progressFill) {
        progressFill.style.width = "0%";
      }
    }
  }

  function bindEvents() {
    root.querySelector("#bulkExtractLinksButton")?.addEventListener("click", () => {
      void extractLinksFromActiveTab();
    });

    root.querySelector("#bulkAddTabsButton")?.addEventListener("click", () => {
      addOpenTabs();
    });

    root.querySelector("#bulkYouTubeOneClickButton")?.addEventListener("click", () => {
      oneClickYouTubeBatch();
    });

    root.querySelector("#bulkYouTubeLoadButton")?.addEventListener("click", () => {
      void loadYouTubeBatchPreview({ force: true });
    });

    root.querySelector("#bulkYouTubeSelectAll")?.addEventListener("click", () => {
      NotebookToolsYouTubeBatchPreview.setAllSelected(true);
      renderBulkYouTubePreview();
      void updateLimitNote(NotebookToolsYouTubeBatchPreview.selectedCount());
    });

    root.querySelector("#bulkYouTubeSelectNone")?.addEventListener("click", () => {
      NotebookToolsYouTubeBatchPreview.setAllSelected(false);
      renderBulkYouTubePreview();
      void updateLimitNote(NotebookToolsYouTubeBatchPreview.selectedCount());
    });

    root.querySelector("#bulkYouTubeQueueButton")?.addEventListener("click", () => {
      addYouTubeBatchToQueue();
    });

    root.querySelector("#bulkAddPasteButton")?.addEventListener("click", () => {
      addPastedLinks();
    });

    // A file picker closes the toolbar dropdown, so from there open the
    // app in its own window first and pick the file there.
    root.querySelector("#bulkCsvButton")?.addEventListener("click", async () => {
      if (new URLSearchParams(location.search).get("popup") === "1") {
        chrome.windows.create({ url: chrome.runtime.getURL("sidepanel.html?panel=bulk&csv=1"), type: "popup", width: 420, height: 720, focused: true });
        window.close();
        return;
      }
      const text = await NotebookToolsStore.pickTextFile();
      if (!text) return;
      const links = NotebookToolsStore.linksFromCsv(text);
      if (!links) {
        setStatus(ntT("No links found in that file."), { type: "error" });
        return;
      }
      pasteInput.value = [pasteInput.value.trim(), links].filter(Boolean).join("\n");
      await addPastedLinks();
    });
    if (new URLSearchParams(location.search).get("csv") === "1") {
      setStatus(ntT("Click CSV file to choose your file."), { type: "success" });
      root.querySelector("#bulkCsvButton")?.classList.add("is-highlight");
    }

    root.querySelector("#bulkSelectAllButton")?.addEventListener("click", async () => {
      NotebookToolsBulkQueue.toggleAll(true);
      await NotebookToolsBulkQueue.persist();
    });

    root.querySelector("#bulkClearSelectedButton")?.addEventListener("click", async () => {
      NotebookToolsBulkQueue.removeSelected();
      await NotebookToolsBulkQueue.persist();
    });

    root.querySelector("#bulkClearAllButton")?.addEventListener("click", async () => {
      NotebookToolsBulkQueue.clearQueue();
      await NotebookToolsBulkQueue.persist();
    });

    root.querySelector("#bulkRetryFailedButton")?.addEventListener("click", async () => {
      NotebookToolsBulkQueue.resetFailedToPending();
      await NotebookToolsBulkQueue.persist();
      setStatus(ntT("Failed items moved back to queue."));
    });

    importButton?.addEventListener("click", runBulkImport);

    cancelButton?.addEventListener("click", () => {
      cancelRequested = true;
      setStatus(ntT("Cancelling after current item…"));
    });

    root.querySelector("#bulkQueueList")?.addEventListener("change", (event) => {
      const toggle = event.target.closest("[data-toggle-id]");

      if (!toggle) {
        return;
      }

      NotebookToolsBulkQueue.toggleItem(toggle.dataset.toggleId, toggle.checked);
    });
  }

  async function mount(container) {
    if (mounted) {
      renderQueue(NotebookToolsBulkQueue.getItems());
      return;
    }

    root = container;
    root.innerHTML = `
      <div class="bulk-import sp-stack">
        <section class="sp-card bulk-youtube-card" hidden>
          <h2 class="sp-label" data-tr>Playlist / channel</h2>
          <p class="bulk-youtube-hint" id="bulkYouTubeHint">Open a playlist or channel page, then load videos here.</p>
          <button type="button" class="bulk-secondary-btn bulk-youtube-btn" id="bulkYouTubeLoadButton" data-tr>Load from tab</button>
          <details class="youtube-batch-panel" id="bulkYouTubeDetails" hidden>
            <summary class="youtube-batch-summary">
              <span class="youtube-batch-summary-title" id="bulkYouTubeBatchTitle">Playlist</span>
              <span class="youtube-batch-summary-meta" id="bulkYouTubeBatchMeta"></span>
            </summary>
            <div class="youtube-batch-tools">
              <button type="button" class="youtube-batch-tool" id="bulkYouTubeSelectAll" data-tr>All</button>
              <button type="button" class="youtube-batch-tool" id="bulkYouTubeSelectNone" data-tr>None</button>
            </div>
            <div class="youtube-batch-list" id="bulkYouTubeVideoList"></div>
            <p class="youtube-batch-selected" id="bulkYouTubeBatchSelected"></p>
          </details>
          <div class="bulk-youtube-actions">
            <button type="button" class="button bulk-youtube-primary" id="bulkYouTubeOneClickButton">Import to new notebook</button>
            <button type="button" class="bulk-secondary-btn" id="bulkYouTubeQueueButton" data-tr>Add to queue</button>
          </div>
        </section>

        <section class="sp-card bulk-source-actions">
          <h2 class="sp-label" data-tr>Add links</h2>
          <div class="bulk-action-row">
            <button type="button" class="bulk-secondary-btn" id="bulkExtractLinksButton" title="Every link on the page you're on" data-tr-title data-tr>From page</button>
            <button type="button" class="bulk-secondary-btn" id="bulkAddTabsButton" title="Every website tab in this window" data-tr-title data-tr>Open tabs</button>
            <button type="button" class="bulk-secondary-btn" id="bulkCsvButton" title="Import every link in a CSV or text file" data-tr-title data-tr>CSV file</button>
          </div>
          <div class="bulk-paste-row">
            <textarea
              class="bulk-paste"
              id="bulkPasteInput"
              placeholder="Or paste links, one per line"
              rows="2"
              aria-label="Paste links"
             data-tr-aria-label data-tr-placeholder></textarea>
            <button type="button" class="bulk-secondary-btn bulk-paste-add" id="bulkAddPasteButton" data-tr>Add</button>
          </div>
        </section>

        <section class="sp-card bulk-queue-section">
          <div class="bulk-queue-head">
            <div>
              <h2 class="sp-label sp-label-inline" data-tr>Queue</h2>
              <p class="bulk-queue-meta" id="bulkQueueMeta" data-tr>0 items</p>
            </div>
          </div>
          <div class="bulk-queue-tools">
            <button type="button" class="bulk-text-btn" id="bulkSelectAllButton" data-tr>All</button>
            <button type="button" class="bulk-text-btn" id="bulkClearSelectedButton" data-tr>Remove</button>
            <button type="button" class="bulk-text-btn" id="bulkRetryFailedButton" data-tr>Retry</button>
            <button type="button" class="bulk-text-btn" id="bulkClearAllButton" data-tr>Clear</button>
          </div>
          <div class="bulk-queue-list" id="bulkQueueList">
            <p class="bulk-queue-empty">Add tabs or paste links to build your queue.</p>
          </div>
        </section>

        <section class="sp-card bulk-destination">
          <h2 class="sp-label" data-tr>Notebook</h2>
          <div class="sp-fields">
            <input id="bulkNotebookSearch" type="search" placeholder="Search notebooks" autocomplete="off" aria-label="Search notebooks" data-tr-aria-label data-tr-placeholder>
            <select id="bulkNotebookSelect" aria-label="Notebook" data-tr-aria-label>
              <option value="">Loading notebooks...</option>
            </select>
            <input id="bulkNewNotebookName" type="text" placeholder="Or create new notebook" aria-label="New notebook name" data-tr-aria-label data-tr-placeholder>
          </div>
        </section>
        <p class="bulk-limit-note" id="bulkLimitNote" hidden></p>

        <div class="bulk-progress" id="bulkProgress">
          <div class="bulk-progress-bar"><div class="bulk-progress-fill" id="bulkProgressFill"></div></div>
          <p class="bulk-progress-label" id="bulkProgressLabel">0 of 0 processed</p>
        </div>

        <div class="bulk-footer-actions">
          <button type="button" class="button sp-primary" id="bulkImportButton">Import queue</button>
          <button type="button" class="bulk-cancel-btn" id="bulkCancelButton" data-tr>Cancel</button>
          <p class="bulk-summary" id="bulkSummary"></p>
          <div class="sp-actions">
            <button type="button" class="text-button" id="bulkRefreshButton" data-tr>Refresh</button>
            <a class="text-button" id="bulkOpenNotebookLink" href="#" target="_blank" rel="noopener noreferrer" hidden>Open notebook</a>
          </div>
          <div class="status" id="bulkStatus" role="status"></div>
        </div>
      </div>
    `;
    globalThis.NotebookToolsI18n?.apply(root);

    statusBox = root.querySelector("#bulkStatus");
    importButton = root.querySelector("#bulkImportButton");
    cancelButton = root.querySelector("#bulkCancelButton");
    openNotebookLink = root.querySelector("#bulkOpenNotebookLink");
    pasteInput = root.querySelector("#bulkPasteInput");
    progressFill = root.querySelector("#bulkProgressFill");
    progressLabel = root.querySelector("#bulkProgressLabel");
    summaryEl = root.querySelector("#bulkSummary");
    limitNote = root.querySelector("#bulkLimitNote");
    youtubeBatchHint = root.querySelector("#bulkYouTubeHint");
    youtubeBatchDetails = root.querySelector("#bulkYouTubeDetails");
    youtubeBatchList = root.querySelector("#bulkYouTubeVideoList");

    picker = NotebookToolsPicker.create({
      searchInput: root.querySelector("#bulkNotebookSearch"),
      selectEl: root.querySelector("#bulkNotebookSelect"),
      newNameInput: root.querySelector("#bulkNewNotebookName"),
      refreshButton: root.querySelector("#bulkRefreshButton"),
      onStatus: (message, options = {}) => {
        setStatus(message, options);
      },
      onNotebookChange: (state) => {
        bulkNotebookState = state;
        void updateLimitNote(NotebookToolsBulkQueue.getSelectedPending().length);
      }
    });

    picker.bind();
    await picker.refresh({ silent: true });
    await NotebookToolsBulkQueue.restore();
    NotebookToolsBulkQueue.subscribe(renderQueue);
    renderQueue(NotebookToolsBulkQueue.getItems());
    bindEvents();
    void refreshYouTubeBatchHint();
    mounted = true;

    if (new URLSearchParams(window.location.search).get("extract") === "1") {
      void applyPendingLinkExtract();
    }
  }

  return {
    mount,
    refreshYouTubeHint: refreshYouTubeBatchHint,
    loadYouTubeBatchPreview,
    applyPendingLinkExtract
  };
})();

if (typeof window !== "undefined") {
  window.NotebookToolsBulkImportUI = NotebookToolsBulkImportUI;
}
