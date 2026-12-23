/* Extension page chrome: once a deck or infographic is open, the brand moves into
   the editor's toolbar so the top of the page is a single row. The separate
   header stays only on the start screen. */
(() => {
  const head = document.querySelector(".sep-head");
  const brand = head?.querySelector(".sep-brand");
  if (!head || !brand) return;
  const note = head.querySelector(".sep-note")?.textContent || "";
  let editor = null;

  function attach() {
    editor = document.getElementById("seEditor");
    const group = editor?.querySelector(".se-bar .se-bar-group");
    if (!group) return false;
    if (!group.querySelector(".sep-bar-brand")) {
      const slot = document.createElement("a");
      slot.className = "sep-bar-brand";
      slot.href = brand.getAttribute("href");
      slot.title = note ? `NotebookTools · ${note}` : "NotebookTools";
      slot.innerHTML = brand.innerHTML;
      group.prepend(slot);
    }
    const sync = () => { head.hidden = !editor.hidden; };
    new MutationObserver(sync).observe(editor, { attributes: true, attributeFilter: ["hidden"] });
    sync();
    return true;
  }

  if (!attach()) {
    const watch = new MutationObserver(() => { if (attach()) watch.disconnect(); });
    watch.observe(document.body, { childList: true, subtree: true });
  }
})();
