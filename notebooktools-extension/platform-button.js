const PLATFORM_BUTTON_ID = "notebooktools-platform-action";
const PLATFORM_DROPDOWN_ID = "notebooktools-platform-dropdown";
const PLATFORM_PANEL_ID = "notebooktools-platform-panel";
const PLATFORM_BAR_ID = "notebooktools-platform-bar";

let lastUrl = "";
let renderTimer = null;
let positionListenersBound = false;
let currentPlatform = "";
let pendingImportPayload = null;
let lastAnchorTry = 0;
// Sites where the user turned the button off (Settings → Import buttons on websites).
let disabledPlatforms = new Set();
const APP_SETTINGS_KEY = "notebooktoolsAppSettings";
let firstScheduledAt = 0;

const PLATFORM_ROW_CLASS = "notebooktools-platform-row";
// How often a floating button looks again for a spot in the site's own layout.
const ANCHOR_RETRY_MS = 1500;
// Re-render at least this often while the page keeps changing (streaming chats).
const RENDER_MAX_WAIT_MS = 1000;
const RENDER_QUIET_MS = 300;
// Header "Share" buttons, used to place the button beside them.
const SHARE_LABEL = /^(share|分享|共有|partager|teilen|compartir|condividi|compartilhar)(\s+(chat|conversation|thread))?$/i;

const PLATFORM_HOSTS = {
  chatgpt: ["chatgpt.com", "chat.openai.com"],
  gemini: ["gemini.google.com"],
  x: ["x.com", "twitter.com"],
  claude: ["claude.ai"],
  perplexity: ["perplexity.ai"],
  grok: ["grok.com"],
  kimi: ["kimi.com", "kimi.moonshot.cn"],
  reddit: ["reddit.com", "old.reddit.com"],
  linkedin: ["linkedin.com"],
  googledocs: ["docs.google.com"]
};

// Paths that always count as an importable page. Chat apps also show the button
// whenever their conversation selectors find messages (see CONTENT_DETECT_PLATFORMS).
const PLATFORM_PATHS = {
  chatgpt: /\/(c|g|share)\//,
  gemini: /\/(app|gem|share)(\/|$)/,
  x: /\/status\/|\/article\/|\/i\/article\//,
  claude: /^\/(chat|share)\//,
  perplexity: /^\/(search|page)\//,
  grok: /^\/(c|chat|share)\/|^\/i\/grok/,
  kimi: /^\/(chat|share)\//,
  reddit: /\/comments\//,
  linkedin: /^\/(posts|pulse)\/|^\/feed\/update\//,
  googledocs: /^\/document\/(u\/\d+\/)?d\//
};

const CONTENT_DETECT_PLATFORMS = new Set(["chatgpt", "gemini", "x", "claude", "perplexity", "grok", "kimi"]);
const CONVERSATION_PLATFORMS = new Set(["chatgpt", "gemini", "claude", "perplexity", "grok", "kimi"]);
// Platforms that keep the original full-width top bar when no header anchor exists.
const BAR_FALLBACK_PLATFORMS = new Set(["x"]);
// Google Docs is imported as a pasted-text copy, so say so on the button.
// Translated by English text (i18n.js); English if it isn't loaded
const T = (text) => (window.NotebookToolsI18n ? window.NotebookToolsI18n.tr(text) : text);
const googleDocsLabel = () => T("Copy text to NotebookLM");
// What the pill says everywhere else: the action, not just the app's name
const sendLabel = () => T("Send to NotebookLM");
const googleDocsNote = () => T("Saved as text and won't sync. For a synced source, add it from Google Drive in NotebookLM.");
// Floating pill position per platform (default: top-right, below the site header).
const FLOAT_BOTTOM_PLATFORMS = new Set(["googledocs"]);

function detectPlatform() {
  const host = window.location.hostname.replace(/^www\./, "").toLowerCase();

  if ((host === "x.com" || host === "twitter.com") && /^\/i\/grok/.test(window.location.pathname)) {
    return "grok";
  }

  for (const [platform, hosts] of Object.entries(PLATFORM_HOSTS)) {
    if (hosts.includes(host)) {
      return platform;
    }
  }

  return "";
}

function backgroundBrightness(element) {
  if (!element) {
    return null;
  }

  const match = window.getComputedStyle(element).backgroundColor.match(/rgba?\(([^)]+)\)/);

  if (!match) {
    return null;
  }

  const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);

  if (parts.length < 3 || (parts.length >= 4 && parts[3] === 0)) {
    return null;
  }

  return (parts[0] * 299 + parts[1] * 587 + parts[2] * 114) / 1000;
}

function isDarkTheme() {
  const root = document.documentElement;
  const body = document.body;
  const darkClasses = ["dark", "theme-dark", "theme--dark", "dark-theme", "dark-mode"];

  if (darkClasses.some((name) => root.classList.contains(name) || body?.classList?.contains(name)) ||
      root.getAttribute("data-theme") === "dark" ||
      root.getAttribute("data-mode") === "dark" ||
      root.getAttribute("data-color-mode") === "dark" ||
      root.style.colorScheme === "dark") {
    return true;
  }

  for (const element of [body, root, document.querySelector("main")]) {
    const brightness = backgroundBrightness(element);

    if (brightness !== null) {
      return brightness < 128;
    }
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches === true;
}

function isSupportedPage(platform) {
  const pattern = PLATFORM_PATHS[platform];

  if (!pattern) {
    return false;
  }

  if (pattern.test(window.location.pathname)) {
    return true;
  }

  return CONTENT_DETECT_PLATFORMS.has(platform) &&
    NotebookToolsExtractors.pageHasContent(platform, { specificOnly: true });
}

function getWrapper() {
  return document.getElementById(PLATFORM_BUTTON_ID);
}

function getDropdown() {
  let dropdown = document.getElementById(PLATFORM_DROPDOWN_ID);

  if (!dropdown) {
    dropdown = document.createElement("div");
    dropdown.id = PLATFORM_DROPDOWN_ID;
    dropdown.className = "notebooktools-platform-dropdown";
    document.body.append(dropdown);
  }

  return dropdown;
}

function positionDropdown() {
  const wrapper = getWrapper();
  const dropdown = document.getElementById(PLATFORM_DROPDOWN_ID);
  const button = wrapper?.querySelector("button");

  if (!wrapper || !dropdown || !button || !wrapper.classList.contains("is-open")) {
    return;
  }

  const rect = button.getBoundingClientRect();
  const panelWidth = dropdown.offsetWidth || 288;
  const panelHeight = dropdown.offsetHeight || 320;
  const margin = 8;
  const left = Math.min(
    Math.max(margin, rect.right - panelWidth),
    window.innerWidth - panelWidth - margin
  );
  const belowTop = rect.bottom + 6;
  const aboveTop = rect.top - panelHeight - 6;
  const top = belowTop + panelHeight > window.innerHeight - margin && aboveTop > margin
    ? aboveTop
    : belowTop;

  dropdown.style.left = `${left}px`;
  dropdown.style.top = `${Math.max(margin, top)}px`;
}

function bindPositionListeners() {
  if (positionListenersBound) {
    return;
  }

  positionListenersBound = true;
  window.addEventListener("scroll", positionDropdown, true);
  window.addEventListener("resize", positionDropdown);
}

function closePanel() {
  const wrapper = getWrapper();
  const dropdown = document.getElementById(PLATFORM_DROPDOWN_ID);

  dropdown?.classList.remove("is-open");
  dropdown?.replaceChildren();
  wrapper?.classList.remove("is-open");
  wrapper?.querySelector("button")?.setAttribute("aria-expanded", "false");
  pendingImportPayload = null;
}

function cacheImportPayload(payload) {
  pendingImportPayload = payload;

  try {
    chrome.runtime.sendMessage({
      type: "notebooktools-store-platform-import",
      payload
    });
  } catch (_error) {
    // Background cache is optional.
  }
}

function sendPayloadToPanel(panel) {
  if (!panel?.contentWindow || !pendingImportPayload) {
    return;
  }

  panel.contentWindow.postMessage({
    type: "notebooktools-import-payload",
    payload: pendingImportPayload
  }, "*");
}

async function openPanel(wrapper) {
  const button = wrapper.querySelector("button");
  const platform = currentPlatform;
  let extracted;

  if (wrapper.classList.contains("is-loading")) {
    return;
  }

  wrapper.classList.add("is-loading");
  button?.setAttribute("aria-busy", "true");

  try {
    extracted = await NotebookToolsExtractors.extractForPlatform(platform);
  } catch (error) {
    window.alert(error.message || T("Nothing to import on this page yet."));
    return;
  } finally {
    wrapper.classList.remove("is-loading");
    button?.removeAttribute("aria-busy");
  }

  if (!wrapper.isConnected || platform !== currentPlatform) {
    return;
  }

  cacheImportPayload(extracted);

  const dropdown = getDropdown();
  dropdown.replaceChildren();
  dropdown.classList.toggle("notebooktools-platform-theme-dark", isDarkTheme());

  const panel = document.createElement("iframe");
  const frameUrl = new URL(chrome.runtime.getURL("platform-import.html"));
  frameUrl.searchParams.set("platform", platform);

  panel.id = PLATFORM_PANEL_ID;
  panel.className = "notebooktools-platform-panel";
  panel.title = platform === "googledocs" ? googleDocsLabel() : sendLabel();
  panel.src = frameUrl.toString();
  panel.addEventListener("load", () => {
    sendPayloadToPanel(panel);
  });

  dropdown.append(panel);
  dropdown.classList.add("is-open");
  wrapper.classList.add("is-open");
  wrapper.querySelector("button")?.setAttribute("aria-expanded", "true");

  bindPositionListeners();
  requestAnimationFrame(() => {
    positionDropdown();
    requestAnimationFrame(positionDropdown);
  });
}

function togglePanel(wrapper) {
  if (wrapper.classList.contains("is-open")) {
    closePanel();
    return;
  }

  openPanel(wrapper);
}

function labelButton(button, text) {
  const isGoogleDocs = currentPlatform === "googledocs";
  text.textContent = isGoogleDocs ? googleDocsLabel() : sendLabel();
  button.title = isGoogleDocs
    ? `${googleDocsLabel()}. ${googleDocsNote()}`
    : CONVERSATION_PLATFORMS.has(currentPlatform)
      ? T("Send this conversation to a NotebookLM notebook as a source")
      : T("Send this page to a NotebookLM notebook as a source");
}

// Relabel the button once the chosen language loads, and when it changes
function relabelButton() {
  const wrapper = document.getElementById(PLATFORM_BUTTON_ID);
  const button = wrapper?.querySelector("button");
  const text = wrapper?.querySelector(".notebooktools-platform-text");
  if (button && text) labelButton(button, text);
}
window.NotebookToolsI18n?.ready?.then(relabelButton, () => {});
window.NotebookToolsI18n?.onChange?.(relabelButton);

function createButton() {
  const wrapper = document.createElement("span");
  const button = document.createElement("button");
  const mark = document.createElement("span");
  const text = document.createElement("span");

  wrapper.id = PLATFORM_BUTTON_ID;
  wrapper.className = "notebooktools-platform-action";

  if (isDarkTheme()) {
    wrapper.classList.add("notebooktools-platform-theme-dark");
  }

  mark.className = "notebooktools-platform-mark";
  mark.setAttribute("aria-hidden", "true");
  const markImg = document.createElement("img");
  markImg.src = chrome.runtime.getURL("icons/icon16.png");
  markImg.alt = "";
  markImg.width = 16;
  markImg.height = 16;
  mark.append(markImg);
  text.className = "notebooktools-platform-text";
  button.type = "button";
  labelButton(button, text);
  button.setAttribute("aria-expanded", "false");
  button.append(mark, text);
  wrapper.append(button);

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    togglePanel(wrapper);
  });

  return wrapper;
}

function isShown(element) {
  if (!element) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function firstShown(selector) {
  for (const element of document.querySelectorAll(selector)) {
    if (isShown(element)) {
      return element;
    }
  }

  return null;
}

// The site's own Share button near the top of the page (chat headers).
function findHeaderShareButton(maxTop = 140) {
  for (const element of document.querySelectorAll("button, [role='button']")) {
    if (element.closest(`#${PLATFORM_BUTTON_ID}, #${PLATFORM_DROPDOWN_ID}`)) {
      continue;
    }

    const label = (element.getAttribute("aria-label") || element.textContent || "").trim();

    if (!SHARE_LABEL.test(label)) {
      continue;
    }

    const rect = element.getBoundingClientRect();

    if (rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.top <= maxTop) {
      return element;
    }
  }

  return null;
}

// Where the button goes in the site's own layout, or null to float.
// mode: append (inside node), after / before (next to node),
// row-after (own row below node), list-item (as an <li> in node).
function findAnchor(platform) {
  if (platform === "chatgpt") {
    const node =
      document.querySelector("#conversation-header-actions") ||
      document.querySelector("header [class*='justify-end']") ||
      document.querySelector("header .flex.items-center.gap-2") ||
      document.querySelector("main header > div:last-child") ||
      document.querySelector("main header");
    return node ? { node, mode: "append" } : null;
  }

  if (platform === "gemini") {
    const node =
      document.querySelector("top-bar-actions .right-section") ||
      document.querySelector("top-bar-actions") ||
      document.querySelector(".top-bar-actions") ||
      document.querySelector("header .right-section") ||
      document.querySelector("header");
    return node ? { node, mode: "append" } : null;
  }

  if (platform === "x") {
    const node =
      document.querySelector('[data-testid="primaryColumn"] [role="navigation"]') ||
      document.querySelector('[data-testid="placementTracking"]') ||
      document.querySelector("header nav");
    return node ? { node, mode: "append" } : null;
  }

  if (CONVERSATION_PLATFORMS.has(platform)) {
    // Claude, Perplexity, Grok, Kimi: beside the chat's Share button.
    const share = findHeaderShareButton();
    return share ? { node: share, mode: "after" } : null;
  }

  if (platform === "reddit") {
    const post = firstShown("shreddit-post");

    if (post) {
      return { node: post, mode: "row-after" };
    }

    const oldButtons = firstShown(".thing.link .flat-list.buttons");
    return oldButtons ? { node: oldButtons, mode: "list-item" } : null;
  }

  if (platform === "linkedin") {
    const bar = firstShown(".feed-shared-social-action-bar, .social-details-social-actions");
    return bar ? { node: bar, mode: "append" } : null;
  }

  if (platform === "googledocs") {
    const share = firstShown("#docs-titlebar-share-client-button");

    if (share) {
      return { node: share, mode: "before" };
    }

    const titleButtons = firstShown(".docs-titlebar-buttons");
    return titleButtons ? { node: titleButtons, mode: "prepend" } : null;
  }

  return null;
}

function mountAtAnchor(button, anchor) {
  button.dataset.mount = "anchor";
  button.classList.toggle("notebooktools-platform-docs", currentPlatform === "googledocs");

  if (anchor.mode === "after") {
    anchor.node.after(button);
  } else if (anchor.mode === "before") {
    anchor.node.before(button);
  } else if (anchor.mode === "prepend") {
    anchor.node.prepend(button);
  } else if (anchor.mode === "row-after") {
    const row = document.createElement("div");
    row.className = PLATFORM_ROW_CLASS;
    row.append(button);
    anchor.node.after(row);
  } else if (anchor.mode === "list-item") {
    const item = document.createElement("li");
    item.className = PLATFORM_ROW_CLASS;
    button.classList.add("notebooktools-platform-compact");
    item.append(button);
    anchor.node.append(item);
  } else {
    anchor.node.append(button);
  }
}

// Takes the button out of the page, with the row, list item or bar that held it.
function removeButton() {
  const wrapper = getWrapper();
  const holder = wrapper?.parentElement;

  wrapper?.remove();

  if (holder?.classList.contains(PLATFORM_ROW_CLASS)) {
    holder.remove();
  }

  document.querySelectorAll(`.${PLATFORM_ROW_CLASS}`).forEach((row) => {
    if (!row.querySelector(`#${PLATFORM_BUTTON_ID}`)) {
      row.remove();
    }
  });
  document.getElementById(PLATFORM_BAR_ID)?.remove();
  document.body.classList.remove("notebooktools-platform-bar-active");
}

function mountFloatingBar(button) {
  if (document.getElementById(PLATFORM_BAR_ID)) {
    return;
  }

  const bar = document.createElement("div");
  button.dataset.mount = "bar";
  bar.id = PLATFORM_BAR_ID;
  bar.className = "notebooktools-platform-bar";

  if (isDarkTheme()) {
    bar.classList.add("notebooktools-platform-theme-dark");
  }

  bar.append(button);
  document.body.prepend(bar);
  document.body.classList.add("notebooktools-platform-bar-active");
}

function mountFloatingButton(button) {
  button.dataset.mount = "floating";
  button.classList.add("notebooktools-platform-floating");
  button.classList.toggle("notebooktools-platform-float-bottom", FLOAT_BOTTOM_PLATFORMS.has(currentPlatform));
  document.body.append(button);
}

function renderButton() {
  currentPlatform = detectPlatform();

  if (!currentPlatform || disabledPlatforms.has(currentPlatform) || !isSupportedPage(currentPlatform)) {
    removeButton();
    closePanel();
    return;
  }

  const existing = getWrapper();

  if (existing?.isConnected) {
    existing.classList.toggle("notebooktools-platform-theme-dark", isDarkTheme());

    if (existing.classList.contains("is-open")) {
      positionDropdown();
    }

    // A floating button (or X's top bar) moves into the site's layout once
    // the header has loaded. Looked up at most every ANCHOR_RETRY_MS.
    if (existing.dataset.mount === "anchor" || existing.classList.contains("is-open") ||
        Date.now() - lastAnchorTry < ANCHOR_RETRY_MS) {
      return;
    }

    lastAnchorTry = Date.now();
    const lateAnchor = findAnchor(currentPlatform);

    if (lateAnchor) {
      removeButton();
      existing.classList.remove("notebooktools-platform-floating", "notebooktools-platform-float-bottom");
      mountAtAnchor(existing, lateAnchor);
    }

    return;
  }

  // The button was dropped by a site re-render: clear what held it.
  removeButton();
  lastAnchorTry = Date.now();

  const button = createButton();
  const anchor = findAnchor(currentPlatform);

  if (anchor) {
    mountAtAnchor(button, anchor);
    return;
  }

  if (BAR_FALLBACK_PLATFORMS.has(currentPlatform)) {
    mountFloatingBar(button);
    return;
  }

  mountFloatingButton(button);
}

// Waits for the page to go quiet, but not longer than RENDER_MAX_WAIT_MS,
// so a chat that keeps streaming still gets its button placed.
function scheduleRender() {
  const now = Date.now();

  if (!renderTimer) {
    firstScheduledAt = now;
  }

  window.clearTimeout(renderTimer);
  const wait = Math.max(0, Math.min(RENDER_QUIET_MS, RENDER_MAX_WAIT_MS - (now - firstScheduledAt)));
  renderTimer = window.setTimeout(() => {
    renderTimer = null;
    renderButton();
  }, wait);
}

function watchNavigation() {
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    removeButton();
    closePanel();
    scheduleRender();
  }
}

document.addEventListener(
  "mousedown",
  (event) => {
    const wrapper = getWrapper();
    const dropdown = document.getElementById(PLATFORM_DROPDOWN_ID);
    const target = event.target;

    if (!wrapper?.classList.contains("is-open")) {
      return;
    }

    if (target instanceof Node && (wrapper.contains(target) || dropdown?.contains(target))) {
      return;
    }

    closePanel();
  },
  true
);

window.addEventListener("message", (event) => {
  if (event.data?.type === "notebooktools-request-import") {
    const panel = document.getElementById(PLATFORM_PANEL_ID);

    if (panel?.contentWindow && event.source === panel.contentWindow) {
      sendPayloadToPanel(panel);
    }

    return;
  }

  if (event.data?.type === "notebooktools-import-success") {
    const panel = document.getElementById(PLATFORM_PANEL_ID);

    if (panel?.contentWindow && event.source === panel.contentWindow) {
      closePanel();
    }
  }
});

// Our own button, row and panel changing must not trigger another render.
function isOwnMutation(record) {
  const target = record.target instanceof Element ? record.target : record.target?.parentElement;
  return Boolean(target?.closest?.(`#${PLATFORM_BUTTON_ID}, #${PLATFORM_DROPDOWN_ID}, .${PLATFORM_ROW_CLASS}`));
}

new MutationObserver((records) => {
  if (records.every(isOwnMutation)) {
    return;
  }

  scheduleRender();
}).observe(document.documentElement, {
  childList: true,
  subtree: true
});

function readDisabledPlatforms(settings) {
  const buttons = settings?.importButtons || {};
  disabledPlatforms = new Set(Object.keys(buttons).filter((id) => buttons[id] === false));
}

try {
  chrome.storage.local.get(APP_SETTINGS_KEY, (stored) => {
    readDisabledPlatforms(stored?.[APP_SETTINGS_KEY]);
    scheduleRender();
  });

  // Turning a site off or on in Settings applies to open tabs at once.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[APP_SETTINGS_KEY]) {
      readDisabledPlatforms(changes[APP_SETTINGS_KEY].newValue);
      renderButton();
    }
  });
} catch (_error) {
  // Extension reloaded under this page.
}

lastUrl = window.location.href;
scheduleRender();
window.addEventListener("popstate", watchNavigation);
window.setInterval(watchNavigation, 1000);
