const SUCCESS_CLOSE_DELAY_MS = 1400;

const params = new URLSearchParams(window.location.search);
const youtubeUrl = params.get("url") || "";
const T = (text, subs) => NotebookToolsI18n.tr(text, subs);
const pageTitle = params.get("title") || "";
const modeParam = params.get("mode") || "import";
const isStudioMode = modeParam === "studio" || modeParam === "mindmap";

const videoTitle = document.querySelector("#videoTitle");
const importButton = document.querySelector("#importButton");
const statusBox = document.querySelector("#status");
const openNotebookLink = document.querySelector("#openNotebookLink");
const headerTitle = document.querySelector(".import-header-title");
const studioOptions = document.querySelector("#studioOptions");
const studioArtifactType = document.querySelector("#studioArtifactType");
const studioOpenTabToggle = document.querySelector("#studioOpenTabToggle");

const picker = NotebookToolsPicker.create({
  searchInput: document.querySelector("#notebookSearch"),
  selectEl: document.querySelector("#notebookLmSelect"),
  newNameInput: document.querySelector("#newNotebookLmName"),
  refreshButton: document.querySelector("#refreshButton"),
  onStatus: (message, options = {}) => {
    NotebookToolsUI.setImportStatus(statusBox, {
      message,
      type: options.type || "success",
      loading: options.loading === true,
      done: options.done === true
    });
  }
});

function getSelectedArtifactType() {
  return NotebookToolsStudioImport.getSelectedArtifactType(studioArtifactType);
}

function getArtifactLabel(type = getSelectedArtifactType()) {
  return NotebookToolsStudioImport.getArtifactLabel(type);
}

function setStatus(message, options = {}) {
  NotebookToolsUI.setImportStatus(statusBox, {
    message,
    type: options.type || "success",
    loading: options.loading === true,
    done: options.done === true
  });
}

function showOpenNotebook(notebookId, artifactId = "") {
  if (!openNotebookLink || !notebookId) {
    return;
  }

  openNotebookLink.hidden = false;

  if (artifactId && NotebookToolsStore.notebookArtifactUrl) {
    openNotebookLink.textContent = T("Open {thing}", { thing: ntName(getArtifactLabel()) });
    openNotebookLink.href = NotebookToolsStore.notebookArtifactUrl(notebookId, artifactId);
    return;
  }

  openNotebookLink.textContent = T("Open notebook");
  openNotebookLink.href = `https://notebook.google.com/notebook/${encodeURIComponent(notebookId)}`;
}

function syncStudioUi() {
  const artifactLabel = getArtifactLabel();

  if (headerTitle) {
    headerTitle.textContent = T("{thing} from video", { thing: T(artifactLabel) });
  }

  NotebookToolsStudioImport.syncStudioButton(importButton, getSelectedArtifactType());
}

async function runImport() {
  picker.setBusy(true);
  setStatus(isStudioMode ? T("Preparing {thing}…", { thing: ntName(getArtifactLabel()) }) : T("Adding video…"), {
    loading: true
  });

  try {
    if (!youtubeUrl) {
      throw new Error(T("No YouTube video URL was found."));
    }

    const targetNotebook = await picker.resolveTarget();

    if (isStudioMode) {
      const artifactType = getSelectedArtifactType();
      showOpenNotebook(targetNotebook.id);
      await NotebookToolsSettings.openYoutubeStudioTabIfEnabled(targetNotebook.id);

      const result = await NotebookToolsStudioImport.runPipeline({
        notebookId: targetNotebook.id,
        kind: "youtube",
        url: youtubeUrl,
        artifactType,
        onStatus: ({ message, loading, done, type }) => {
          setStatus(message, { loading, done, type });
        }
      });

      showOpenNotebook(targetNotebook.id, result.artifact.id);
      await NotebookToolsSettings.openYoutubeStudioArtifactIfEnabled(
        targetNotebook.id,
        result.artifact.id
      );
      setStatus(T("Ready: {thing}", { thing: T(result.artifactLabel) }), { done: true });
    } else {
      setStatus(T("Sending to NotebookLM…"), { loading: true });
      await NotebookToolsNotebookLM.addYoutubeToNotebookLm(targetNotebook.id, youtubeUrl);
      void globalThis.NotebookToolsStats?.recordImport();
      showOpenNotebook(targetNotebook.id);
      await NotebookToolsSettings.openNotebookIfEnabled(targetNotebook.id);
      setStatus(T("Added to \"{name}\"", { name: targetNotebook.title }), { done: true });
    }

    document.querySelector("#newNotebookLmName").value = "";
    await picker.refresh({ silent: true });
    document.querySelector("#notebookLmSelect").value = targetNotebook.id;

    window.setTimeout(() => {
      window.parent.postMessage({ type: "notebooktools-import-success" }, "*");
    }, SUCCESS_CLOSE_DELAY_MS);
  } catch (error) {
    setStatus(error.message || T("Import failed."), { type: "error" });
  } finally {
    picker.setBusy(false);
  }
}

async function initStudioOptions() {
  if (!isStudioMode || !studioOptions) {
    return;
  }

  studioOptions.hidden = false;

  await NotebookToolsStudioImport.initControls({
    typeSelect: studioArtifactType,
    openTabToggle: studioOpenTabToggle,
    studioButton: importButton,
    onTypeChange: () => syncStudioUi()
  });

  syncStudioUi();
}

function labelPanel() {
  NotebookToolsI18n.apply(document);
  if (headerTitle && !isStudioMode) headerTitle.textContent = T("Send to NotebookLM");
  if (importButton && !isStudioMode) importButton.textContent = T("Send to notebook");
  videoTitle.textContent = pageTitle || T("YouTube video");
}

importButton.addEventListener("click", runImport);
NotebookToolsI18n.onChange(labelPanel);

// Start once the chosen language is loaded
NotebookToolsI18n.ready.catch(() => {}).then(() => {
  labelPanel();
  picker.bind();
  initStudioOptions();
  picker.refresh({ silent: true });
});
