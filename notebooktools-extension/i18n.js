const NotebookToolsI18n = (() => {
  const MESSAGES = {
    en: {
      settings: "Settings",
      theme: "Theme",
      themeLight: "Light",
      themeDark: "Dark",
      language: "Language",
      cardTags: "Card tags",
      cardTagsHint: "Choose which labels appear on cards and lists.",
      importButtons: "Import buttons on websites",
      importButtonsHint: "Turn off the Send to NotebookLM button on sites where you don't want it. Right-click import and the toolbar button still work.",
      done: "Done",
      tabImport: "Import",
      tabBulk: "Bulk",
      tabPrompts: "Prompts",
      openNotebooks: "Open notebooks",
      yourNotebooks: "Your notebooks",
      searchNotebooks: "Search notebooks",
      newNotebook: "New notebook",
      tabSources: "Sources",
      tabStudio: "Studio",
      backNotebooks: "← Notebooks",
      openInNotebookLM: "Open in NotebookLM",
      tagNotebookSources: "Source count",
      tagNotebookSourcesDesc: "Sources pill on notebook cards",
      tagNotebookStudio: "Studio counts",
      tagNotebookStudioDesc: "Cached studio output counts on cards",
      tagNotebookFolder: "Folder column",
      tagNotebookFolderDesc: "Folder name in list view",
      tagSourceType: "Source type",
      tagSourceTypeDesc: "Web, PDF, YouTube badges",
      tagSourceFolder: "Source folders",
      tagSourceFolderDesc: "Folder labels on source rows",
      tagPromptType: "Prompt type",
      tagPromptTypeDesc: "Text, slides, podcast on your prompts",
      tagPromptCategory: "Template style",
      tagPromptCategoryDesc: "Business, pop, artistic on templates",
      autoOpen: "Auto-open"
    },
    es: {
      settings: "Ajustes",
      theme: "Tema",
      themeLight: "Claro",
      themeDark: "Oscuro",
      language: "Idioma",
      cardTags: "Etiquetas en tarjetas",
      cardTagsHint: "Elige qué etiquetas se muestran en tarjetas y listas.",
      importButtons: "Botones de importación en sitios web",
      importButtonsHint: "Desactiva el botón Enviar a NotebookLM en los sitios donde no lo quieras. La importación con clic derecho y el botón de la barra siguen funcionando.",
      done: "Listo",
      tabImport: "Importar",
      tabBulk: "Masivo",
      tabPrompts: "Prompts",
      openNotebooks: "Abrir cuadernos",
      yourNotebooks: "Tus cuadernos",
      searchNotebooks: "Buscar cuadernos",
      newNotebook: "Nuevo cuaderno",
      tabSources: "Fuentes",
      tabStudio: "Estudio",
      backNotebooks: "← Cuadernos",
      openInNotebookLM: "Abrir en NotebookLM",
      tagNotebookSources: "Recuento de fuentes",
      tagNotebookSourcesDesc: "Etiqueta de fuentes en tarjetas",
      tagNotebookFolder: "Columna de carpeta",
      tagNotebookFolderDesc: "Carpeta en vista de lista",
      tagSourceType: "Tipo de fuente",
      tagSourceTypeDesc: "Web, PDF, YouTube",
      tagSourceFolder: "Carpetas de fuentes",
      tagSourceFolderDesc: "Etiquetas de carpeta en fuentes",
      tagPromptType: "Tipo de prompt",
      tagPromptTypeDesc: "Texto, diapositivas, podcast",
      tagPromptCategory: "Estilo de plantilla",
      tagPromptCategoryDesc: "Negocios, pop, artístico",
      autoOpen: "Abrir auto"
    },
    de: {
      settings: "Einstellungen",
      theme: "Design",
      themeLight: "Hell",
      themeDark: "Dunkel",
      language: "Sprache",
      cardTags: "Karten-Tags",
      cardTagsHint: "Wähle, welche Labels auf Karten erscheinen.",
      importButtons: "Import-Buttons auf Websites",
      importButtonsHint: "Schalte den Button „An NotebookLM senden“ auf Seiten aus, wo du ihn nicht willst. Import per Rechtsklick und der Toolbar-Button funktionieren weiter.",
      done: "Fertig",
      tabImport: "Import",
      tabBulk: "Bulk",
      tabPrompts: "Prompts",
      openNotebooks: "Notebooks öffnen",
      yourNotebooks: "Deine Notebooks",
      searchNotebooks: "Notebooks suchen",
      newNotebook: "Neues Notebook",
      tabSources: "Quellen",
      tabStudio: "Studio",
      backNotebooks: "← Notebooks",
      openInNotebookLM: "In NotebookLM öffnen",
      tagNotebookSources: "Quellenanzahl",
      tagNotebookSourcesDesc: "Quellen-Badge auf Karten",
      tagNotebookFolder: "Ordnerspalte",
      tagNotebookFolderDesc: "Ordner in Listenansicht",
      tagSourceType: "Quellentyp",
      tagSourceTypeDesc: "Web, PDF, YouTube",
      tagSourceFolder: "Quellenordner",
      tagSourceFolderDesc: "Ordner-Labels bei Quellen",
      tagPromptType: "Prompt-Typ",
      tagPromptTypeDesc: "Text, Folien, Podcast",
      tagPromptCategory: "Vorlagenstil",
      tagPromptCategoryDesc: "Business, Pop, Artistic",
      autoOpen: "Auto-öffnen"
    },
    fr: {
      settings: "Paramètres",
      theme: "Thème",
      themeLight: "Clair",
      themeDark: "Sombre",
      language: "Langue",
      cardTags: "Tags sur les cartes",
      cardTagsHint: "Choisissez les étiquettes affichées sur les cartes.",
      importButtons: "Boutons d'import sur les sites",
      importButtonsHint: "Désactivez le bouton Envoyer vers NotebookLM sur les sites où vous n'en voulez pas. L'import par clic droit et le bouton de la barre d'outils restent disponibles.",
      done: "Terminé",
      tabImport: "Importer",
      tabBulk: "Lot",
      tabPrompts: "Prompts",
      openNotebooks: "Ouvrir les notebooks",
      yourNotebooks: "Vos notebooks",
      searchNotebooks: "Rechercher",
      newNotebook: "Nouveau notebook",
      tabSources: "Sources",
      tabStudio: "Studio",
      backNotebooks: "← Notebooks",
      openInNotebookLM: "Ouvrir dans NotebookLM",
      tagNotebookSources: "Nombre de sources",
      tagNotebookSourcesDesc: "Badge sources sur les cartes",
      tagNotebookFolder: "Colonne dossier",
      tagNotebookFolderDesc: "Dossier en vue liste",
      tagSourceType: "Type de source",
      tagSourceTypeDesc: "Web, PDF, YouTube",
      tagSourceFolder: "Dossiers sources",
      tagSourceFolderDesc: "Labels dossier sur les sources",
      tagPromptType: "Type de prompt",
      tagPromptTypeDesc: "Texte, slides, podcast",
      tagPromptCategory: "Style modèle",
      tagPromptCategoryDesc: "Business, pop, artistique",
      autoOpen: "Ouverture auto"
    },
    pt: {
      settings: "Configurações",
      theme: "Tema",
      themeLight: "Claro",
      themeDark: "Escuro",
      language: "Idioma",
      cardTags: "Tags nos cards",
      cardTagsHint: "Escolha quais etiquetas aparecem nos cards.",
      importButtons: "Botões de importação nos sites",
      importButtonsHint: "Desative o botão Enviar para o NotebookLM nos sites onde não o quer. A importação pelo clique direito e o botão da barra continuam funcionando.",
      done: "Concluir",
      tabImport: "Importar",
      tabBulk: "Em lote",
      tabPrompts: "Prompts",
      openNotebooks: "Abrir notebooks",
      yourNotebooks: "Seus notebooks",
      searchNotebooks: "Buscar notebooks",
      newNotebook: "Novo notebook",
      tabSources: "Fontes",
      tabStudio: "Estúdio",
      backNotebooks: "← Notebooks",
      openInNotebookLM: "Abrir no NotebookLM",
      tagNotebookSources: "Contagem de fontes",
      tagNotebookSourcesDesc: "Badge de fontes nos cards",
      tagNotebookFolder: "Coluna de pasta",
      tagNotebookFolderDesc: "Pasta na lista",
      tagSourceType: "Tipo de fonte",
      tagSourceTypeDesc: "Web, PDF, YouTube",
      tagSourceFolder: "Pastas de fontes",
      tagSourceFolderDesc: "Labels de pasta nas fontes",
      tagPromptType: "Tipo de prompt",
      tagPromptTypeDesc: "Texto, slides, podcast",
      tagPromptCategory: "Estilo do modelo",
      tagPromptCategoryDesc: "Business, pop, artístico",
      autoOpen: "Abrir auto"
    },
    ja: {
      settings: "設定",
      theme: "テーマ",
      themeLight: "ライト",
      themeDark: "ダーク",
      language: "言語",
      cardTags: "カードタグ",
      cardTagsHint: "カードに表示するラベルを選びます。",
      importButtons: "サイト上のインポートボタン",
      importButtonsHint: "不要なサイトでは「NotebookLM に送信」ボタンをオフにできます。右クリックからのインポートとツールバーのボタンは引き続き使えます。",
      done: "完了",
      tabImport: "インポート",
      tabBulk: "一括",
      tabPrompts: "プロンプト",
      openNotebooks: "ノートブックを開く",
      yourNotebooks: "ノートブック",
      searchNotebooks: "検索",
      newNotebook: "新規ノートブック",
      tabSources: "ソース",
      tabStudio: "スタジオ",
      backNotebooks: "← ノートブック",
      openInNotebookLM: "NotebookLMで開く",
      tagNotebookSources: "ソース数",
      tagNotebookSourcesDesc: "カードのソース数",
      tagNotebookFolder: "フォルダ列",
      tagNotebookFolderDesc: "リストのフォルダ名",
      tagSourceType: "ソース種別",
      tagSourceTypeDesc: "Web、PDF、YouTube",
      tagSourceFolder: "ソースフォルダ",
      tagSourceFolderDesc: "ソース行のフォルダ",
      tagPromptType: "プロンプト種別",
      tagPromptTypeDesc: "テキスト、スライドなど",
      tagPromptCategory: "テンプレート",
      tagPromptCategoryDesc: "ビジネス、ポップなど",
      autoOpen: "自動で開く"
    },
    zh: {
      settings: "设置",
      theme: "主题",
      themeLight: "浅色",
      themeDark: "深色",
      language: "语言",
      cardTags: "卡片标签",
      cardTagsHint: "选择卡片和列表中显示的标签。",
      importButtons: "网站上的导入按钮",
      importButtonsHint: "在不需要的网站上关闭“发送到 NotebookLM”按钮。右键导入和工具栏按钮仍可使用。",
      done: "完成",
      tabImport: "导入",
      tabBulk: "批量",
      tabPrompts: "提示词",
      openNotebooks: "打开笔记本",
      yourNotebooks: "你的笔记本",
      searchNotebooks: "搜索笔记本",
      newNotebook: "新建笔记本",
      tabSources: "来源",
      tabStudio: "工作室",
      backNotebooks: "← 笔记本",
      openInNotebookLM: "在 NotebookLM 中打开",
      tagNotebookSources: "来源数量",
      tagNotebookSourcesDesc: "卡片上的来源数",
      tagNotebookFolder: "文件夹列",
      tagNotebookFolderDesc: "列表视图中的文件夹",
      tagSourceType: "来源类型",
      tagSourceTypeDesc: "网页、PDF、YouTube",
      tagSourceFolder: "来源文件夹",
      tagSourceFolderDesc: "来源行的文件夹标签",
      tagPromptType: "提示词类型",
      tagPromptTypeDesc: "文本、幻灯片、播客",
      tagPromptCategory: "模板风格",
      tagPromptCategoryDesc: "商务、流行、艺术",
      autoOpen: "自动打开"
    }
  };

  // Languages the add-on ships in. id is what Settings stores; locale is the
  // _locales folder. "auto" follows the browser's language.
  const LANGUAGES = [
    { id: "auto", label: "" },
    { id: "en", label: "English", locale: "en" },
    { id: "de", label: "Deutsch", locale: "de" },
    { id: "es", label: "Español", locale: "es" },
    { id: "fr", label: "Français", locale: "fr" },
    { id: "id", label: "Bahasa Indonesia", locale: "id" },
    { id: "it", label: "Italiano", locale: "it" },
    { id: "pt", label: "Português (Brasil)", locale: "pt_BR" },
    { id: "tr", label: "Türkçe", locale: "tr" },
    { id: "vi", label: "Tiếng Việt", locale: "vi" },
    { id: "ja", label: "日本語", locale: "ja" },
    { id: "ko", label: "한국어", locale: "ko" },
    { id: "zh", label: "简体中文", locale: "zh_CN" },
    { id: "zh-TW", label: "繁體中文", locale: "zh_TW" }
  ];
  const BY_ID = Object.fromEntries(LANGUAGES.filter((l) => l.locale).map((l) => [l.id, l]));
  const HTML_LANG = { zh: "zh-CN", "zh-TW": "zh-TW", pt: "pt-BR" };
  const isExtensionPage = typeof location !== "undefined" && location.protocol === "chrome-extension:";
  const hasChromeI18n = typeof chrome !== "undefined" && !!chrome.i18n?.getMessage;

  let currentLang = "en";
  let mode = "auto"; // "auto" uses chrome.i18n (browser language); otherwise `pack`
  let pack = null; // messages.json of the chosen language
  const listeners = new Set();

  // Closest shipped language for a browser language such as "pt-PT" or "zh-HK"
  function matchLanguage(tag) {
    const lower = String(tag || "").toLowerCase().replace("_", "-");
    if (/^zh-(tw|hk|mo|hant)/.test(lower)) return "zh-TW";
    const base = lower.split("-")[0];
    if (base === "in") return "id";
    return BY_ID[base] ? base : "en";
  }

  function browserLanguage() {
    try {
      return matchLanguage(hasChromeI18n && chrome.i18n.getUILanguage ? chrome.i18n.getUILanguage() : navigator.language);
    } catch {
      return "en";
    }
  }

  function fill(text, subs) {
    if (!subs) return text;
    return String(text).replace(/\{(\w+)\}/g, (m, name) => (subs[name] ?? m));
  }

  // t("key", "English text", { n: 3 }): English is the fallback, so code stays readable.
  function t(key, fallback = "", subs) {
    let text = "";
    if (mode === "auto") {
      if (hasChromeI18n && currentLang !== "en") {
        try { text = chrome.i18n.getMessage(key) || ""; } catch { text = ""; }
      }
    } else if (pack) {
      text = pack[key]?.message || "";
    }
    if (!text && currentLang !== "en") text = MESSAGES[currentLang]?.[key] || "";
    if (!text) text = MESSAGES.en[key] || fallback || key;
    return fill(text, subs);
  }

  // Key for an English string: "x" + FNV-1a hash. scripts/i18n-extract.py
  // computes the same key when it collects T("…") strings into _locales.
  function keyOf(english) {
    let h = 0x811c9dc5;
    for (let i = 0; i < english.length; i += 1) {
      h ^= english.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return `x${h.toString(36)}`;
  }

  // tr("Moved to {folder}", { folder }): translate by the English text itself
  function tr(english, subs) {
    return t(keyOf(english), english, subs);
  }

  async function loadPack(locale) {
    const url = chrome.runtime.getURL(`_locales/${locale}/messages.json`);
    if (isExtensionPage) {
      const response = await fetch(url);
      return response.ok ? response.json() : null;
    }
    // Content scripts can't read extension files directly; the background can.
    const reply = await chrome.runtime.sendMessage({ type: "nt-i18n-pack", locale });
    return reply?.ok ? reply.pack : null;
  }

  async function setLanguage(setting) {
    const wanted = !setting || setting === "auto" ? "auto" : BY_ID[setting] ? setting : "auto";
    const browser = browserLanguage();
    currentLang = wanted === "auto" ? browser : wanted;
    // The browser's own language needs no file: chrome.i18n already has it.
    mode = wanted === "auto" || wanted === browser ? "auto" : "pack";
    pack = null;
    if (mode === "pack" && currentLang !== "en") {
      try {
        pack = await loadPack(BY_ID[currentLang].locale);
      } catch {
        pack = null;
      }
    }
    if (isExtensionPage && typeof document !== "undefined") {
      document.documentElement.lang = HTML_LANG[currentLang] || currentLang;
    }
  }

  function apply(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      if (key) node.textContent = t(key, node.dataset.i18nEn || (node.dataset.i18nEn = node.textContent.trim()));
    });

    // data-tr: the element's own English text is the key (see tr)
    root.querySelectorAll("[data-tr]").forEach((node) => {
      if (!node.dataset.trEn) node.dataset.trEn = node.textContent.trim();
      node.textContent = tr(node.dataset.trEn);
    });
    for (const attr of ["placeholder", "title", "aria-label"]) {
      const data = `data-tr-${attr}`;
      root.querySelectorAll(`[${data}]`).forEach((node) => {
        const en = node.getAttribute(data) || node.getAttribute(attr) || "";
        if (!node.getAttribute(data)) node.setAttribute(data, en);
        node.setAttribute(attr, tr(en));
      });
    }

    root.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.dataset.i18nPlaceholder;
      if (!key) return;
      if (!node.dataset.i18nPlaceholderEn) node.dataset.i18nPlaceholderEn = node.getAttribute("placeholder") || "";
      node.setAttribute("placeholder", t(key, node.dataset.i18nPlaceholderEn));
    });

    root.querySelectorAll("[data-i18n-title]").forEach((node) => {
      const key = node.dataset.i18nTitle;
      if (!key) return;
      if (!node.dataset.i18nTitleEn) node.dataset.i18nTitleEn = node.getAttribute("title") || node.getAttribute("aria-label") || "";
      node.setAttribute("title", t(key, node.dataset.i18nTitleEn));
      node.setAttribute("aria-label", t(key, node.dataset.i18nTitleEn));
    });

    root.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      const key = node.dataset.i18nAria;
      if (!key) return;
      if (!node.dataset.i18nAriaEn) node.dataset.i18nAriaEn = node.getAttribute("aria-label") || "";
      node.setAttribute("aria-label", t(key, node.dataset.i18nAriaEn));
    });
  }

  async function init(language) {
    await setLanguage(language);
    if (typeof document !== "undefined") apply();
  }

  // Reads the saved choice. Content scripts await this before drawing UI.
  const SETTINGS_KEY = "notebooktoolsAppSettings";
  async function readSetting() {
    try {
      const stored = await chrome.storage.local.get(SETTINGS_KEY);
      return stored[SETTINGS_KEY]?.language || "auto";
    } catch {
      return "auto";
    }
  }
  const ready = (async () => {
    // Show the browser's language straight away, then the saved choice
    currentLang = browserLanguage();
    await setLanguage(await readSetting());
  })();

  try {
    chrome.storage.onChanged.addListener(async (changes, area) => {
      if (area !== "local" || !changes[SETTINGS_KEY]) return;
      const before = changes[SETTINGS_KEY].oldValue?.language || "auto";
      const after = changes[SETTINGS_KEY].newValue?.language || "auto";
      if (before === after) return;
      await setLanguage(after);
      listeners.forEach((fn) => { try { fn(currentLang); } catch {} });
    });
  } catch {}

  return {
    LANGUAGES,
    t,
    tr,
    keyOf,
    setLanguage,
    apply,
    init,
    ready,
    matchLanguage,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getLanguage: () => currentLang
  };
})();

if (typeof window !== "undefined") {
  window.NotebookToolsI18n = NotebookToolsI18n;
}
// Short globals for shared files: ntT("English {n}", { n }) and ntName("Mind map"),
// a Studio output name inside a sentence (lower case in English only).
globalThis.ntT = NotebookToolsI18n.tr;
globalThis.ntName = (label) => (NotebookToolsI18n.getLanguage() === "en" ? String(label).toLowerCase() : NotebookToolsI18n.tr(label));
