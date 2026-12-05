// Libraries live in the extension's /vendor folder (the website uses /tools/vendor).
window.NT_VENDOR = "/vendor";
// slide-editor.html?mode=infographic: the editor tuned for one NotebookLM infographic
if (new URLSearchParams(location.search).get("mode") === "infographic") {
  document.getElementById("seApp")?.setAttribute("data-mode", "infographic");
  const title = document.querySelector(".sep-title");
  if (title) title.textContent = "Infographic editor";
  document.title = "Infographic editor · NotebookTools";
}
