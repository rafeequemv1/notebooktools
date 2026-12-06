/* Translates text that the site's scripts build in English (tool buttons,
   status messages, copy buttons, the prompt library) on translated pages.
   The page loads its language table first (/i18n/<dir>.js sets
   window.NT_UI = { exact: {...}, patterns: [["regex source", "replacement"], ...] }).
   Text a person typed or a tool produced is never touched. */
(function () {
  "use strict";
  const T = window.NT_UI;
  if (!T || !T.exact) return;
  const exact = T.exact;
  const patterns = (T.patterns || []).map(([src, to]) => [new RegExp(`^${src}$`), to]);

  function tr(text) {
    const core = text.trim();
    if (!core) return null;
    if (Object.prototype.hasOwnProperty.call(exact, core)) return text.replace(core, exact[core]);
    for (const [re, to] of patterns) if (re.test(core)) return text.replace(core, core.replace(re, to));
    return null;
  }

  const ATTRS = ["title", "aria-label", "placeholder"];
  // user content, tool output, copyable prompt text and the slides themselves in the editor
  const SKIP = "[data-no-i18n], textarea, pre, code, [contenteditable], .blog-prompt-text, .pl-prompt, .tool-output, .se-stage, .se-thumbs, .se-present-stage, script, style";
  function walk(node) {
    if (node.nodeType === 3) {
      if (node.parentElement?.closest(SKIP)) return;
      const t = tr(node.nodeValue);
      if (t !== null && t !== node.nodeValue) node.nodeValue = t;
      return;
    }
    if (node.nodeType !== 1 || node.closest(SKIP)) return;
    for (const a of ATTRS) {
      const v = node.getAttribute(a);
      if (v) { const t = tr(v); if (t !== null && t !== v) node.setAttribute(a, t); }
    }
    for (const child of node.childNodes) walk(child);
  }

  function start() {
    const main = document.querySelector("main") || document.body;
    walk(main);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "childList") r.addedNodes.forEach(walk);
        else walk(r.target);
      }
    }).observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
