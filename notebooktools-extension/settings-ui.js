const NotebookToolsSettingsUI = (() => {
  let modalEl = null;
  let open = false;

  function renderCardTagToggles(settings) {
    const host = modalEl?.querySelector("#settingsCardTags");

    if (!host) {
      return;
    }

    host.innerHTML = NotebookToolsSettings.CARD_TAG_OPTIONS.map((option) => {
      const checked = NotebookToolsSettings.isCardTagEnabled(settings, option.id) ? " checked" : "";

      return `
        <label class="settings-toggle-row">
          <span class="settings-toggle-copy">
            <span class="settings-toggle-label" data-i18n="${option.labelKey}">${NotebookToolsI18n.t(option.labelKey)}</span>
            <span class="settings-toggle-desc" data-i18n="${option.descKey}">${NotebookToolsI18n.t(option.descKey)}</span>
          </span>
          <input type="checkbox" class="settings-toggle-input" data-card-tag="${option.id}"${checked} />
        </label>
      `;
    }).join("");
  }

  function renderImportButtonToggles(settings) {
    const host = modalEl?.querySelector("#settingsImportButtons");

    if (!host) {
      return;
    }

    host.innerHTML = NotebookToolsSettings.IMPORT_BUTTON_PLATFORMS.map((platform) => {
      const checked = NotebookToolsSettings.isImportButtonEnabled(settings, platform.id) ? " checked" : "";

      return `
        <label class="settings-toggle-row">
          <span class="settings-toggle-copy">
            <span class="settings-toggle-label">${platform.label}</span>
          </span>
          <input type="checkbox" class="settings-toggle-input" data-import-button="${platform.id}"${checked} />
        </label>
      `;
    }).join("");
  }

  async function populateForm() {
    const settings = await NotebookToolsSettings.getAppSettings();
    const theme = await NotebookToolsTheme.get();

    const themeSelect = modalEl?.querySelector("#settingsTheme");
    const languageSelect = modalEl?.querySelector("#settingsLanguage");

    if (themeSelect) {
      themeSelect.value = theme;
    }

    if (languageSelect) {
      languageSelect.value = settings.language || "auto";
    }

    renderCardTagToggles(settings);
    renderImportButtonToggles(settings);
    NotebookToolsI18n.apply(modalEl);
  }

  async function saveFromForm() {
    const theme = modalEl?.querySelector("#settingsTheme")?.value || "light";
    const language = modalEl?.querySelector("#settingsLanguage")?.value || "auto";
    const cardTags = {};

    const importButtons = {};

    modalEl?.querySelectorAll("[data-card-tag]").forEach((input) => {
      cardTags[input.dataset.cardTag] = input.checked;
    });

    modalEl?.querySelectorAll("[data-import-button]").forEach((input) => {
      importButtons[input.dataset.importButton] = input.checked;
    });

    await NotebookToolsTheme.set(theme);
    await NotebookToolsSettings.setAppSettings({ language, cardTags, importButtons });
    await NotebookToolsI18n.init(language);
    NotebookToolsI18n.apply(document);
    await NotebookToolsSettings.notifyChange();
  }

  function showModal() {
    if (!modalEl) {
      return;
    }

    open = true;
    modalEl.hidden = false;
    populateForm();
  }

  function hideModal() {
    if (!modalEl) {
      return;
    }

    open = false;
    modalEl.hidden = true;
  }

  /* ---------- Backup: everything the user made, never sign-in data ---------- */
  const BACKUP_KEYS = ["notebooktoolsNotebookFolders", "notebooktoolsCustomPrompts", "notebooktoolsAppSettings", "notebooktoolsTableColumns", "notebooktoolsSortMode"];
  const BACKUP_PREFIXES = ["notebooktoolsPromptQueue:"];
  const isBackupKey = (key) => BACKUP_KEYS.includes(key) || BACKUP_PREFIXES.some((prefix) => key.startsWith(prefix));

  function backupStatus(text) {
    const el = modalEl?.querySelector("[data-backup-status]");
    if (el) el.textContent = text;
  }

  async function downloadBackup() {
    const all = await chrome.storage.local.get(null);
    const data = Object.fromEntries(Object.entries(all).filter(([key]) => isBackupKey(key)));
    const file = { app: "notebooktools", version: chrome.runtime.getManifest().version, exportedAt: new Date().toISOString(), data };
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `notebooktools-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    const prompts = Array.isArray(data.notebooktoolsCustomPrompts) ? data.notebooktoolsCustomPrompts.length : 0;
    const folders = data.notebooktoolsNotebookFolders?.folders?.length || 0;
    backupStatus(NotebookToolsI18n.tr("Backup downloaded. Prompts: {prompts}, folders: {folders}.", { prompts, folders }));
  }

  async function restoreBackup(fileInput) {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.app !== "notebooktools" || typeof parsed.data !== "object" || !parsed.data) throw new Error(NotebookToolsI18n.tr("This isn't a NotebookTools backup file."));
      const data = Object.fromEntries(Object.entries(parsed.data).filter(([key]) => isBackupKey(key)));
      if (!Object.keys(data).length) throw new Error(NotebookToolsI18n.tr("The backup file is empty."));
      if (!window.confirm(NotebookToolsI18n.tr("Replace your current prompts, folders, tags, favorites and settings with this backup?"))) return;
      await chrome.storage.local.set(data);
      backupStatus(NotebookToolsI18n.tr("Backup restored."));
    } catch (error) {
      backupStatus(error instanceof SyntaxError ? NotebookToolsI18n.tr("This isn't a NotebookTools backup file.") : error.message || NotebookToolsI18n.tr("Couldn't restore the backup."));
    }
  }

  function bind() {
    modalEl?.querySelector('[data-backup="download"]')?.addEventListener("click", () => void downloadBackup().catch((error) => backupStatus(error.message || "Couldn't make the backup.")));
    modalEl?.querySelector('[data-backup="restore"]')?.addEventListener("click", () => modalEl.querySelector("[data-backup-file]")?.click());
    modalEl?.querySelector("[data-backup-file]")?.addEventListener("change", (event) => void restoreBackup(event.target));
    document.querySelectorAll("[data-open-settings]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        showModal();
      });
    });

    modalEl?.querySelectorAll("[data-settings-close]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        event.preventDefault();
        await saveFromForm();
        hideModal();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && open) {
        hideModal();
      }
    });
  }

  function ensureModal() {
    if (document.querySelector("#settingsModal")) {
      modalEl = document.querySelector("#settingsModal");
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div class="nt-modal settings-modal" id="settingsModal" hidden>
        <div class="nt-modal-backdrop" data-settings-close></div>
        <div class="nt-modal-card settings-card" role="dialog" aria-modal="true" aria-labelledby="settingsModalTitle">
          <h2 class="nt-modal-title" id="settingsModalTitle" data-i18n="settings">Settings</h2>
          <div class="settings-fields">
            <label class="settings-field">
              <span class="settings-field-label" data-i18n="theme">Theme</span>
              <select id="settingsTheme" class="settings-select">
                <option value="light" data-tr>White</option>
                <option value="dark" data-tr>Dark</option>
                <option value="midnight" data-tr>Midnight blue</option>
              </select>
            </label>
            <label class="settings-field">
              <span class="settings-field-label" data-i18n="language">Language</span>
              <select id="settingsLanguage" class="settings-select">
                ${NotebookToolsI18n.LANGUAGES.map(
                  (lang) => lang.id === "auto" ? `<option value="auto" data-tr>Same as browser</option>` : `<option value="${lang.id}" lang="${lang.id}">${lang.label}</option>`
                ).join("")}
              </select>
            </label>
          </div>
          <div class="settings-section">
            <h3 class="settings-section-title" data-i18n="cardTags">Card tags</h3>
            <p class="settings-section-hint" data-i18n="cardTagsHint">Choose which labels appear on cards and lists.</p>
            <div class="settings-toggle-list" id="settingsCardTags"></div>
          </div>
          <div class="settings-section">
            <h3 class="settings-section-title" data-i18n="importButtons">Import buttons on websites</h3>
            <p class="settings-section-hint" data-i18n="importButtonsHint">Turn off the Send to NotebookLM button on sites where you don't want it. Right-click import and the toolbar button still work.</p>
            <div class="settings-toggle-list settings-toggle-grid" id="settingsImportButtons"></div>
          </div>
          <div class="settings-section">
            <h3 class="settings-section-title" data-tr>Back up your data</h3>
            <p class="settings-section-hint" data-tr>Your prompts, prompt queues, folders, tags, favorites and settings live only in this browser. Download a backup file to keep them safe or move them to another computer.</p>
            <div class="settings-backup-row">
              <button type="button" class="button compact secondary" data-backup="download" data-tr>Download backup</button>
              <button type="button" class="button compact secondary" data-backup="restore" data-tr>Restore from backup…</button>
              <input type="file" accept="application/json,.json" data-backup-file hidden>
            </div>
            <p class="settings-section-hint" data-backup-status role="status"></p>
          </div>
          <div class="nt-modal-actions">
            <button type="button" class="button compact" data-settings-close data-i18n="done">Done</button>
          </div>
        </div>
      </div>
    `;

    document.body.append(wrapper.firstElementChild);
    modalEl = document.querySelector("#settingsModal");
  }

  function init() {
    ensureModal();
    bind();
  }

  return { init, show: showModal, hide: hideModal };
})();

if (typeof window !== "undefined") {
  window.NotebookToolsSettingsUI = NotebookToolsSettingsUI;
}
