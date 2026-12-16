// Translation (i18n.js); falls back to English when it isn't loaded
globalThis.ntT ||= (text, subs) => String(text).replace(/\{(\w+)\}/g, (m, k) => subs?.[k] ?? m);
globalThis.ntName ||= (label) => String(label).toLowerCase();
const NotebookToolsStudioImport = {
  getSelectedArtifactType(selectEl) {
    const value = selectEl?.value || "";
    return NotebookToolsSettings.YOUTUBE_STUDIO_ARTIFACT_TYPES.some((type) => type.id === value)
      ? value
      : "mind_map";
  },

  getArtifactLabel(type) {
    return NotebookToolsSettings.getYoutubeStudioArtifactLabel(type);
  },

  populateArtifactOptions(selectEl, selectedType) {
    if (!selectEl) {
      return;
    }

    selectEl.innerHTML = NotebookToolsSettings.YOUTUBE_STUDIO_ARTIFACT_TYPES.map(
      (type) => `<option value="${type.id}">${ntT(type.label)}</option>`
    ).join("");
    selectEl.value = selectedType;
  },

  syncStudioButton(buttonEl, type = this.getSelectedArtifactType()) {
    if (!buttonEl) {
      return;
    }

    const artifactLabel = this.getArtifactLabel(type);
    buttonEl.textContent = ntT("Create {thing}", { thing: ntName(artifactLabel) });
  },

  formatWaitMessage(phase, artifactLabel, sourceKind = "page") {
    if (phase === "processing") {
      return sourceKind === "youtube"
        ? ntT("Video added. Waiting for NotebookLM to finish processing…")
        : ntT("Page added. Waiting for NotebookLM to finish processing…");
    }

    if (phase === "generating") {
      return ntT("Creating {thing}…", { thing: ntName(artifactLabel) });
    }

    return ntT("Sending to NotebookLM…");
  },

  async initControls({ typeSelect, openTabToggle, studioButton, onTypeChange } = {}) {
    const savedType = await NotebookToolsSettings.getYoutubeStudioArtifactType();
    const savedOpenTab = await NotebookToolsSettings.getYoutubeStudioOpenTab();

    this.populateArtifactOptions(typeSelect, savedType);
    this.syncStudioButton(studioButton, savedType);

    if (openTabToggle) {
      openTabToggle.checked = savedOpenTab;
      openTabToggle.addEventListener("change", () => {
        NotebookToolsSettings.setYoutubeStudioOpenTab(openTabToggle.checked);
      });
    }

    typeSelect?.addEventListener("change", async () => {
      const nextType = this.getSelectedArtifactType(typeSelect);
      await NotebookToolsSettings.setYoutubeStudioArtifactType(nextType);
      this.syncStudioButton(studioButton, nextType);
      onTypeChange?.(nextType);
    });
  },

  async runPipeline({
    notebookId,
    kind,
    url,
    artifactType,
    beforeSourceIds,
    onStatus
  }) {
    const targetNotebookId = String(notebookId || "").trim();
    const artifactLabel = this.getArtifactLabel(artifactType);
    const sourceKind = kind === "youtube" ? "youtube" : "page";
    let resolvedBeforeSourceIds = beforeSourceIds;

    if (!Array.isArray(resolvedBeforeSourceIds)) {
      const existingSources = await NotebookToolsNotebookLM.listNotebookLmSources(targetNotebookId);
      resolvedBeforeSourceIds = existingSources.map((source) => source.id);
    }

    onStatus?.({
      message: sourceKind === "youtube" ? ntT("Adding video…") : ntT("Adding page…"),
      loading: true
    });

    if (kind === "youtube") {
      await NotebookToolsNotebookLM.addYoutubeToNotebookLm(targetNotebookId, url);
    } else {
      await NotebookToolsNotebookLM.addWebpageToNotebookLm(targetNotebookId, url);
    }

    void globalThis.NotebookToolsStats?.recordImport();

    const waitOptions = {
      beforeSourceIds: resolvedBeforeSourceIds,
      onProgress: ({ phase }) => {
        onStatus?.({
          message: this.formatWaitMessage(phase, artifactLabel, sourceKind),
          loading: true
        });
      }
    };

    const source =
      kind === "youtube"
        ? await NotebookToolsNotebookLM.waitForYoutubeSourceReady(targetNotebookId, url, waitOptions)
        : await NotebookToolsNotebookLM.waitForWebSourceReady(targetNotebookId, url, waitOptions);

    onStatus?.({
      message: ntT("Starting {thing}…", { thing: ntName(artifactLabel) }),
      loading: true
    });

    const artifact = await NotebookToolsNotebookLM.createNotebookLmArtifact(
      targetNotebookId,
      artifactType,
      {
        sourceIds: [source.id],
        instructions: ""
      }
    );

    if (!artifact?.id) {
      throw new Error(ntT("Couldn't start: {thing}", { thing: ntT(artifactLabel) }));
    }

    onStatus?.({
      message: ntT("Generating {thing}…", { thing: ntName(artifactLabel) }),
      loading: true
    });

    await NotebookToolsNotebookLM.waitForNotebookLmArtifactReady(targetNotebookId, artifact.id, {
      onProgress: () => {
        onStatus?.({
          message: ntT("Generating {thing}…", { thing: ntName(artifactLabel) }),
          loading: true
        });
      }
    });

    return { source, artifact, artifactLabel };
  }
};

if (typeof window !== "undefined") {
  window.NotebookToolsStudioImport = NotebookToolsStudioImport;
}
