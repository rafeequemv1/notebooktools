/* NotebookLM slide deck editor: open a slide deck PDF (or slide images),
   OCR turns the text into editable boxes, edit everything, export PPTX,
   PDF or PNG. Runs entirely in the browser. Uses NTPdf + NTSlides.

   Layout: top bar (file, insert, view, export) · format strip that changes
   with the selection · slides | stage | inspector (Design / Motion). */
(() => {
  // the sample infographic sits next to this script (the website's /tools, the extension's /slide-editor)
  const IG_SAMPLE = new URL("samples/notebooklm-style-infographic.png", (document.currentScript && document.currentScript.src) || location.href).href;
  const P = NTPdf;
  const S = NTSlides;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = NTTools.esc;
  const app = $("#seApp");
  // Infographic page: same editor, tuned for one tall image (NotebookLM infographic)
  const IG = app.dataset.mode === "infographic";
  // Infographics: cards, tiles and banners become shapes, line icons become pictures of their own
  const readOpts = (objects) => (IG && objects ? { objects, shapes: true, icons: true } : { objects });
  const PRIMARY = IG ? { act: "png-one", label: "Download PNG" } : { act: "pptx", label: "Download PowerPoint" };
  if (!app) return;

  const FONTS = ["Arial", "Helvetica", "Georgia", "Times New Roman", "Verdana", "Trebuchet MS", "Courier New"];
  const PALETTE = [
    "#ffffff", "#f1f3f4", "#bdc1c6", "#80868b", "#3c4043", "#1f1f1f", "#000000",
    "#d93025", "#e8710a", "#f9ab00", "#188038", "#12b5cb", "#0b57d0", "#a142f4",
    "#fad2cf", "#feefc3", "#fde293", "#ceead6", "#cbf0f8", "#d2e3fc", "#e9d2fd"
  ];
  const SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 88, 104, 128, 160, 200];
  const SPACING = [1, 1.15, 1.2, 1.35, 1.5, 2];
  const WIDTHS = [0, 1, 2, 3, 4, 6, 8, 12];
  const CM_WIDE = 33.867; // 13.333 in slide

  const TRANSITIONS = [
    ["none", "None"], ["fade", "Fade"], ["push", "Push"], ["wipe", "Wipe"],
    ["split", "Split"], ["cover", "Cover"], ["uncover", "Uncover"], ["cut", "Cut"],
    ["bars", "Bars"], ["dissolve", "Dissolve"], ["circle", "Circle"], ["zoom", "Zoom"]
  ];
  const ENTRANCES = [["none", "None"], ["appear", "Appear"], ["fade", "Fade"], ["fly", "Fly in"], ["rise", "Rise"], ["zoom", "Zoom"], ["wipe", "Wipe"]];
  const DURATIONS = [[0.3, "Quick"], [0.5, "Normal"], [0.8, "Slow"], [1.2, "Very slow"]];

  const deck = { id: null, title: "slides", slides: [], source: null, createdAt: 0 };
  let cur = 0;
  let selected = null; // element id
  let editing = null; // element id being typed into
  let zoom = 0.5;
  let showOriginal = false;
  let queue = Promise.resolve();
  let history = [];
  let future = [];
  let tab = "design"; // inspector tab
  let clipboard = null;

  /* ---------- Shell ---------- */
  app.innerHTML = `
    <div class="se-start" id="seStart">
      <div class="se-ghost" id="seGhost" aria-hidden="true" inert></div>
      <div class="se-start-card">
      <div id="seDrop"></div>
      <div class="se-opts">
      <label class="se-ocr-opt"><input type="checkbox" id="seOcr" checked> Editable text (OCR)</label>
      <label class="se-ocr-opt"><input type="checkbox" id="seObjects" checked> Movable pictures and shapes</label>
      </div>
      <section class="se-recent" id="seRecent" hidden aria-label="Your presentations"></section>
      </div>
    </div>
    <div class="se-editor" id="seEditor" hidden>
      <header class="se-bar">
        <div class="se-bar-group">
          <button type="button" class="se-btn" data-act="new" title="Open another deck">${ico("upload")}<span>Open</span></button>
          <span class="se-count" id="seCount"></span>
          <span class="se-chip" id="seProgress" hidden></span>
          <button type="button" class="se-btn se-doubt-btn" id="seDoubtBtn" data-act="check-words" title="Words the reader wasn't sure of" hidden></button>
        </div>
        <div class="se-bar-group">
          <button type="button" class="se-btn is-icon" data-act="undo" title="Undo (Ctrl+Z)" aria-label="Undo (Ctrl+Z)">${ico("undo")}</button>
          <button type="button" class="se-btn is-icon" data-act="redo" title="Redo (Ctrl+Shift+Z)" aria-label="Redo (Ctrl+Shift+Z)">${ico("redo")}</button>
          <span class="se-sep"></span>
          <button type="button" class="se-btn" data-act="add-text" title="Add a text box">${ico("text")}<span>Text</span></button>
          <button type="button" class="se-btn" data-pop="shapes" title="Add a shape">${ico("shapes")}<span>Shape</span>${ico("caret", 12)}</button>
          <button type="button" class="se-btn" data-act="add-image" title="Add a picture">${ico("image")}<span>Picture</span></button>
          <button type="button" class="se-btn" data-act="add-table" title="Add a table">${ico("table")}<span>Table</span></button>
          <button type="button" class="se-btn" data-pop="charts" title="Add a chart">${ico("chart")}<span>Chart</span>${ico("caret", 12)}</button>
          <span class="se-sep"></span>
          <button type="button" class="se-btn" data-act="original" title="Compare with the original slide">${ico("eye")}<span>Original</span></button>
          <button type="button" class="se-btn" data-pop="translate" title="Translate the slides into another language">${ico("globe")}<span>Translate</span></button>
          <button type="button" class="se-btn" data-pop="restyle" title="Restyle every slide: theme, fonts, colours, your logo, find and replace">${ico("palette")}<span>Restyle</span></button>
        </div>
        <div class="se-bar-group">
          <button type="button" class="se-btn" data-act="present" title="Present from this slide (F5)">${ico("play")}<span>Present</span></button>
          <button type="button" class="se-btn is-icon" data-act="full" title="Full-screen editor" aria-label="Full-screen editor">${ico("expand")}</button>
          <div class="se-split">
            <button type="button" class="se-btn is-primary" data-act="${PRIMARY.act}">${ico("download")}<span>${PRIMARY.label}</span></button>
            <button type="button" class="se-btn is-primary is-caret" data-act="menu" aria-label="More formats" aria-haspopup="menu">${ico("caret")}</button>
            <div class="se-menu" id="seMenu" hidden role="menu">
              <button type="button" role="menuitem" data-act="pptx">PowerPoint (.pptx), editable</button>
              <button type="button" role="menuitem" data-act="gslides">Google Slides (editable)</button>
              <button type="button" role="menuitem" data-act="pdf">PDF with real text</button>
              <button type="button" role="menuitem" data-act="png">PNG images (.zip)</button>
              <button type="button" role="menuitem" data-act="png-one">${IG ? "Edited image (.png)" : "This slide as PNG"}</button>
              <button type="button" role="menuitem" data-act="pictures">All pictures (.zip)</button>
            </div>
          </div>
        </div>
      </header>
      <div class="se-readbar" id="seReadBar" hidden role="progressbar" aria-label="Reading the slides" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <div class="se-fmt" id="seFmt" role="toolbar" aria-label="Format"></div>
      <div class="se-fixbar" id="seFixBar" role="group" aria-label="Check words" hidden></div>
      <div class="se-body">
        <aside class="se-pages" aria-label="Slides">
          <p class="se-label">Slides</p>
          <div class="se-thumbs" id="seThumbs"></div>
          <button type="button" class="se-add-slide" data-act="add-slide">${ico("plus")} New slide</button>
          ${IG ? "" : `<button type="button" class="se-add-slide" data-act="add-deck" title="Add slides from another deck">${ico("layers")} Add from a deck</button>`}
        </aside>
        <div class="se-stage-wrap" id="seWrap"><div class="se-stage" id="seStage"></div></div>
        <aside class="se-props" id="seProps" aria-label="Inspector"></aside>
      </div>
      <div class="se-loader" id="seLoader" hidden aria-live="polite">
        <div class="se-loader-card">
          <p class="se-loader-title" id="seLoaderTitle">Opening your deck</p>
          <div class="se-loader-strip" id="seLoaderStrip"></div>
          <div class="se-loader-bar"><i id="seLoaderBar"></i></div>
          <p class="se-loader-text" id="seLoaderText"></p>
        </div>
      </div>
      <p class="se-status" id="seStatus" role="status"></p>
      <div class="se-pop" id="sePop" hidden></div>
    </div>
    <div class="se-present" id="sePresent" hidden><canvas></canvas><p class="se-present-hint">Click or → for next · ← back · Esc to exit</p></div>
    <input type="file" id="seImageInput" accept="image/*" hidden>`;

  /* ---------- Start screen: a still preview of the full editor behind the drop zone ---------- */
  function ghostSlide(n) {
    const t = (x, y, size, text, fill = "#1f1f1f", weight = 500) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" font-family="Google Sans, Roboto, Arial, sans-serif">${text}</text>`;
    const slides = [
      `<rect width="960" height="540" fill="#16233f"/><circle cx="800" cy="120" r="170" fill="#22345c"/><circle cx="880" cy="430" r="110" fill="#2c4373"/><circle cx="760" cy="150" r="54" fill="#f6d36b"/>${t(72, 250, 64, "Sleep and Memory", "#fff", 600)}${t(74, 306, 26, "How the brain files away the day", "#b9c6e4", 400)}<rect x="74" y="352" width="120" height="6" rx="3" fill="#f6d36b"/>`,
      `<rect width="960" height="540" fill="#fbfaf7"/>${t(64, 104, 44, "Why sleep matters", "#1f1f1f", 600)}${[0, 1, 2].map((i) => `<circle cx="78" cy="${190 + i * 70}" r="7" fill="#0b57d0"/>${t(100, 200 + i * 70, 26, ["Memories settle during deep sleep", "Dreams replay what we learned", "Seven hours keeps recall sharp"][i], "#3c4043", 400)}`).join("")}<rect x="590" y="150" width="310" height="300" rx="22" fill="#dfe8fb"/><circle cx="745" cy="280" r="74" fill="#16233f"/><circle cx="772" cy="262" r="62" fill="#dfe8fb"/><circle cx="660" cy="200" r="6" fill="#0b57d0"/><circle cx="840" cy="390" r="8" fill="#0b57d0"/><circle cx="820" cy="190" r="5" fill="#0b57d0"/>`,
      `<rect width="960" height="540" fill="#fff"/>${t(64, 100, 40, "Recall after one night", "#1f1f1f", 600)}${[[160, 150, "#c2d5f7", "No sleep"], [360, 250, "#8ab4f8", "4 hours"], [560, 330, "#4c8df6", "7 hours"], [760, 360, "#0b57d0", "9 hours"]].map(([x, h, c, l]) => `<rect x="${x - 50}" y="${450 - h}" width="100" height="${h}" rx="10" fill="${c}"/>${t(x - 44, 488, 20, l, "#5f6368", 400)}`).join("")}<rect x="64" y="450" width="832" height="2" fill="#dadce0"/>`,
      `<rect width="960" height="540" fill="#f3efe7"/>${t(64, 100, 40, "Three stages of a night", "#1f1f1f", 600)}${[["#f6d36b", "Light"], ["#8ab4f8", "Deep"], ["#e8a0bf", "REM"]].map(([c, l], i) => `<rect x="${80 + i * 280}" y="180" width="240" height="220" rx="24" fill="${c}"/>${t(110 + i * 280, 360, 30, l, "#1f1f1f", 600)}<circle cx="${140 + i * 280}" cy="240" r="26" fill="#fff" opacity="0.7"/>`).join("")}`,
    ];
    return `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${slides[n]}</svg>`;
  }

  function buildGhost() {
    const ghost = $("#seGhost");
    const editor = $("#seEditor");
    if (!ghost || !editor) return;
    const part = (sel) => {
      const node = editor.querySelector(sel).cloneNode(true);
      [node, ...node.querySelectorAll("*")].forEach((x) => {
        [...x.attributes].forEach((a) => { if (a.name === "id" || a.name.startsWith("data-") || a.name === "role" || a.name.startsWith("aria-")) x.removeAttribute(a.name); });
        if (x.tagName === "BUTTON" || x.tagName === "INPUT") x.tabIndex = -1;
      });
      node.querySelector(".se-menu")?.remove();
      node.querySelectorAll("[hidden]").forEach((x) => x.removeAttribute("hidden"));
      return node;
    };
    const bar = part(".se-bar");
    const count = bar.querySelector(".se-count");
    if (count) count.textContent = IG ? "1 infographic" : "4 slides";
    bar.querySelector(".se-chip")?.remove();
    const fmt = part(".se-fmt");
    fmt.innerHTML = `<span class="se-fmt-title">Text</span>
      <span class="se-ghost-pill" style="width:118px">Google Sans</span><span class="se-ghost-pill" style="width:46px">44</span><span class="se-sep"></span>
      <span class="se-btn is-icon"><b>B</b></span><span class="se-btn is-icon"><i>I</i></span><span class="se-btn is-icon"><u>U</u></span><span class="se-sep"></span>
      <span class="se-ghost-dot" style="background:#1f1f1f"></span><span class="se-ghost-dot" style="background:#0b57d0"></span><span class="se-ghost-dot" style="background:#e37400"></span><span class="se-sep"></span>
      <span class="se-btn is-icon">${ico("text")}</span>`;
    const body = part(".se-body");
    if (IG) {
      const img = `<img src="${IG_SAMPLE}" alt="" loading="lazy">`;
      body.querySelector(".se-thumbs").innerHTML = `<span class="se-thumb is-on is-tall"><span class="se-thumb-n">1</span><span class="se-thumb-img">${img}</span></span>`;
      body.querySelector(".se-stage-wrap").innerHTML = `<div class="se-ghost-stage is-tall">${img}<span class="se-ghost-sel" style="left:6.5%;top:6.5%;width:70%;height:12%">${["nw", "ne", "se", "sw"].map((d) => `<i class="se-handle is-${d}"></i>`).join("")}</span></div>`;
    } else {
    body.querySelector(".se-thumbs").innerHTML = [0, 1, 2, 3].map((i) => `<span class="se-thumb${i === 1 ? " is-on" : ""}"><span class="se-thumb-n">${i + 1}</span><span class="se-thumb-img">${ghostSlide(i)}</span></span>`).join("");
    body.querySelector(".se-stage-wrap").innerHTML = `<div class="se-ghost-stage">${ghostSlide(1)}<span class="se-ghost-sel" style="left:5.6%;top:11%;width:44%;height:12%">${["nw", "ne", "se", "sw"].map((d) => `<i class="se-handle is-${d}"></i>`).join("")}</span></div>`;
    }
    body.querySelector(".se-props").innerHTML = `
      <div class="se-tabs"><button type="button" class="is-on">Design</button><button type="button">Motion</button></div>
      <p class="se-label">Title text</p>
      <div class="se-field"><span>Text</span><span class="se-ghost-box">Why sleep matters</span></div>
      <div class="se-field"><span>Position (cm)</span><div class="se-grid2"><span class="se-ghost-box">X 1.90</span><span class="se-ghost-box">Y 1.60</span></div></div>
      <div class="se-field"><span>Size (cm)</span><div class="se-grid2"><span class="se-ghost-box">W 14.90</span><span class="se-ghost-box">H 2.30</span></div></div>
      <div class="se-field"><span>Speaker notes</span><span class="se-ghost-box is-tall">Start with the question: how many hours did you sleep?</span></div>`;
    ghost.replaceChildren(bar, fmt, body);
  }

  function ico(name, size = 16) {
    const d = {
      upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
      undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
      redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
      text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
      shapes: '<circle cx="8" cy="8" r="4.5"/><path d="M13 13h7.5v7.5H13z"/><path d="m4 20.5 3.5-6 3.5 6z"/>',
      rect: '<rect x="4" y="6" width="16" height="12"/>',
      rounded: '<rect x="4" y="6" width="16" height="12" rx="4"/>',
      ellipse: '<ellipse cx="12" cy="12" rx="8" ry="6"/>',
      triangle: '<path d="M12 5 20.5 19h-17z"/>',
      line: '<path d="M5 19 19 5"/>',
      arrow: '<path d="M5 19 19 5M10 5h9v9"/>',
      image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m20.5 16-5-5-8 8"/>',
      table: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 10h17M3.5 14.5h17M10 5v14"/>',
      chart: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',
      bars: '<path d="M4 4v16M8 7h9M8 12h12M8 17h6"/>',
      trend: '<path d="M4 20h16M4 15l5-5 4 3 7-8"/>',
      pie: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12V3.5M12 12l7 5"/>',
      ring: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
      eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
      play: '<path d="M7 5v14l11-7z"/>',
      expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
      download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>',
      caret: '<path d="m6 9 6 6 6-6"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      minus: '<path d="M5 12h14"/>',
      copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
      trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
      layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>',
      front: '<rect x="8" y="8" width="12" height="12" rx="2" fill="currentColor" fill-opacity=".25"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>',
      forward: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 13V5a1 1 0 0 1 1-1h8"/>',
      backward: '<rect x="4" y="4" width="12" height="12" rx="2"/><path d="M20 11v8a1 1 0 0 1-1 1h-8"/>',
      back: '<rect x="4" y="4" width="12" height="12" rx="2" fill="currentColor" fill-opacity=".25"/><path d="M20 8v11a1 1 0 0 1-1 1H8"/>',
      left: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
      center: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
      right: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
      justify: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>',
      vtop: '<path d="M4 4h16M12 8v12M8 12l4-4 4 4"/>',
      vmiddle: '<path d="M4 12h16M12 3v5M12 16v5M9 6l3 2 3-2M9 18l3-2 3 2"/>',
      vbottom: '<path d="M4 20h16M12 4v12M8 12l4 4 4-4"/>',
      bullets: '<circle cx="5" cy="7" r="1.3" fill="currentColor"/><circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="5" cy="17" r="1.3" fill="currentColor"/><path d="M10 7h10M10 12h10M10 17h10"/>',
      numbers: '<path d="M4 5h1.5v4M4 9h3M4 14.5c0-1 2.8-1 2.8.4 0 1-2.8 2.1-2.8 3.1h3M10 7h10M10 12h10M10 17h10"/>',
      lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
      unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.5"/>',
      rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4.5h-4.5"/>',
      flip: '<path d="M12 3v18M8 7 4 12l4 5V7ZM16 7l4 5-4 5V7Z"/>',
      alL: '<path d="M4 3v18M8 7h12v4H8zM8 14h7v4H8z"/>',
      alC: '<path d="M12 3v18M6 7h12v4H6zM8.5 14h7v4h-7z"/>',
      alR: '<path d="M20 3v18M4 7h12v4H4zM9 14h7v4H9z"/>',
      alT: '<path d="M3 4h18M7 8v12h4V8zM14 8v7h4V8z"/>',
      alM: '<path d="M3 12h18M7 6v12h4V6zM14 8.5v7h4v-7z"/>',
      alB: '<path d="M3 20h18M7 4v12h4V4zM14 9v7h4V9z"/>',
      spacing: '<path d="M11 6h9M11 12h9M11 18h9M5 4v16M3 6l2-2 2 2M3 18l2 2 2-2"/>',
      palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10" cy="7.5" r="1.2"/><circle cx="14.5" cy="7.5" r="1.2"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
      motion: '<path d="M4 17c3-8 7-8 9-3s5 5 7-3"/><circle cx="20" cy="8" r="1.4" fill="currentColor"/>',
      design: '<path d="M4 20 15 9M14 4l6 6M12.5 5.5l6 6"/><path d="M4 20l1-4 3 3z"/>',
      sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
    }[name];
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  }

  const slide = () => deck.slides[cur];
  const find = (idv) => slide()?.elements.find((e) => e.id === idv);
  const isShape = (el) => el && (el.type === "rect" || el.type === "ellipse" || el.type === "triangle");
  const status = (msg, type = "") => {
    const el = $("#seStatus");
    el.textContent = msg || "";
    el.className = `se-status${type ? ` is-${type}` : ""}`;
  };
  // Usage events on the website (not in the extension's copy of the editor)
  const onWeb = /^https?:$/.test(location.protocol);
  const track = (name, props) => { try { if (onWeb && typeof window.piqo === "function") window.piqo(name, IG ? { ...props, mode: "infographic" } : props); } catch (_e) { /* analytics never breaks the editor */ } };
  const STORE_URL = "https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj";
  // Website only: a quiet, always-there way to get the editor inside NotebookLM
  (() => {
    if (!onWeb) return;
    const browser = document.documentElement.getAttribute("data-browser") || "chrome";
    if (browser === "mobile" || browser === "other") return;
    const after = document.querySelector('#seEditor .se-pages .se-add-slide:last-of-type');
    if (!after) return;
    const a = document.createElement("a");
    a.className = "se-side-install";
    a.href = STORE_URL;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = "Free extension: an Edit deck button on every slide deck in NotebookLM";
    a.innerHTML = `<img src="/assets/logo-mark-32.png" alt="" width="20" height="20"><span><b>Edit decks inside NotebookLM</b><small>Free extension · no PDF download</small></span>`;
    a.addEventListener("click", () => track("Editor install prompt", { action: "sidebar" }));
    after.after(a);
  })();
  // After the first download of a visit: Pro, for people who make decks under their own brand.
  // Later downloads get the extension prompt below. Pro users only ever see that one.
  const BUY_URL = "https://checkout.dodopayments.com/buy/pdt_0NqwhiU4r4xHT1O5izA99?quantity=1&metadata_app=notebooktools&singlePage=true&redirect_url=https%3A%2F%2Fwww.notebooktools.com%2F%3Fcheckout%3Dsuccess%23pricing";
  async function afterDownload(kind) {
    if (!onWeb || document.querySelector(".se-install")) return;
    let pro = false, seen = false;
    try { pro = (await window.NTAuth?.getProfile())?.plan === "pro"; } catch (_e) { /* signed out */ }
    try { seen = localStorage.getItem("ntEditorProHidden") === "1" || sessionStorage.getItem("ntEditorProShown") === "1"; } catch (_e) { /* storage blocked */ }
    if (pro || seen || IG) return installPrompt(kind);
    try { sessionStorage.setItem("ntEditorProShown", "1"); } catch (_e) { /* ignore */ }
    const browser = document.documentElement.getAttribute("data-browser") || "chrome";
    const addon = browser !== "mobile" && browser !== "other";
    const card = document.createElement("aside");
    card.className = "se-install se-pro";
    card.setAttribute("role", "status");
    card.innerHTML = `
      <div class="se-install-text">
        <p class="se-install-kicker">${kind === "pptx" ? "Your PowerPoint is downloading." : "Your download has started."}</p>
        <p class="se-install-title">Want your logo and colors on every deck?</p>
        <ul class="se-install-points">
          <li>Save your logo, colors and fonts as a brand kit</li>
          <li>Apply it to any deck in one click</li>
          <li>Pay once, no subscription. Full refund within 14 days</li>
        </ul>
        ${addon ? "" : '<p class="se-pro-note">The other Pro tools need Chrome, Edge or Brave on a computer.</p>'}
        <div class="se-install-actions">
          <a class="se-btn is-primary" href="${BUY_URL}" data-pro="buy">Get Pro for $49</a>
          <button type="button" class="se-btn" data-pro="try">Try it on this deck</button>
          <button type="button" class="se-install-never" data-pro="later">Not now</button>
        </div>
        ${addon ? `<a class="se-pro-addon" href="${STORE_URL}" target="_blank" rel="noopener noreferrer" data-pro="addon">Or get the free Chrome add-on</a>` : ""}
      </div>`;
    card.addEventListener("click", (event) => {
      const act = event.target.closest("[data-pro]")?.dataset.pro;
      if (!act) return;
      track("Editor Pro offer", { label: act, action: act, format: kind });
      if (act === "buy") return; // auth.js opens the checkout
      if (act === "later") { try { localStorage.setItem("ntEditorProHidden", "1"); } catch (_e) { /* ignore */ } }
      card.remove();
      if (act === "try") setTimeout(() => reopenRestyle(false), 0); // after this click, which would close it
    });
    (document.querySelector(".se-app") || document.body).append(card);
    track("Editor Pro offer", { label: "shown", action: "shown", format: kind });
  }
  // After a download on the website: the extension puts this editor inside NotebookLM
  function installPrompt(kind) {
    if (!onWeb || document.querySelector(".se-install")) return;
    // Phones, Safari and Firefox can't install the extension
    const browser = document.documentElement.getAttribute("data-browser") || "chrome";
    if (browser === "mobile" || browser === "other") return;
    try {
      if (localStorage.getItem("ntEditorInstallHidden") === "1" || sessionStorage.getItem("ntEditorInstallShown") === "1") return;
      sessionStorage.setItem("ntEditorInstallShown", "1");
    } catch (_e) { /* storage blocked: still show once */ }
    const what = kind === "pptx" ? "Your PowerPoint is downloading." : "Your download has started.";
    const card = document.createElement("aside");
    card.className = "se-install";
    card.setAttribute("role", "status");
    card.innerHTML = `
      <div class="se-install-text">
        <p class="se-install-kicker">${what}</p>
        <p class="se-install-title">Next deck: one click in NotebookLM, no PDF</p>
        <div class="se-install-demo" aria-hidden="true">
          <span class="se-install-deck"><i></i><b>Slide deck</b><small>12 slides</small></span>
          <span class="se-install-edit">${ico("text", 14)} Edit deck</span>
        </div>
        <ul class="se-install-points">
          <li>An Edit deck button on every NotebookLM slide deck</li>
          <li>Opens here already read, with your edits saved</li>
          <li>Free · no account needed</li>
        </ul>
        <div class="se-install-actions">
          <a class="se-btn is-primary" href="${STORE_URL}" target="_blank" rel="noopener noreferrer" data-install="go">${browser === "edge" ? "Add to Edge, free" : "Add to Chrome, free"}</a>
          <button type="button" class="se-btn" data-install="later">Not now</button>
          <button type="button" class="se-install-never" data-install="never">Don't show again</button>
        </div>
      </div>`;
    card.addEventListener("click", (event) => {
      const act = event.target.closest("[data-install]")?.dataset.install;
      if (!act) return;
      track("Editor install prompt", { action: act, format: kind });
      if (act === "never") { try { localStorage.setItem("ntEditorInstallHidden", "1"); } catch (_e) { /* ignore */ } }
      card.remove();
    });
    (document.querySelector(".se-app") || document.body).append(card);
    track("Editor install prompt", { action: "shown", format: kind });
  }
  const elName = (el) => el.type === "text" ? `“${String(el.text).replace(/\s+/g, " ").slice(0, 28)}${el.text.length > 28 ? "…" : ""}”` : { rect: "Rectangle", ellipse: "Ellipse", triangle: "Triangle", line: el.arrow ? "Arrow" : "Line", image: "Picture", table: "Table", chart: "Chart" }[el.type] || "Item";
  const animsOf = (s) => s.elements.filter((e) => e.anim && e.anim.type && e.anim.type !== "none").sort((a, b) => (a.anim.order || 0) - (b.anim.order || 0));

  /* ---------- History ---------- */
  function snapshot() {
    return JSON.stringify({ cur, lang: deck.lang || null, got: arrived.length, order: deck.slides.map((s) => s.id), slides: deck.slides.map((s) => ({ id: s.id, status: s.status, bgMode: s.bgMode, bgColor: s.bgColor, notes: s.notes, transition: s.transition || null, elements: s.elements })) });
  }
  const canvases = new Map(); // slide id → slide (keeps its canvases across undo)
  let arrived = []; // ids of the opened deck's slides, as they came in
  function commit() {
    deck.slides.forEach((x) => canvases.set(x.id, x));
    history.push(snapshot());
    if (history.length > 80) history.shift();
    future = [];
    scheduleSave();
  }
  function restore(json) {
    const data = JSON.parse(json);
    deck.slides.forEach((s) => canvases.set(s.id, s));
    // (slides that came in after this was noted stay, at the end)
    const order = [...data.order, ...arrived.slice(data.got ?? arrived.length).filter((idv) => !data.order.includes(idv))];
    deck.slides = order.filter((idv) => canvases.has(idv)).map((idv) => {
      const base = canvases.get(idv);
      const saved = data.slides.find((s) => s.id === idv);
      if (!saved) return base;
      // Saved before this slide's text was read: keep the text found since
      // (restoring the empty list would leave a cleaned slide with no text)
      const readSince = saved.status !== "done" && base.status === "done";
      const kept = new Set(saved.elements.map((e) => e.id));
      const elements = readSince ? base.elements.filter((e) => e.ocr || e.detected || kept.has(e.id)) : JSON.parse(JSON.stringify(saved.elements));
      return Object.assign(base, { bgMode: saved.bgMode, bgColor: saved.bgColor, notes: saved.notes, transition: saved.transition, elements });
    });
    cur = Math.min(data.cur, deck.slides.length - 1);
    deck.lang = data.lang || null;
    selected = null;
    renderAll();
  }
  function undo() {
    if (!history.length) return;
    future.push(snapshot());
    restore(history.pop());
  }
  function redo() {
    if (!future.length) return;
    history.push(snapshot());
    restore(future.pop());
  }

  /* ---------- Saved on this computer (Presentations) ---------- */
  const store = window.NTDeckStore || null;
  const blobs = new WeakMap(); // canvas → its saved picture (pictures don't change once made)
  function canvasBlob(canvas, type = "image/webp", quality = 0.95) {
    if (!canvas) return Promise.resolve(null);
    if (blobs.has(canvas)) return blobs.get(canvas);
    const p = new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));
    blobs.set(canvas, p);
    return p;
  }
  let arriving = null; // while a deck's pages are still coming in: { total, done, next }
  let opening = 0; // counts the decks opened, so an older one stops coming in
  let saveTimer = 0, saving = null, saveAgain = false;
  function scheduleSave(delay = 1200) {
    if (!store || !deck.id || !deck.slides.length || arriving) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void saveNow(), delay);
  }
  async function saveNow() {
    if (!store || !deck.id || !deck.slides.length || arriving) return; // (a deck still opening is saved once it's all in)
    if (saving) { saveAgain = true; return saving; }
    saving = (async () => {
      try {
        const slides = [];
        let bytes = 0;
        const { id, title, slides: list, createdAt, source, lang } = deck; // another deck may open meanwhile
        for (const sl of list) {
          const original = await canvasBlob(sl.original);
          const clean = sl.clean && sl.clean !== sl.original ? await canvasBlob(sl.clean, "image/jpeg", 0.92) : null;
          const elements = JSON.parse(JSON.stringify(sl.elements));
          bytes += (original?.size || 0) + (clean?.size || 0) + JSON.stringify(elements).length;
          slides.push({ id: sl.id, w: sl.w, h: sl.h, status: sl.status === "working" ? "pending" : sl.status, bgMode: sl.bgMode, bgColor: sl.bgColor, notes: sl.notes || "", transition: sl.transition || null, elements, original, clean, cleanIsOriginal: sl.clean === sl.original });
        }
        const first = list[0];
        const thumb = S.slideCanvas(first, 320 / first.w, { original: !first.clean }).toDataURL("image/webp", 0.8);
        await store.save({ id, title, slideCount: list.length, createdAt, updatedAt: Date.now(), thumb, bytes, source: source || null, lang: lang || null }, { id, slides });
      } catch (_error) {
        /* storage full or unavailable: editing goes on, the deck just isn't kept */
      }
    })();
    await saving;
    saving = null;
    if (saveAgain) { saveAgain = false; scheduleSave(300); }
  }
  // Keep the latest edits when the page is closed or hidden
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { clearTimeout(saveTimer); void saveNow(); } });

  function newDeck(title, source) {
    deck.id = `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    deck.title = title || "slides";
    deck.source = source || null;
    deck.lang = null;
    deck.createdAt = Date.now();
  }

  const ago = (t) => {
    const s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return "just now";
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} h ago`;
    const d = Math.round(h / 24);
    return d < 30 ? `${d} day${d === 1 ? "" : "s"} ago` : new Date(t).toLocaleDateString();
  };

  // "Your presentations" on the start screen
  async function renderRecent() {
    const box = $("#seRecent");
    if (!box || !store) return;
    let list = [];
    try { list = await store.list(); } catch (_error) { list = []; }
    box.hidden = !list.length;
    if (!list.length) { box.innerHTML = ""; return; }
    box.innerHTML = `<p class="se-recent-title">Your presentations <span>saved on this computer</span></p>
      <div class="se-recent-list">${list.slice(0, 12).map((m) => `
        <div class="se-recent-item" data-deck="${esc(m.id)}">
          <button type="button" class="se-recent-open" data-open-deck="${esc(m.id)}" title="Open">
            <span class="se-recent-thumb">${m.thumb ? `<img src="${m.thumb}" alt="">` : ""}</span>
            <span class="se-recent-name">${esc(m.title)}</span>
            <span class="se-recent-meta">${m.slideCount} slide${m.slideCount === 1 ? "" : "s"} · ${ago(m.updatedAt)}</span>
          </button>
          <button type="button" class="se-recent-del" data-del-deck="${esc(m.id)}" title="Delete from this computer" aria-label="Delete ${esc(m.title)}">${ico("trash", 14)}</button>
        </div>`).join("")}</div>`;
  }
  $("#seRecent")?.addEventListener("click", async (event) => {
    const open = event.target.closest("[data-open-deck]");
    if (open) return void openSaved(open.dataset.openDeck);
    const del = event.target.closest("[data-del-deck]");
    if (del) {
      const item = del.closest(".se-recent-item");
      const name = item?.querySelector(".se-recent-name")?.textContent || "this presentation";
      if (!confirm(`Delete “${name}” from this computer? This can't be undone.`)) return;
      await store.remove(del.dataset.delDeck);
      void renderRecent();
    }
  });

  void renderRecent();

  // A slide as it was saved
  async function savedSlide(d) {
    const toCanvas = async (blob) => {
      const c = document.createElement("canvas");
      c.width = d.w; c.height = d.h;
      if (blob) { const img = await createImageBitmap(blob); c.getContext("2d").drawImage(img, 0, 0, d.w, d.h); }
      return c;
    };
    const original = await toCanvas(d.original);
    blobs.set(original, Promise.resolve(d.original));
    const sl = S.newSlide(original);
    let clean = null;
    if (d.cleanIsOriginal) clean = original;
    else if (d.clean) { clean = await toCanvas(d.clean); blobs.set(clean, Promise.resolve(d.clean)); }
    Object.assign(sl, { id: d.id, w: d.w, h: d.h, clean, status: d.status === "done" || d.status === "error" ? d.status : "pending", bgMode: d.bgMode, bgColor: d.bgColor, notes: d.notes, transition: d.transition || undefined, elements: d.elements || [] });
    if (!sl.transition) delete sl.transition;
    return sl;
  }

  // Reopen a saved presentation with its edits; slides whose text wasn't read yet are read now
  async function openSaved(deckId, notice) {
    if (!store) return false;
    const { meta, data } = await store.get(deckId);
    if (!meta || !data) { status("That presentation isn't on this computer any more.", "error"); return false; }
    $("#seStart").hidden = true;
    $("#seEditor").hidden = false;
    if (!loader.isOpen()) loader.show(`Opening “${meta.title}”`);
    const mine = stopArriving();
    const slides = [];
    for (let i = 0; i < data.slides.length; i += 1) {
      const sl = await savedSlide(data.slides[i]);
      slides.push(sl);
      loader.frame(i, data.slides.length, sl.original);
    }
    if (mine !== opening) return false; // another deck was opened meanwhile
    deck.id = meta.id;
    deck.title = meta.title;
    deck.source = meta.source || null;
    deck.lang = meta.lang || null;
    deck.createdAt = meta.createdAt || Date.now();
    deck.slides = slides;
    arrived = [];
    history = [];
    future = [];
    cur = 0;
    selected = null;
    loader.hide();
    renderAll();
    const waiting = slides.filter((x) => x.status === "pending");
    if (waiting.length) readSlides(waiting, $("#seObjects").checked);
    if (notice) notice(); else status(`Opened “${meta.title}” with your edits. Changes are saved on this computer as you go.`, "ok");
    return true;
  }

  // Run read(slide) for every slide: two at a time where the computer has the cores,
  // and the slide being looked at before the others.
  // more: pages still coming in (they join `left`; more.next is done when one has)
  function readInLanes(list, read, more = null) {
    const left = more ? list : list.slice();
    const lane = async () => {
      while (left.length || (more && !more.done)) {
        if (!left.length) { await more.next; continue; }
        const on = left.indexOf(deck.slides[cur]);
        const [s] = left.splice(Math.max(0, on), 1);
        if (deck.slides.includes(s)) await read(s, left.length);
      }
    };
    queue = queue.then(() => Promise.all(Array.from({ length: P.LANES || 1 }, lane)));
    return queue;
  }

  // Show a slide's text once it's read, without losing what's being typed on it
  function refreshRead(s) {
    countDoubts();
    if (deck.slides[cur] !== s) return;
    const typing = editing;
    const txt = typing && nodeOf(typing)?.querySelector(".se-txt");
    const sel = getSelection();
    const caret = txt && sel.focusNode && txt.contains(sel.focusNode) ? offsetIn(txt, sel.focusNode, sel.focusOffset) : null;
    renderStage();
    if (typing && find(typing)) startEditing(typing, caret ?? find(typing).text.length);
    if (!selected) renderPanels();
  }

  // Read the text of these slides
  function readSlides(list, objectsOn) {
    let open = list.length;
    readInLanes(list, async (s) => {
        const i = deck.slides.indexOf(s);
        showProgress(`Reading text: slide ${i + 1} of ${deck.slides.length}`);
        s.status = "working";
        markScanning();
        try {
          await S.analyze(s, (p) => showProgress(`Reading text: slide ${i + 1} of ${deck.slides.length} · ${Math.round(p * 100)}%`), readOpts(objectsOn));
        } catch (_error) {
          S.skipAnalysis(s);
          s.status = "error";
        }
        renderThumb(deck.slides.indexOf(s));
        markScanning();
        refreshRead(s);
        open -= 1;
        if (!open) showProgress("");
        scheduleSave(400);
    });
  }

  /* ---------- Open ---------- */
  buildGhost();
  P.dropZone($("#seDrop"), IG
    ? { label: "Drop a NotebookLM infographic (PNG, JPG or PDF)", hint: "or", multiple: false, accept: ".pdf,application/pdf,image/png,image/jpeg,image/webp", sample: "infographic" }
    : { label: "Drop slide PDF, PowerPoint or images", hint: "or", multiple: true, accept: ".pdf,application/pdf,.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation,.zip,application/zip,image/*", sample: "deck" }, openFiles);

  /* ---------- Import progress: frames fill in slide by slide ---------- */
  const loader = {
    frames: 0,
    show(title) {
      const box = $("#seLoader");
      $("#seStart").hidden = true;
      $("#seEditor").hidden = false;
      box.classList.remove("is-leaving");
      box.hidden = false;
      $("#seLoaderTitle").textContent = title || "Opening your deck";
      $("#seLoaderText").textContent = "";
      $("#seLoaderBar").style.width = "0%";
      $("#seLoaderStrip").classList.add("is-waiting");
      $("#seLoaderStrip").innerHTML = '<span class="se-loader-frame"></span>'.repeat(5);
      this.frames = 0;
    },
    isOpen() {
      return !$("#seLoader").hidden;
    },
    text(msg) {
      $("#seLoaderText").textContent = msg || "";
    },
    /** Slide i (0-based) of n is in: show its picture in frame i. */
    frame(i, n, image) {
      const strip = $("#seLoaderStrip");
      if (this.frames !== n) {
        strip.classList.remove("is-waiting");
        strip.innerHTML = '<span class="se-loader-frame"></span>'.repeat(n);
        this.frames = n;
      }
      const cell = strip.children[i];
      if (cell && image) {
        const c = document.createElement("canvas");
        c.width = 96;
        c.height = Math.max(1, Math.round((96 * (image.height || 9)) / (image.width || 16)));
        c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
        cell.replaceChildren(c);
        cell.classList.add("is-in");
        cell.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      }
      strip.querySelectorAll(".is-now").forEach((x) => x.classList.remove("is-now"));
      strip.children[i + 1]?.classList.add("is-now");
      $("#seLoaderBar").style.width = `${Math.round(((i + 1) / n) * 100)}%`;
      this.text(`Slide ${i + 1} of ${n}`);
    },
    hide() {
      const box = $("#seLoader");
      if (box.hidden) return;
      box.classList.add("is-leaving");
      setTimeout(() => { box.hidden = true; box.classList.remove("is-leaving"); }, 260);
    }
  };

  /* ---------- When a deck can't be opened: say why, and what to do ---------- */
  const SPLIT_URL = "/tools/split-pdf-for-notebooklm";
  const NLM_HOWTO = "In NotebookLM, open the slide deck in Studio, then ⋮ → Download, and open that PDF here.";
  function unsupportedReason(files) {
    const name = (files[0] && files[0].name) || "";
    if (/\.(ppt|key|odp)$/i.test(name)) return { text: `“${name}” can't be opened here. Save it as PDF or .pptx first, then open that file. ${NLM_HOWTO}` };
    if (/\.(heic|heif)$/i.test(name)) return { text: "iPhone HEIC photos can't be opened in the browser. Save them as JPG or PNG first, then try again." };
    if (/\.(docx?|txt|md|html?)$/i.test(name)) return { text: `“${name}” is a document, not a slide deck. Open a NotebookLM slide deck PDF, or slide images (PNG, JPG, WebP). ${NLM_HOWTO}` };
    return { text: `That file type isn't supported. Open a NotebookLM slide deck PDF, or slide images (PNG, JPG, WebP). ${NLM_HOWTO}` };
  }
  // What a file really is, from its first bytes: downloads can lose their extension
  // ("deck", "deck.pdf.download"), and slide images often arrive as a ZIP.
  async function sniff(file) {
    const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    const text = String.fromCharCode(...head);
    if (text.includes("%PDF-")) return "pdf";
    if (text.startsWith("PK\u0003\u0004")) return "zip";
    if (text.startsWith("\u0089PNG")) return "png";
    if (text.startsWith("\u00ff\u00d8\u00ff")) return "jpeg";
    if (text.startsWith("GIF8")) return "gif";
    if (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP") return "webp";
    if (text.startsWith("\u00d0\u00cf\u0011\u00e0")) return "ole"; // old Office file, or one locked with a password
    if (/^\s*<(!doctype html|html|head)/i.test(text)) return "webpage";
    return head.length ? "" : "nothing";
  }
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
  async function realFiles(files) {
    const out = [];
    for (const f of files) {
      const kind = await sniff(f).catch(() => "");
      const as = (type, ext) => out.push(new RegExp(`\\.${ext}$`, "i").test(f.name) && f.type ? f : new File([f], `${P.baseName(f.name.replace(/\.(download|crdownload|part)$/i, ""))}.${ext.replace("jpe?g", "jpg")}`, { type }));
      if (kind === "webpage" || kind === "nothing" || (kind === "ole" && !/\.(ppt|docx?)$/i.test(f.name))) throw Object.assign(new Error(kind), { kind });
      if (kind === "pdf") as("application/pdf", "pdf");
      else if (/^(png|gif|webp)$/.test(kind)) as(`image/${kind}`, kind);
      else if (kind === "jpeg") as("image/jpeg", "jpe?g");
      else if (kind === "zip" && !/\.docx$/i.test(f.name) && f.size <= 300 * 1024 * 1024) {
        const zip = await S.openZip(await P.bytesOf(f)).catch(() => null);
        const names = zip ? Object.keys(zip.files).filter((n) => !zip.files[n].dir && !/(^|\/)(\.|__MACOSX)/.test(n)) : [];
        if (!zip || names.includes("ppt/presentation.xml")) { as("application/vnd.openxmlformats-officedocument.presentationml.presentation", "pptx"); continue; }
        const inside = [];
        for (const n of names) {
          const ext = (n.match(/\.(pdf|pptx|png|jpe?g|webp|gif)$/i) || [])[1]?.toLowerCase();
          if (!ext || inside.length >= 150) continue;
          const type = ext === "pdf" ? "application/pdf" : ext === "pptx" ? "application/vnd.openxmlformats-officedocument.presentationml.presentation" : `image/${ext === "jpg" ? "jpeg" : ext}`;
          inside.push(new File([await zip.files[n].async("arraybuffer")], n.split("/").pop(), { type }));
        }
        out.push(...(inside.length ? inside.sort(byName) : [f]));
      } else out.push(f);
    }
    return out;
  }
  // Ask for a PDF's password. Resolves to null when the person gives up.
  function askPassword(name, wrong) {
    return new Promise((resolve) => {
      const d = document.createElement("dialog");
      d.className = "se-ask";
      d.innerHTML = `<form method="dialog"><h2>This PDF has a password</h2><p></p><label for="sePdfPassword">Password</label><input type="password" id="sePdfPassword" autocomplete="off" required><p class="se-ask-wrong"${wrong ? "" : " hidden"}>That password didn't work. Try again.</p><div><button type="button" class="se-btn" data-no>Cancel</button><button type="submit" class="se-btn is-primary">Open</button></div></form>`;
      d.querySelector("p").textContent = name;
      let value = null;
      d.querySelector("form").addEventListener("submit", () => { value = d.querySelector("input").value; });
      d.querySelector("[data-no]").addEventListener("click", () => d.close());
      d.addEventListener("close", () => { d.remove(); resolve(value); });
      document.body.append(d);
      d.showModal();
    });
  }
  async function openPdf(file) {
    const bytes = await P.bytesOf(file);
    let password, wrong = false;
    for (;;) {
      try { return await S.loadPdf(bytes, password); } catch (error) {
        const kind = pdfErrorKind(error);
        if (kind === "password") password = await askPassword(file.name, wrong);
        if (kind !== "password" || password === null) throw Object.assign(error, { kind });
        wrong = true;
      }
    }
  }
  function pdfErrorKind(error) {
    const n = `${error?.name || ""} ${error?.message || ""}`;
    if (/password/i.test(n)) return "password";
    if (/invalid|corrupt|unexpected|missing|xref|format error/i.test(n)) return "invalid-pdf";
    if (/memory|allocation|out of/i.test(n)) return "too-large";
    return "pdf-error";
  }
  function openErrorReason(error) {
    switch (error?.kind) {
      case "password": return { text: "This PDF needs its password to open. Open it again and type the password, or save a copy without one." };
      case "invalid-pdf": return { text: `This file isn't a readable PDF: it may be damaged or didn't finish downloading. Download it again, then try again. ${NLM_HOWTO}` };
      case "too-large": return { text: "This deck is too large for the browser to open in one go. Split it into smaller parts, then open each part.", link: [SPLIT_URL, "Split the PDF free"] };
      case "too-many-pages": return { text: `This PDF has ${error.pages} pages. The editor opens decks of up to 150 slides; split it into parts, then open each part.`, link: [SPLIT_URL, "Split the PDF free"] };
      case "bad-image": return { text: `“${error.file}” couldn't be read as an image. Save it as PNG or JPG, then try again.` };
      case "pptx-editable": return { text: "This PowerPoint already has real text, tables or charts, so you can edit it in PowerPoint or Google Slides. To edit it here instead, save it as a PDF and open that." };
      case "invalid-pptx": return { text: `This PowerPoint file couldn't be read: it may be damaged, password-protected or not fully downloaded. Download it again, or download the deck as a PDF and open that.` };
      case "webpage": return { text: `This file is a saved web page, not the deck. ${NLM_HOWTO}` };
      case "nothing": return { text: `This file is empty: the download didn't finish. ${NLM_HOWTO}` };
      case "ole": return { text: "This PowerPoint is locked with a password. Open it in PowerPoint, remove the password (File → Info → Protect Presentation), save it, then open it here." };
      case "empty": return { text: "No slides were found in that file." };
      default: return { text: `That file couldn't be opened${error?.message ? ` (${error.message})` : ""}. Try downloading the deck again, or open slide images instead.` };
    }
  }
  function startError(reason) {
    let box = $("#seStartError");
    if (!reason) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement("div");
      box.id = "seStartError";
      box.className = "se-start-error";
      box.setAttribute("role", "alert");
      $("#seStart .se-start-card").prepend(box);
    }
    box.innerHTML = `<strong>Couldn't open that file.</strong> <span>${esc(reason.text)}</span>${reason.link ? ` <a href="${esc(reason.link[0])}">${esc(reason.link[1])} →</a>` : ""}`;
  }
  function openFailed(reason, kind, files, error) {
    $("#seEditor").hidden = true;
    $("#seStart").hidden = false;
    status("");
    startError(reason);
    const f = files && files[0];
    track("Slide deck open failed", { label: kind, kind, type: f ? ((f.name.includes(".") ? f.name.split(".").pop() : f.type) || "").toLowerCase().slice(0, 20) : "", mb: f ? Math.round(f.size / 1048576) : 0, error: String(error?.message || "").slice(0, 80) });
  }

  const isPdfFile = (f) => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name);
  const isDeckFile = (f) => /presentationml\.presentation/i.test(f.type) || /\.pptx$/i.test(f.name);
  const isImageFile = (f) => /^image\/(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name);
  const MAX_SLIDES = 150;

  // The slides in these files, one at a time, as soon as each is drawn:
  // { slide, i, n, total }. A file that can't be opened goes to onFail and the
  // others still come; pages that can't be drawn are counted in `skipped`.
  async function* slidesIn(files, { onFail = () => {}, onSkip = () => {} } = {}) {
    const list = [...files.filter(isPdfFile), ...files.filter((f) => !isPdfFile(f) && isDeckFile(f)), ...files.filter((f) => !isPdfFile(f) && !isDeckFile(f) && isImageFile(f))];
    const fail = (kind, more) => Object.assign(new Error(kind), { kind, ...more });
    let before = 0;
    for (const [at, f] of list.entries()) {
      const after = list.length - at - 1; // files still to open: at least a slide each
      try {
        if (!isImageFile(f) && f.size > 300 * 1024 * 1024) throw fail("too-large");
        if (isPdfFile(f)) {
          const { pdf, pageCount } = await openPdf(f);
          if (pageCount > MAX_SLIDES) throw fail("too-many-pages", { pages: pageCount });
          let good = 0, lastError = null;
          for (let i = 1; i <= pageCount; i += 1) {
            let page;
            // One damaged page shouldn't cost the whole deck
            try { page = await S.renderOriginal(pdf, i); } catch (error) { lastError = error; onSkip(); continue; }
            good += 1;
            yield { slide: S.newSlide(page), i: i - 1, n: pageCount, total: before + pageCount + after };
          }
          if (!good && lastError) throw Object.assign(lastError, { kind: pdfErrorKind(lastError) });
          before += pageCount;
        } else if (isDeckFile(f)) {
          const pptx = await S.loadPptx(await P.bytesOf(f));
          if (pptx.pageCount > MAX_SLIDES) throw fail("too-many-pages", { pages: pptx.pageCount });
          for (let i = 0; i < pptx.pageCount; i += 1) {
            const { canvas, notes, elements } = await pptx.render(i);
            yield { slide: Object.assign(S.newSlide(canvas), { notes, elements }), i, n: pptx.pageCount, total: before + pptx.pageCount + after };
          }
          before += pptx.pageCount;
        } else {
          let img;
          try { img = await createImageBitmap(f); } catch (_e) { throw fail("bad-image", { file: f.name }); }
          const canvas = document.createElement("canvas");
          canvas.width = S.W;
          canvas.height = Math.round((S.W * img.height) / img.width);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          yield { slide: S.newSlide(canvas), i: at, n: list.length, total: before + 1 + after };
          before += 1;
        }
      } catch (error) {
        onFail(f, error);
      }
    }
  }

  // Pages of the deck opened before stop coming in. Returns this opening's number.
  function stopArriving() {
    if (arriving) { arriving.done = true; arriving.wake(); arriving = null; deck.id = null; } // (half a deck isn't saved)
    canvases.clear();
    opening += 1;
    return opening;
  }

  /* The first slide opens as soon as it's drawn; the others join while it's being
     read, and each can be edited once its own text is in. */
  async function openFiles(dropped, options = {}) {
    let files = dropped;
    const ocr = $("#seOcr").checked;
    const objectsOn = $("#seObjects").checked;
    const mine = stopArriving();
    deck.id = null; // (nothing to save until the new deck is in)
    deck.slides = [];
    arrived = [];
    history = [];
    future = [];
    cur = 0;
    selected = null;
    closeCheck();
    countDoubts();
    $("#seStart").hidden = true;
    $("#seEditor").hidden = false;
    status("Opening…");
    startError("");
    if (!loader.isOpen()) loader.show("Opening your deck");
    if (ocr) P.warmOcr?.();
    try { files = await realFiles(dropped); } catch (error) { loader.hide(); return openFailed(openErrorReason(error), error?.kind || "unknown", dropped, error); }
    const main = files.find(isPdfFile) || files.find(isDeckFile) || files.find(isImageFile);
    if (!main) { loader.hide(); return openFailed(unsupportedReason(files), "unsupported", files); }
    let unopened = 0; // pages that couldn't be drawn
    const failures = []; // files that couldn't be opened
    newDeck(options.title || P.baseName(main.name), options.source);
    const coming = { total: 1, done: false, next: null, wake: () => {} };
    const tick = () => { const wake = coming.wake; coming.next = new Promise((resolve) => { coming.wake = resolve; }); wake(); };
    tick();
    const waiting = []; // slides in, not read yet
    const readStart = Date.now();
    let reading = null, readAll = null;
    const begin = () => {
      loader.hide();
      track("Slide deck opened", { slides: coming.total, from: isPdfFile(main) ? "pdf" : isDeckFile(main) ? "pptx" : "images", ocr: ocr ? "on" : "off" });
      renderAll();
      status(ocr ? "Reading the text on each slide. A slide is ready to edit as soon as its spinner goes; the rest follow in order." : "Opened. Text stays part of the slide image.");
      reading = ocr ? startReading(coming.total) : null;
      readAll = readInLanes(waiting, async (s) => {
        if (!ocr) S.skipAnalysis(s);
        else {
          reading?.update(s, 0);
          s.status = "working";
          markScanning();
          try {
            await S.analyze(s, (p) => reading?.update(s, p), readOpts(objectsOn));
          } catch (_error) {
            S.skipAnalysis(s);
            s.status = "error";
          }
          reading?.update(s, 1);
        }
        renderThumb(deck.slides.indexOf(s));
        markScanning();
        scheduleSave(400);
        refreshRead(s);
      }, coming);
    };
    for await (const got of slidesIn(files, { onFail: (f, error) => failures.push({ f, error }), onSkip: () => { unopened += 1; } })) {
      if (mine !== opening) return; // another deck was opened meanwhile
      coming.total = Math.max(got.total - unopened, deck.slides.length + 1);
      deck.slides.push(got.slide);
      arrived.push(got.slide.id);
      canvases.set(got.slide.id, got.slide);
      waiting.push(got.slide);
      if (!readAll) {
        arriving = coming;
        loader.frame(got.i, got.n, got.slide.original);
        begin();
      } else {
        addThumb(deck.slides.length - 1);
        showCount();
        reading?.total(coming.total);
      }
      tick();
    }
    if (mine !== opening) return;
    coming.done = true;
    tick();
    arriving = null;
    if (!readAll) {
      loader.hide();
      const { f, error } = failures[0] || { f: files[0], error: Object.assign(new Error("empty"), { kind: "empty" }) };
      return openFailed(openErrorReason(error), error?.kind || "unknown", [f, ...files.filter((x) => x !== f)], error);
    }
    for (const { f, error } of failures) track("Slide deck open failed", { label: error?.kind || "unknown", kind: error?.kind || "unknown", type: (f.name.split(".").pop() || "").toLowerCase().slice(0, 20), mb: Math.round(f.size / 1048576), error: String(error?.message || "").slice(0, 80) });
    reading?.total(arrived.length);
    scheduleSave(200);
    void readAll.then(() => {
      if (mine !== opening) return;
      showProgress("");
      reading?.finish();
      const failed = deck.slides.filter((x) => x.status === "error").length;
      if (ocr) track("Slide deck read", { slides: deck.slides.length, failed, doubts: eachWord().length, seconds: Math.round((Date.now() - readStart) / 1000) });
      const textCount = deck.slides.reduce((n, x) => n + x.elements.filter((e) => e.type === "text").length, 0);
      const objCount = deck.slides.reduce((n, x) => n + x.elements.filter((e) => e.detected && e.type === "image").length, 0);
      const shapeCount = deck.slides.reduce((n, x) => n + x.elements.filter((e) => e.detected && e.type !== "image").length, 0);
      const found = [`${textCount} text boxes`, objCount && `${objCount} picture${objCount === 1 ? "" : "s"}`, shapeCount && `${shapeCount} shape${shapeCount === 1 ? "" : "s"}`].filter(Boolean);
      const missing = `${unopened ? ` ${unopened} damaged page${unopened === 1 ? " was" : "s were"} left out.` : ""}${failures.length ? ` ${failures.map(({ f }) => `“${f.name}”`).join(", ")} couldn't be opened and ${failures.length === 1 ? "was" : "were"} left out.` : ""}`;
      if (exporting) return; // the download's own message stays
      status(ocr ? `Ready. ${found.length > 1 ? `${found.slice(0, -1).join(", ")} and ${found[found.length - 1]}` : found[0]} found${failed ? `; ${failed} slide${failed === 1 ? "" : "s"} couldn't be read` : ""}. Double-click any text to edit it; drag pictures to move them.${missing}` : `Ready.${missing}`, "ok");
    });
  }

  // Let a host page (the extension) open a deck directly.
  window.NTSlideEditor = {
    open: (files, options) => openFiles(files, options),
    openSaved: (deckId, notice) => openSaved(deckId, notice),
    findSaved: (notebookId, artifactId) => (store ? store.findBySource(notebookId, artifactId) : Promise.resolve(null)),
    // A message with one action button (e.g. "Start over from NotebookLM")
    notice: (msg, label, onClick) => {
      status(msg, "ok");
      if (!label) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "se-status-btn";
      b.textContent = label;
      b.addEventListener("click", onClick);
      $("#seStatus").append(" ", b);
    },
    loader,
    status: (msg, type) => {
      $("#seStart").hidden = true;
      $("#seEditor").hidden = false;
      status(msg, type);
    }
  };

  /** A scan line runs over the slide whose text is being read (thumbnail and stage). */
  function markScanning() {
    deck.slides.forEach((x, i) => $(`.se-thumb[data-slide="${i}"]`)?.classList.toggle("is-scanning", x.status === "working"));
    $("#seStage")?.classList.toggle("is-scanning", deck.slides[cur]?.status === "working");
  }

  // Reading progress for the whole deck: a bar under the top bar, overall
  // percent, time left, and how many slides are ready to edit. Also records
  // people who leave before reading finishes, so the wait can be measured.
  let activeReading = null;
  // Offer a browser notification for when reading is done (asked only on click)
  function notifyOffer() {
    if (!onWeb || !("Notification" in window) || Notification.permission !== "default") return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "se-status-btn";
    b.textContent = "Tell me when it's ready";
    b.addEventListener("click", async () => {
      let answer = "default";
      try { answer = await Notification.requestPermission(); } catch (_e) { /* old browsers */ }
      track("Editor ready alert", { action: answer });
      b.remove();
      if (answer === "granted") status("We'll let you know when every slide is ready. You can switch tabs.", "ok");
    });
    $("#seStatus").append(" ", b);
  }
  function startReading(slides) {
    let total = slides;
    activeReading?.finish(true);
    const bar = $("#seReadBar");
    const started = Date.now();
    const parts = new Map(); // slide → how much of it is read, 0 to 1
    let last = 0, finished = false;
    const ready = () => [...parts.values()].filter((p) => p >= 1).length;
    // Leaving the page, not just looking at another tab while it works
    const onHide = () => {
      if (finished) return;
      track("Slide deck read abandoned", { label: `${Math.round(last * 4) * 25}% read`, slides: total, ready: ready(), percent: Math.round(last * 100), seconds: Math.round((Date.now() - started) / 1000) });
    };
    window.addEventListener("pagehide", onHide);
    const pageTitle = document.title;
    const back = () => { if (document.visibilityState === "visible") { document.title = pageTitle; document.removeEventListener("visibilitychange", back); } };
    bar.hidden = false;
    if (total > 2) notifyOffer();
    const r = {
      total(n) { total = Math.max(1, n); r.update(null, 0); },
      update(slideRead, p) {
        if (finished) return;
        if (slideRead) parts.set(slideRead, Math.max(parts.get(slideRead) || 0, Math.min(1, p)));
        const overall = Math.min(1, [...parts.values()].reduce((a, b) => a + b, 0) / total);
        last = overall;
        bar.firstElementChild.style.width = `${Math.max(2, overall * 100)}%`;
        bar.setAttribute("aria-valuenow", String(Math.round(overall * 100)));
        const secs = (Date.now() - started) / 1000;
        let eta = "";
        if (overall > 0.06 && secs > 3) {
          const rem = Math.round((secs / overall) * (1 - overall));
          eta = rem < 5 ? " · almost done" : rem < 60 ? ` · about ${Math.ceil(rem / 5) * 5}s left` : ` · about ${Math.round(rem / 60)} min left`;
        }
        const n = ready();
        showProgress(`Reading text ${Math.round(overall * 100)}%${eta}${n ? ` · ${n} ready to edit` : ""}`);
        if (onWeb) document.title = document.visibilityState === "hidden" ? `${Math.round(overall * 100)}% · ${pageTitle}` : pageTitle;
      },
      finish(silent) {
        finished = true;
        window.removeEventListener("pagehide", onHide);
        if (onWeb && !silent && document.visibilityState === "hidden") {
          document.title = `✓ ${pageTitle}`; // seen from another tab
          document.addEventListener("visibilitychange", back);
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              const n = new Notification("Your slides are ready to edit", { body: `All ${total} slides are read. Click to change the text and download PowerPoint.`, icon: "/assets/favicon.png", tag: "nt-deck-ready" });
              n.onclick = () => { window.focus(); n.close(); track("Editor ready alert", { action: "clicked" }); };
            } catch (_e) { /* notifications blocked by the browser */ }
          }
        } else if (onWeb) document.title = pageTitle;
        bar.hidden = true;
        bar.firstElementChild.style.width = "0";
        if (activeReading === r) activeReading = null;
        if (silent) return;
      }
    };
    activeReading = r;
    r.update(null, 0);
    return r;
  }

  function showProgress(text) {
    const chip = $("#seProgress");
    chip.hidden = !text;
    chip.textContent = text;
  }

  /* ---------- Render ---------- */
  function renderAll() {
    renderThumbs();
    renderStage();
    renderPanels();
    showCount();
    countDoubts();
  }
  function showCount() {
    $("#seCount").textContent = !deck.slides.length ? "" : IG && deck.slides.length === 1 ? "Infographic" : `Slide ${cur + 1} of ${deck.slides.length}`;
  }

  function renderPanels() {
    renderFmt();
    renderProps();
  }

  function renderThumbs() {
    const box = $("#seThumbs");
    box.innerHTML = deck.slides.map(thumbHtml).join("");
    deck.slides.forEach((_s, i) => renderThumb(i));
  }
  function addThumb(i) {
    $("#seThumbs").insertAdjacentHTML("beforeend", thumbHtml(deck.slides[i], i));
    renderThumb(i);
  }
  const thumbHtml = (s, i) => `
      <button type="button" class="se-thumb${i === cur ? " is-on" : ""}${s.status === "working" ? " is-scanning" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}">
        <span class="se-thumb-n">${i + 1}<span class="se-thumb-fx" title="Has motion"></span></span><span class="se-thumb-img"></span>
        ${s.status === "pending" || s.status === "working" ? '<span class="se-thumb-busy" title="Reading text…"></span>' : ""}
      </button>`;

  function renderThumb(i) {
    const s = deck.slides[i];
    const holder = $(`.se-thumb[data-slide="${i}"]`);
    if (!s || !holder) return;
    const c = S.slideCanvas(s, 168 / s.w, { original: !s.clean });
    holder.querySelector(".se-thumb-img").replaceChildren(c);
    holder.querySelector(".se-thumb-busy")?.toggleAttribute("hidden", s.status === "done" || s.status === "error");
    const fx = (s.transition && s.transition.type !== "none") || animsOf(s).length;
    holder.querySelector(".se-thumb-fx").innerHTML = fx ? ico("motion", 11) : "";
  }

  let thumbTimer = 0;
  function refreshThumbSoon() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => renderThumb(cur), 250);
    scheduleSave();
  }

  function fitZoom() {
    const wrap = $("#seWrap");
    const s = slide();
    if (!s || !wrap) return;
    zoom = Math.max(0.15, Math.min((wrap.clientWidth - 40) / s.w, (wrap.clientHeight - 40) / s.h));
  }

  function renderStage() {
    $("#seStage")?.classList.toggle("is-scanning", deck.slides[cur]?.status === "working");
    const s = slide();
    const stage = $("#seStage");
    if (!s) {
      stage.innerHTML = "";
      return;
    }
    fitZoom();
    stage.style.width = `${s.w * zoom}px`;
    stage.style.height = `${s.h * zoom}px`;
    const bg = document.createElement("canvas");
    bg.className = "se-bg";
    bg.width = Math.round(s.w * zoom * devicePixelRatio);
    bg.height = Math.round(s.h * zoom * devicePixelRatio);
    const ctx = bg.getContext("2d");
    const z = zoom * devicePixelRatio;
    if (showOriginal || !s.clean) ctx.drawImage(s.original, 0, 0, s.w * z, s.h * z);
    else if (s.bgMode === "color") { ctx.fillStyle = s.bgColor; ctx.fillRect(0, 0, bg.width, bg.height); }
    else ctx.drawImage(s.clean, 0, 0, s.w * z, s.h * z);
    stage.replaceChildren(bg);
    if (s.status === "working" || s.status === "pending") {
      const note = document.createElement("div");
      note.className = "se-stage-note";
      note.textContent = s.status === "working" ? "Reading the text on this slide…" : "Waiting to read this slide…";
      stage.append(note);
    }
    if (showOriginal) return;
    for (const el of s.elements) stage.append(elementNode(el));
    markDoubtsSoon();
  }

  function addHandles(node, el) {
    if (el.locked) {
      const tag = document.createElement("span");
      tag.className = "se-locktag";
      tag.innerHTML = ico("lock", 12);
      node.append(tag);
      return;
    }
    const dirs = el.type === "line" ? (el.flip ? ["sw", "ne"] : ["nw", "se"]) : ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
    dirs.forEach((d) => {
      const h = document.createElement("span");
      h.className = `se-handle is-${d}`;
      h.dataset.handle = d;
      node.append(h);
    });
    if (el.type !== "line" && !S.isFigure(el)) {
      const r = document.createElement("span");
      r.className = "se-handle is-rot";
      r.dataset.handle = "rot";
      r.title = "Drag to rotate (Shift snaps to 15°)";
      node.append(r);
    }
  }

  function elementNode(el) {
    const node = document.createElement("div");
    node.className = `se-el se-${el.type}${el.id === selected ? " is-selected" : ""}${el.locked ? " is-locked" : ""}${el.detected && isShape(el) ? " is-card" : ""}`;
    node.dataset.id = el.id;
    paint(node, el);
    if (el.id === selected) addHandles(node, el);
    return node;
  }

  // Line endpoints for SVG, relative to the element box.
  function svgShape(el) {
    const w = Math.max(1, el.w * zoom), h = Math.max(1, el.h * zoom);
    const sw = (el.strokeWidth || 0) * zoom;
    if (el.type === "triangle") {
      const fill = el.fill && el.fill !== "none" ? el.fill : "none";
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible"><polygon points="${w / 2},0 ${w},${h} 0,${h}" fill="${fill}" stroke="${sw ? el.stroke : "none"}" stroke-width="${sw}" stroke-linejoin="round"/></svg>`;
    }
    const lw = Math.max(1, (el.strokeWidth || 4) * zoom);
    const [x1, y1, x2, y2] = S.lineEnds(el, 0, 0, el.w * zoom, el.h * zoom);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const head = el.arrow ? Math.max(lw * 3.5, 10 * zoom) : 0;
    const ex = x2 - Math.cos(ang) * head * 0.8, ey = y2 - Math.sin(ang) * head * 0.8;
    const tip = el.arrow ? `<polygon points="${x2},${y2} ${x2 - head * Math.cos(ang - 0.45)},${y2 - head * Math.sin(ang - 0.45)} ${x2 - head * Math.cos(ang + 0.45)},${y2 - head * Math.sin(ang + 0.45)}" fill="${el.stroke}"/>` : "";
    return `<svg width="${w}" height="${h}" overflow="visible"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${el.stroke}" stroke-width="${lw}" stroke-linecap="round"/>${tip}</svg>`;
  }

  // Draw an element's look into its node (no handles).
  function paint(node, el) {
    if (el.type === "table") el.h = Math.max(el.h, Math.ceil(S.figureHeight(el))); // its words always fit
    applyBox(node, el);
    node.style.opacity = el.opacity ?? 1;
    node.style.background = "";
    node.style.border = "";
    if (el.type === "text") {
      const txt = document.createElement("div");
      txt.className = "se-txt";
      setText(txt, el);
      node.replaceChildren(txt);
      styleText(node, txt, el);
    } else if (el.type === "rect" || el.type === "ellipse") {
      node.replaceChildren();
      node.style.background = el.fill && el.fill !== "none" ? el.fill : "transparent";
      node.style.borderRadius = el.type === "ellipse" ? "50%" : `${(el.radius || 0) * zoom}px`;
      if (el.stroke && el.strokeWidth) node.style.border = `${Math.max(1, el.strokeWidth * zoom)}px solid ${el.stroke}`;
    } else if (el.type === "triangle" || el.type === "line") {
      node.innerHTML = svgShape(el);
    } else if (S.isFigure(el)) {
      const c = document.createElement("canvas"), z = zoom * devicePixelRatio;
      c.width = Math.max(1, Math.round(el.w * z));
      c.height = Math.max(1, Math.round(el.h * z));
      S.drawFigure(c.getContext("2d"), el, 0, 0, z);
      node.replaceChildren(c);
    } else if (el.type === "image") {
      const img = document.createElement("img");
      img.src = el.src;
      img.alt = "";
      img.draggable = false;
      node.replaceChildren(img);
      if (el.stroke && el.strokeWidth) node.style.border = `${Math.max(1, el.strokeWidth * zoom)}px solid ${el.stroke}`;
    }
  }

  // Text with "Label:" runs in their own colour/weight (NotebookLM style).
  // Paragraphs as blocks (editing reads them back with innerText, one per line);
  // a bulleted paragraph wraps under its text with a hanging indent.
  const bulletCtx = document.createElement("canvas").getContext("2d");
  function setText(txt, el) {
    const paras = String(el.text).split("\n");
    const bullets = paras.some((p) => /^•\s/.test(p));
    const styled = el.labelColor || (el.runs && el.runs.length);
    if (!styled && !bullets) {
      txt.textContent = el.text;
      return;
    }
    bulletCtx.font = `${el.bold ? 700 : 400} 100px ${S.cssFamily(el.fontFamily)}`;
    const em = (bulletCtx.measureText("• ").width / 100).toFixed(3);
    let at = 0;
    txt.innerHTML = paras.map((para) => {
      const start = at;
      at += para.length + 1;
      // Styled words (and "Label:" lead-ins) in their own weight, slant, colour, position
      const inner = S.stylePieces(el, para, start, start).map((p) => {
        const css = [
          p.bold !== !!el.bold ? `font-weight:${p.bold ? 700 : 400}` : "",
          p.italic !== !!el.italic ? `font-style:${p.italic ? "italic" : "normal"}` : "",
          p.color !== el.color ? `color:${p.color}` : "",
          p.sup ? "vertical-align:super;font-size:62%" : p.sub ? "vertical-align:sub;font-size:62%" : ""
        ].filter(Boolean).join(";");
        return css ? `<span style="${css}">${esc(p.text)}</span>` : esc(p.text);
      }).join("");
      const hang = /^•\s/.test(para) ? ` style="padding-left:${em}em;text-indent:-${em}em"` : "";
      return `<div${hang}>${inner || "<br>"}</div>`;
    }).join("");
  }

  // Text offsets of a point in a box being typed in (paragraph blocks count one
  // character each for the line break between them), and back.
  function blocksOf(txt) {
    const divs = [...txt.children].filter((n) => n.tagName === "DIV");
    return divs.length ? divs : null;
  }
  function offsetIn(txt, node, off) {
    const r = document.createRange();
    const blocks = blocksOf(txt);
    if (!blocks) { r.setStart(txt, 0); r.setEnd(node, off); return r.toString().length; }
    if (node === txt) return blocks.slice(0, off).reduce((n, b) => n + b.textContent.length + 1, 0) - (off ? 1 : 0) * 0;
    let total = 0;
    for (const b of blocks) {
      if (b === node || b.contains(node)) { r.setStart(b, 0); r.setEnd(node, off); return total + r.toString().length; }
      total += b.textContent.length + 1;
    }
    return Math.max(0, total - 1);
  }
  function pointAt(txt, pos) {
    const blocks = blocksOf(txt) || [txt];
    let rem = pos;
    for (let k = 0; k < blocks.length; k += 1) {
      const b = blocks[k], len = b.textContent.length;
      if (rem <= len || k === blocks.length - 1) {
        const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
        let t = walker.nextNode(), last = null;
        while (t) {
          if (rem <= t.length) return [t, rem];
          rem -= t.length;
          last = t;
          t = walker.nextNode();
        }
        return last ? [last, last.length] : [b, 0];
      }
      rem -= len + 1;
    }
    return [txt, 0];
  }
  // The selected stretch of the box being typed in, or null
  function textSelection(txt) {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return null;
    const r = sel.getRangeAt(0);
    if (!txt.contains(r.startContainer) || !txt.contains(r.endContainer)) return null;
    const a = offsetIn(txt, r.startContainer, r.startOffset), b = offsetIn(txt, r.endContainer, r.endOffset);
    return b > a ? [a, b] : null;
  }
  // Bold / italic / colour on the selected words only (while typing with a selection)
  function styleSelection(el, prop, value) {
    const node = nodeOf(el.id);
    const txt = node && node.querySelector(".se-txt");
    if (!txt || editing !== el.id) return false;
    const range = textSelection(txt);
    if (!range) return false;
    const [a, b] = range;
    el.text = txt.innerText.replace(/\n$/, "");
    if (value === undefined) {
      // toggle: on unless every selected letter already has it
      const pieces = S.stylePieces(el, el.text.slice(a, b), a);
      value = !pieces.every((p) => (prop === "sup" || prop === "sub" ? p[prop] : p[prop]) || !p.text.trim());
    }
    commit();
    S.applyStyle(el, a, b, { [prop]: value });
    setText(txt, el);
    const [n0, o0] = pointAt(txt, a), [n1, o1] = pointAt(txt, b);
    const r = document.createRange();
    r.setStart(n0, o0);
    r.setEnd(n1, o1);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    refreshThumbSoon();
    return true;
  }

  function applyBox(node, el) {
    node.style.left = `${el.x * zoom}px`;
    node.style.top = `${el.y * zoom}px`;
    node.style.width = `${el.w * zoom}px`;
    node.style.height = `${el.h * zoom}px`;
    node.style.transform = el.rotate ? `rotate(${el.rotate}deg)` : "";
  }

  function styleText(node, txt, el) {
    node.style.justifyContent = { middle: "center", bottom: "flex-end" }[el.valign] || "flex-start";
    node.style.background = el.highlight || "";
    if (el.stroke && el.strokeWidth) node.style.border = `${Math.max(1, el.strokeWidth * zoom)}px solid ${el.stroke}`;
    txt.style.fontFamily = S.cssFamily(el.fontFamily);
    txt.style.fontSize = `${el.fontSize * zoom}px`;
    txt.style.lineHeight = String(el.lineHeight);
    txt.style.color = el.color;
    txt.style.fontWeight = el.bold ? "700" : "400";
    txt.style.fontStyle = el.italic ? "italic" : "normal";
    txt.style.textAlign = el.align;
    txt.style.textDecoration = [el.underline && "underline", el.strike && "line-through"].filter(Boolean).join(" ") || "none";
  }

  function nodeOf(idv) {
    return $(`.se-el[data-id="${CSS.escape(idv)}"]`);
  }

  // Change the selection in place (no re-render), so a double-click still
  // lands on the same element.
  function select(idv) {
    if (editing && editing !== idv) stopEditing();
    const prev = selected && nodeOf(selected);
    if (prev) {
      prev.classList.remove("is-selected");
      prev.querySelectorAll(".se-handle, .se-locktag").forEach((h) => h.remove());
    }
    selected = idv;
    const node = idv && nodeOf(idv);
    if (node) {
      node.classList.add("is-selected");
      addHandles(node, find(idv));
    }
    closePop();
    renderPanels();
  }

  /* ---------- Translate (Chrome's on-device translator; the deck never leaves the browser) ---------- */
  // Languages Chrome's translator handles, written left to right.
  const TR_LANGS = ["bg", "bn", "cs", "da", "de", "el", "en", "es", "fi", "fr", "hi", "hr", "hu", "id", "it", "ja", "kn", "ko", "lt", "mr", "nl", "no", "pl", "pt", "ro", "ru", "sk", "sl", "sv", "ta", "te", "th", "tr", "uk", "vi", "zh", "zh-Hant"];
  const hasTranslator = () => typeof self.Translator === "function" || (typeof self.Translator === "object" && self.Translator !== null);
  let trNames = null;
  const langName = (code) => {
    try {
      trNames = trNames || new Intl.DisplayNames([document.documentElement.lang || navigator.language || "en"], { type: "language" });
      const n = trNames.of(code);
      return n ? n.charAt(0).toUpperCase() + n.slice(1) : code;
    } catch (_e) { return code; }
  };
  let translating = false;
  function translatePop() {
    if (!hasTranslator()) {
      return `<p class="se-pop-title">Translate the slides</p>
        <p class="se-pop-note">Translation uses the translator built into Chrome on a computer (version 138 or newer), so your slides stay on your device. This browser doesn't have it. Open this page in Chrome on a computer.</p>`;
    }
    let last = "";
    try { last = localStorage.getItem("ntEditorTranslateTo") || ""; } catch (_e) { last = ""; }
    const from = deck.lang || "en";
    const mine = (navigator.language || "").split("-")[0];
    const pick = TR_LANGS.includes(last) && last !== from ? last : TR_LANGS.includes(mine) && mine !== from ? mine : from === "es" ? "en" : "es";
    const options = TR_LANGS.filter((c) => c !== from).map((c) => [c, langName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
    return `<p class="se-pop-title">Translate the slides</p>
      <label class="se-tr-field"><span>Into</span><select id="seTrTo">${options.map(([c, n]) => `<option value="${c}"${c === pick ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      <div class="se-seg se-tr-scope"><label><input type="radio" name="seTrScope" value="all" checked>All slides</label><label><input type="radio" name="seTrScope" value="one">This slide</label></div>
      <label class="se-pop-item se-tr-notes"><input type="checkbox" id="seTrNotes" checked> Speaker notes too</label>
      <button type="button" class="se-btn is-primary se-tr-go" data-act="translate-go">${ico("globe")}<span>Translate</span></button>
      <p class="se-pop-note">Runs in Chrome on this computer. Nothing is uploaded. The first time, Chrome downloads the language. Ctrl+Z undoes it.</p>`;
  }

  // One box's text: paragraph by paragraph, so bullets and line breaks stay where they were.
  async function translateText(translator, text, cache) {
    const out = [];
    for (const para of String(text).split("\n")) {
      const m = para.match(/^(\s*(?:[•\-–▪◦]|\d{1,2}[.)])\s*)?([\s\S]*)$/);
      const lead = m[1] || "", body = m[2];
      if (!/\p{L}/u.test(body)) { out.push(para); continue; }
      if (!cache.has(body)) cache.set(body, String(await translator.translate(body)).replace(/\s*\n\s*/g, " ").trim());
      out.push(lead + cache.get(body));
    }
    return out.join("\n");
  }

  // Keep a translated box in its place: smaller type when the words run longer, then a taller box.
  const fitCtx = document.createElement("canvas").getContext("2d");
  function fitFont(el) { fitCtx.font = `${el.italic ? "italic " : ""}${el.bold ? 700 : 400} ${el.fontSize}px ${S.cssFamily(el.fontFamily)}`; }
  function laidLines(el) {
    fitFont(el);
    return S.layoutLines(el.text, el.w, (t) => fitCtx.measureText(t).width).length;
  }
  const laidHeight = (el) => laidLines(el) * el.fontSize * (el.lineHeight || 1.2);
  const overlapsY = (a, top, h) => a.y < top + h && a.y + a.h > top;
  // Keep a translated box in its place: first wider into free space beside it, then taller into
  // free space under it, and only then smaller type.
  function fitTranslated(el, s, old) {
    const margin = s.w * 0.04;
    // Wider: up to the next item beside it (short lines may take all of it, paragraphs a little)
    fitFont(el);
    const want = Math.max(...String(el.text).split("\n").map((t) => fitCtx.measureText(t).width)) * 1.03 + 4;
    if (want > el.w) {
      const others = s.elements.filter((o) => o !== el && overlapsY(o, el.y, Math.max(el.h, old.height)));
      const rightEdge = Math.min(s.w - margin, ...others.filter((o) => o.x >= el.x + el.w - 2).map((o) => o.x - 8));
      const leftEdge = Math.max(margin, ...others.filter((o) => o.x + o.w <= el.x + 2).map((o) => o.x + o.w + 8));
      const cap = old.lines <= 1 ? Infinity : el.w * 1.35;
      const room = el.align === "center" ? 2 * Math.min(el.x + el.w / 2 - leftEdge, rightEdge - el.x - el.w / 2) : el.align === "right" ? el.x + el.w - leftEdge : rightEdge - el.x;
      const w = Math.max(el.w, Math.min(want, cap, room));
      if (el.align === "center") el.x -= (w - el.w) / 2;
      else if (el.align === "right") el.x -= w - el.w;
      el.w = w;
    }
    // Taller: into the free space under it (up to the next item), at most about twice its height
    const bottom = Math.max(el.h, old.height);
    const nextTop = Math.min(s.h - 8, ...s.elements.filter((o) => o !== el && o.y >= el.y + bottom * 0.9 && o.x < el.x + el.w && o.x + o.w > el.x).map((o) => o.y - 6));
    const room = Math.max(bottom * 1.08 + 2, Math.min(nextTop - el.y, bottom * 2.2));
    // Smaller type
    const min = el.fontSize * 0.6;
    while (laidHeight(el) > room && el.fontSize > min) el.fontSize = Math.max(min, Math.round(el.fontSize * 0.94 * 10) / 10);
  }
  // Boxes that had the same type size on a slide keep matching sizes (bullets, columns)
  function evenSizes(fitted) {
    const groups = new Map();
    for (const f of fitted) {
      const k = `${Math.round(f.size)}|${f.el.bold ? 1 : 0}`;
      groups.set(k, [...(groups.get(k) || []), f]);
    }
    for (const list of groups.values()) {
      const ratio = Math.min(...list.map((f) => f.el.fontSize / f.size));
      for (const f of list) f.el.fontSize = Math.round(f.size * ratio * 10) / 10;
    }
    for (const f of fitted) { const need = laidHeight(f.el); if (need > f.el.h) f.el.h = need; }
  }

  async function translateDeck(to, scope, withNotes) {
    if (translating || !hasTranslator()) return;
    const from = deck.lang || "en";
    const toName = langName(to);
    translating = true;
    let translator = null;
    try {
      const avail = await self.Translator.availability({ sourceLanguage: from, targetLanguage: to });
      if (avail === "unavailable") {
        status(`Chrome can't translate ${langName(from)} into ${toName} on this computer yet.`, "error");
        return;
      }
      showProgress(avail === "available" ? "Starting the translation…" : `Downloading ${toName} in Chrome…`);
      translator = await self.Translator.create({
        sourceLanguage: from,
        targetLanguage: to,
        monitor(m) { m.addEventListener("downloadprogress", (e) => showProgress(`Downloading ${toName} in Chrome · ${Math.round((e.loaded || 0) * 100)}%`)); }
      });
      // Slides still being read: translate once their text is in
      if (deck.slides.some((x) => x.status === "pending" || x.status === "working")) showProgress("Waiting for the text on every slide to be read…");
      await queue.catch(() => {});
      const targets = scope === "one" ? [slide()] : deck.slides.slice();
      commit();
      const cache = new Map();
      let boxes = 0;
      for (let i = 0; i < targets.length; i += 1) {
        const s = targets[i];
        if (!deck.slides.includes(s)) continue;
        showProgress(`Translating into ${toName}: slide ${i + 1} of ${targets.length}`);
        const fitted = [];
        for (const el of s.elements) {
          if (S.isFigure(el)) {
            const before = JSON.stringify([el.rows, el.title]);
            for (const row of el.rows) for (let c = 0; c < row.length; c += 1) row[c] = await translateText(translator, row[c], cache);
            if (el.title) el.title = await translateText(translator, el.title, cache);
            if (JSON.stringify([el.rows, el.title]) !== before) boxes += 1;
            continue;
          }
          if (el.type !== "text" || !String(el.text).trim()) continue;
          const text = await translateText(translator, el.text, cache);
          if (text === el.text) continue;
          const old = { lines: laidLines(el), height: laidHeight(el) };
          fitted.push({ el, size: el.fontSize });
          el.text = text;
          delete el.runs;
          delete el._lines;
          fitTranslated(el, s, old);
          boxes += 1;
        }
        evenSizes(fitted);
        if (withNotes && String(s.notes || "").trim()) s.notes = await translateText(translator, s.notes, cache);
        renderThumb(deck.slides.indexOf(s));
        if (s === slide()) renderStage();
      }
      if (scope !== "one") deck.lang = to;
      selected = null;
      renderAll();
      scheduleSave();
      status(boxes ? `Translated ${boxes} text box${boxes === 1 ? "" : "es"} into ${toName}. Ctrl+Z puts the original words back.` : "There was no text to translate yet.", boxes ? "ok" : "");
      track("Slide deck translated", { to, from, slides: targets.length, boxes });
    } catch (error) {
      status(`The translation stopped: ${error?.message || error}`, "error");
      track("Slide deck translation failed", { to, from });
    } finally {
      showProgress("");
      try { translator?.destroy?.(); } catch (_e) { /* already gone */ }
      translating = false;
    }
  }

  /* ---------- Restyle and brand kit ---------- */
  // One click restyles every slide: fonts, text and card colours, a background colour, your logo
  // in a corner, the NotebookLM mark covered, and find & replace. A brand kit (saved on this
  // computer) applies all of it to any deck; saving and reusing it, and the cover, are Pro.
  const THEMES = [
    { id: "clean", name: "Clean", head: "Arial", body: "Arial", ink: "#1f1f1f", text: "#3c4043", accent: "#0b57d0", card: "#f1f4f9", bg: "#ffffff" },
    { id: "navy", name: "Navy", head: "Georgia", body: "Arial", ink: "#14213d", text: "#3a4560", accent: "#1d4ed8", card: "#e8eefc", bg: "#f7f9fc" },
    { id: "paper", name: "Paper", head: "Georgia", body: "Georgia", ink: "#2b2118", text: "#4a3f35", accent: "#b45309", card: "#f3e9d8", bg: "#fbf7ef" },
    { id: "forest", name: "Forest", head: "Trebuchet MS", body: "Verdana", ink: "#14342b", text: "#33524a", accent: "#2f7d5b", card: "#e3f1ea", bg: "#f6faf7" },
    { id: "coral", name: "Coral", head: "Trebuchet MS", body: "Arial", ink: "#2d1b2e", text: "#4b3a4c", accent: "#e4572e", card: "#fde7df", bg: "#fffaf7" },
    { id: "mono", name: "Mono", head: "Helvetica", body: "Helvetica", ink: "#111111", text: "#444444", accent: "#111111", card: "#eeeeee", bg: "#ffffff" },
    { id: "night", name: "Night", head: "Verdana", body: "Verdana", ink: "#ffffff", text: "#d6dbe6", accent: "#8ab4f8", card: "#243049", bg: "#141b2d", bgOn: true }
  ];
  const KIT_KEY = "ntBrandKit";
  const loadKit = () => { try { return JSON.parse(localStorage.getItem(KIT_KEY) || "null"); } catch (_e) { return null; } };
  // What the panel holds between openings (the logo picked, the last settings)
  const brand = { theme: "", head: "Arial", body: "Arial", ink: "#1f1f1f", text: "#3c4043", accent: "#0b57d0", card: "#f1f4f9", bg: "#ffffff", bgOn: false, shapes: true, logo: null, corner: "tr", size: 12, cover: false, scope: "all" };
  const hexOk = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
  const lumOf = (c) => { const n = parseInt(String(c).slice(1), 16); return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
  const within = (o, el, pad = 6) => el.x >= o.x - pad && el.y >= o.y - pad && el.x + el.w <= o.x + o.w + pad && el.y + el.h <= o.y + o.h + pad;

  // Brightness behind a box: a shape under it, else the background colour, else the slide picture
  const probe = document.createElement("canvas");
  probe.width = probe.height = 6;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  function averageOf(s, x, y, w, h) {
    const src = s.bgMode === "color" ? null : s.clean || s.original;
    if (!src) return s.bgMode === "color" ? s.bgColor : "#ffffff";
    probeCtx.clearRect(0, 0, 6, 6);
    probeCtx.drawImage(src, Math.max(0, x), Math.max(0, y), Math.max(1, Math.min(w, s.w - x)), Math.max(1, Math.min(h, s.h - y)), 0, 0, 6, 6);
    const d = probeCtx.getImageData(0, 0, 6, 6).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4, hx = (v) => Math.round(v / n).toString(16).padStart(2, "0");
    return `#${hx(r)}${hx(g)}${hx(b)}`;
  }
  function behindLum(s, el) {
    const at = s.elements.indexOf(el);
    for (let k = at - 1; k >= 0; k -= 1) {
      const o = s.elements[k];
      if (isShape(o) && hexOk(o.fill) && within(o, el)) return lumOf(o.fill);
      if (o.type === "image" && within(o, el)) return null; // on a picture: leave its colour alone
    }
    return lumOf(averageOf(s, el.x, el.y, el.w, el.h));
  }
  // A colour that reads on what's behind it
  function readable(c, behind, darkFallback, lightFallback) {
    if (behind === null) return null;
    if (behind < 0.5 && lumOf(c) < 0.62) return lightFallback;
    if (behind >= 0.5 && lumOf(c) > 0.55) return darkFallback;
    return c;
  }

  function restyleSlide(s, o) {
    const texts = s.elements.filter((e) => e.type === "text" && String(e.text).trim());
    const sizes = texts.map((e) => e.fontSize).sort((a, b) => a - b);
    const max = sizes[sizes.length - 1] || 0, median = sizes[Math.floor(sizes.length / 2)] || 0;
    const headCut = texts.length > 1 ? Math.max(max * 0.72, median * 1.35) : 40;
    if (o.bgOn) Object.assign(s, { bgMode: "color", bgColor: o.bg });
    if (o.shapes) {
      for (const e of s.elements) {
        if (!isShape(e) || !hexOk(e.fill) || e.brand) continue;
        if (e.w * e.h < s.w * s.h * 0.02) continue; // small marks and chart bars keep their colour
        e.fill = lumOf(e.fill) > 0.82 ? o.card : o.accent;
      }
    }
    for (const e of s.elements.filter(S.isFigure)) {
      e.fontFamily = o.body;
      if (hexOk(o.accent)) e.accent = o.accent;
      e.color = readable(o.text, behindLum(s, e), "#3c4043", "#e8eaed") || e.color;
    }
    for (const e of texts) {
      const head = e.fontSize >= headCut;
      e.fontFamily = head ? o.head : o.body;
      const bl = behindLum(s, e);
      // (text that was in a strong colour, a kicker or a highlight, takes the accent)
      const vivid = hexOk(e.color) && (() => { const n = parseInt(e.color.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return Math.max(r, g, b) - Math.min(r, g, b) > 90; })();
      const c = readable(vivid ? o.accent : head ? o.ink : o.text, bl, head ? "#1f1f1f" : "#3c4043", head ? "#ffffff" : "#e8eaed");
      if (!c) continue;
      e.color = c;
      const accent = readable(o.accent, bl, c, c) || c;
      if (e.labelColor) e.labelColor = accent;
      if (e.runs) e.runs = e.runs.map((r) => (r.color ? { ...r, color: accent } : r));
      delete e._lines;
    }
  }

  // The NotebookLM mark in the bottom-right corner: its text box or picture goes; anything left in
  // the slide picture is covered with a patch in the colour around it.
  function coverMark(s) {
    let n = 0;
    s.elements = s.elements.filter((e) => {
      const corner = e.y > s.h * 0.82 && e.x > s.w * 0.55 && !e.brand;
      const mark = corner && ((e.type === "text" && /notebook\s*lm/i.test(e.text) && e.text.length < 30) || (e.type === "image" && e.detected && e.w < s.w * 0.22 && e.h < s.h * 0.12));
      if (mark) n += 1;
      return !mark;
    });
    s.elements = s.elements.filter((e) => e.brand !== "cover");
    const src = s.bgMode === "color" ? null : s.clean || s.original;
    if (!src) return n;
    const rx = Math.round(s.w * 0.72), ry = Math.round(s.h * 0.86), rw = s.w - rx, rh = s.h - ry;
    const d = src.getContext("2d", { willReadFrequently: true }).getImageData(rx, ry, rw, rh).data;
    // the colour around it: the corner region's own edge
    const edge = [];
    for (let x = 0; x < rw; x += 3) edge.push(4 * x, 4 * ((rh - 1) * rw + x));
    for (let y = 0; y < rh; y += 3) edge.push(4 * (y * rw), 4 * (y * rw + rw - 1));
    const med = [0, 1, 2].map((c) => edge.map((i) => d[i + c]).sort((a, b) => a - b)[edge.length >> 1]);
    const off = (i) => Math.abs(d[i] - med[0]) + Math.abs(d[i + 1] - med[1]) + Math.abs(d[i + 2] - med[2]);
    if (edge.filter((i) => off(i) > 36).length > edge.length * 0.12) return n; // a busy corner: leave it
    let x0 = rw, y0 = rh, x1 = -1, y1 = -1;
    for (let y = 2; y < rh - 2; y += 1) for (let x = 2; x < rw - 2; x += 1) if (off(4 * (y * rw + x)) > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0 || x1 - x0 > s.w * 0.25 || y1 - y0 > s.h * 0.1) return n;
    const pad = Math.round(s.h * 0.01);
    const hx = (v) => v.toString(16).padStart(2, "0");
    s.elements.unshift({ id: S.id(), type: "rect", brand: "cover", x: rx + x0 - pad, y: ry + y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad, fill: `#${hx(med[0])}${hx(med[1])}${hx(med[2])}`, radius: 0, opacity: 1, stroke: "#1f1f1f", strokeWidth: 0 });
    return n + 1;
  }

  function placeLogo(s, logo, corner, size) {
    s.elements = s.elements.filter((e) => e.brand !== "logo");
    if (!logo) return;
    const w = Math.round(s.w * size / 100), h = Math.round(w * logo.h / logo.w), m = Math.round(s.w * 0.025);
    const x = corner.includes("l") ? m : s.w - w - m, y = corner.includes("t") ? m : s.h - h - m;
    s.elements.push({ id: S.id(), type: "image", brand: "logo", src: logo.src, x, y, w, h, opacity: 1, keepRatio: true });
  }

  // Pro: in the extension its upgrade dialog; on the website the account's plan
  async function proOk() {
    if (window.NotebookToolsPlan?.requirePro) return window.NotebookToolsPlan.requirePro("brand-kit");
    if (!onWeb) return true;
    let pro = false;
    try { pro = (await window.NTAuth?.getProfile())?.plan === "pro"; } catch (_e) { pro = false; }
    if (!pro) {
      closePop();
      statusWithButton("Saving your brand kit, applying it to any deck, and covering the NotebookLM mark are part of Pro: $49 once, for life.", "Get Pro", () => { location.href = "/pricing"; });
      track("Brand kit upgrade shown", {});
    }
    return pro;
  }

  function readBrandForm() {
    const v = (id) => $(`#${id}`)?.value;
    Object.assign(brand, {
      head: v("seBkHead") || brand.head, body: v("seBkBody") || brand.body,
      ink: v("seBkInk") || brand.ink, text: v("seBkText") || brand.text, accent: v("seBkAccent") || brand.accent,
      bgOn: !!$("#seBkBgOn")?.checked, bg: v("seBkBg") || brand.bg, shapes: !!$("#seBkShapes")?.checked,
      corner: v("seBkCorner") || brand.corner, size: Number(v("seBkSize")) || brand.size, cover: !!$("#seBkCover")?.checked,
      scope: $('input[name="seBkScope"]:checked')?.value || "all"
    });
    const t = THEMES.find((x) => x.id === brand.theme);
    if (t) brand.card = t.card;
  }

  async function applyBrand({ kit = false } = {}) {
    if (brand.cover && !(await proOk())) return;
    await queue.catch(() => {});
    const targets = brand.scope === "one" && !kit ? [slide()] : deck.slides.slice();
    commit();
    let covered = 0;
    for (const s of targets) {
      restyleSlide(s, brand);
      placeLogo(s, brand.logo, brand.corner, brand.size);
      if (brand.cover) covered += coverMark(s);
    }
    selected = null;
    renderAll();
    scheduleSave();
    status(`Restyled ${targets.length} slide${targets.length === 1 ? "" : "s"}${brand.logo ? " with your logo" : ""}${brand.cover ? `; NotebookLM mark covered on ${covered}` : ""}. Ctrl+Z undoes it.`, "ok");
    track("Deck restyled", { theme: brand.theme || "custom", slides: targets.length, logo: brand.logo ? "yes" : "no", cover: brand.cover ? "yes" : "no", kit: kit ? "yes" : "no" });
  }

  function replaceEverywhere(find, repl, matchCase) {
    if (!find) return status("Type the words to find first.");
    const re = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), matchCase ? "g" : "gi");
    let boxes = 0, hits = 0;
    const changes = [];
    for (const s of deck.slides) {
      for (const el of s.elements) {
        // (without Match case, "Sleep" → "Rest" and "SLEEP" → "REST": the found word's case is kept)
        const swap = (t) => String(t ?? "").replace(re, (m) => { hits += 1; return matchCase || !repl ? repl : m === m.toUpperCase() && m.length > 1 ? repl.toUpperCase() : m[0] === m[0].toUpperCase() ? repl[0].toUpperCase() + repl.slice(1) : repl; });
        const was = hits;
        if (S.isFigure(el)) {
          const rows = el.rows.map((row) => row.map(swap)), title = swap(el.title);
          if (hits > was) changes.push([el, { rows, title }]);
          continue;
        }
        if (el.type !== "text") continue;
        const text = swap(el.text);
        if (hits > was) changes.push([el, text]);
      }
    }
    if (!changes.length) return status(`“${find}” isn't on any slide.`);
    commit();
    for (const [el, text] of changes) {
      boxes += 1;
      if (S.isFigure(el)) { Object.assign(el, text); continue; }
      if (el.runs) el.runs = S.remapRuns(el.text, text, el.runs);
      el.text = text;
      delete el._lines;
    }
    renderAll();
    scheduleSave();
    status(`Replaced ${hits} time${hits === 1 ? "" : "s"} in ${boxes} text box${boxes === 1 ? "" : "es"}. Ctrl+Z undoes it.`, "ok");
    track("Deck find and replace", { hits, boxes });
  }

  function restylePop() {
    const kit = loadKit();
    const fontOpts = (cur) => FONTS.map((f) => `<option${f === cur ? " selected" : ""}>${esc(f)}</option>`).join("");
    const colour = (id, label, value) => `<label class="se-bk-col"><input type="color" id="${id}" value="${value}"><span>${label}</span></label>`;
    return `<div class="se-bk">
      <p class="se-pop-title">Restyle every slide</p>
      <div class="se-bk-themes">${THEMES.map((t) => `<button type="button" class="se-bk-theme${brand.theme === t.id ? " is-on" : ""}" data-act="bk-theme" data-theme="${t.id}" title="${t.name}: ${t.head} headings"><span class="se-bk-sw" style="background:${t.bg};color:${t.ink};font-family:${S.cssFamily(t.head).replace(/"/g, "'")}">Aa<i style="background:${t.accent}"></i></span><small>${t.name}</small></button>`).join("")}</div>
      <p class="se-pop-sub">Fonts</p>
      <div class="se-bk-row"><label><span>Headings</span><select id="seBkHead">${fontOpts(brand.head)}</select></label><label><span>Text</span><select id="seBkBody">${fontOpts(brand.body)}</select></label></div>
      <p class="se-pop-sub">Colours</p>
      <div class="se-bk-row">${colour("seBkInk", "Headings", brand.ink)}${colour("seBkText", "Text", brand.text)}${colour("seBkAccent", "Accent", brand.accent)}</div>
      <label class="se-pop-item"><input type="checkbox" id="seBkShapes"${brand.shapes ? " checked" : ""}> Recolour cards and boxes</label>
      <label class="se-pop-item"><input type="checkbox" id="seBkBgOn"${brand.bgOn ? " checked" : ""}> Plain background <input type="color" id="seBkBg" value="${brand.bg}" class="se-bk-inline"></label>
      <p class="se-pop-sub">Your logo</p>
      <div class="se-bk-logo">
        <button type="button" class="se-btn" data-act="bk-logo">${brand.logo ? `<img src="${brand.logo.src}" alt="">Change` : `${ico("image")}<span>Choose logo</span>`}</button>
        ${brand.logo ? '<button type="button" class="se-btn is-icon" data-act="bk-logo-clear" title="No logo">×</button>' : ""}
        <select id="seBkCorner" title="Corner">${[["tr", "Top right"], ["tl", "Top left"], ["br", "Bottom right"], ["bl", "Bottom left"]].map(([v, l]) => `<option value="${v}"${brand.corner === v ? " selected" : ""}>${l}</option>`).join("")}</select>
        <input type="range" id="seBkSize" min="5" max="25" value="${brand.size}" title="Logo size">
      </div>
      <label class="se-pop-item"><input type="checkbox" id="seBkCover"${brand.cover ? " checked" : ""}> Cover the NotebookLM mark <span class="se-bk-pro">Pro</span></label>
      <div class="se-seg se-tr-scope"><label><input type="radio" name="seBkScope" value="all"${brand.scope !== "one" ? " checked" : ""}>All slides</label><label><input type="radio" name="seBkScope" value="one"${brand.scope === "one" ? " checked" : ""}>This slide</label></div>
      <button type="button" class="se-btn is-primary se-tr-go" data-act="bk-apply">${ico("palette")}<span>Apply</span></button>
      <p class="se-pop-sub">My brand kit <span class="se-bk-pro">Pro</span></p>
      <div class="se-bk-row">
        <button type="button" class="se-btn" data-act="bk-save">Save as my kit</button>
        <button type="button" class="se-btn" data-act="bk-use"${kit ? "" : " disabled"} title="${kit ? "Apply your saved fonts, colours and logo to every slide" : "Save a kit first"}">Apply my kit</button>
      </div>
      <p class="se-pop-sub">Find and replace</p>
      <div class="se-bk-row se-bk-find"><input type="text" id="seBkFind" placeholder="Find"><input type="text" id="seBkRepl" placeholder="Replace with"></div>
      <div class="se-bk-row"><label class="se-pop-item"><input type="checkbox" id="seBkCase"> Match case</label><button type="button" class="se-btn" data-act="bk-replace">Replace all</button></div>
      <p class="se-pop-note">Fonts and colours stay editable, and carry into the PowerPoint. Ctrl+Z undoes any of it.</p>
    </div>`;
  }

  const logoInput = document.createElement("input");
  logoInput.type = "file";
  logoInput.accept = "image/png,image/jpeg,image/webp,image/svg+xml";
  logoInput.id = "seBkLogoInput";
  logoInput.hidden = true;
  app.append(logoInput);
  logoInput.addEventListener("change", async () => {
    const file = logoInput.files?.[0];
    logoInput.value = "";
    if (!file) return;
    const src = await new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(file); });
    const im = new Image();
    im.src = src;
    await im.decode().catch(() => {});
    brand.logo = { src, w: im.naturalWidth || 400, h: im.naturalHeight || 200 };
    reopenRestyle();
  });
  function reopenRestyle(read = true) {
    const btn = app.querySelector('[data-pop="restyle"]');
    if (!btn) return;
    if (read) readBrandForm();
    closePop();
    openPop(btn);
  }

  /* ---------- Popovers (colours, shapes, arrange) ---------- */
  let popFor = null; // { kind, prop }
  function closePop() {
    $("#sePop").hidden = true;
    popFor = null;
    app.querySelectorAll("[data-pop].is-on").forEach((b) => b.classList.remove("is-on"));
  }
  let popSel = null; // words selected in the box being typed in when the colour list opened
  function openPop(btn) {
    popSel = null;
    if (editing && btn.dataset.prop === "color") {
      const txt = nodeOf(editing)?.querySelector(".se-txt");
      popSel = txt ? textSelection(txt) : null;
    }
    const kind = btn.dataset.pop;
    if (popFor && popFor.btn === btn) return closePop();
    closePop();
    const pop = $("#sePop");
    const el = find(selected);
    let html = "";
    if (kind === "color") {
      const prop = btn.dataset.prop;
      const current = prop === "bg" ? slide().bgColor : el?.[prop];
      const used = [...new Set(slide().elements.flatMap((e) => [e.color, e.fill, e.labelColor, e.stroke, e.highlight]).filter((c) => /^#[0-9a-f]{6}$/i.test(c || "")))].slice(0, 7);
      const chip = (c) => `<button type="button" class="se-chipc${String(current).toLowerCase() === c.toLowerCase() ? " is-on" : ""}" data-pick="${c}" style="background:${c}" title="${c}" aria-label="${c}"></button>`;
      html = `
        <p class="se-pop-title">${btn.title}</p>
        ${btn.dataset.none ? `<button type="button" class="se-pop-item" data-pick="none"><span class="se-nocolor"></span>No ${btn.dataset.none}</button>` : ""}
        <div class="se-chips">${PALETTE.map(chip).join("")}</div>
        ${used.length ? `<p class="se-pop-sub">On this slide</p><div class="se-chips">${used.map(chip).join("")}</div>` : ""}
        <label class="se-pop-item se-custom"><input type="color" data-pick-input value="${/^#[0-9a-f]{6}$/i.test(current || "") ? current : "#0b57d0"}"> Custom colour…</label>`;
      popFor = { kind, prop, btn };
    } else if (kind === "shapes") {
      html = `<p class="se-pop-title">Insert shape</p><div class="se-shape-grid">${[
        ["add-rect", "rect", "Rectangle"], ["add-rounded", "rounded", "Rounded"], ["add-ellipse", "ellipse", "Ellipse"],
        ["add-triangle", "triangle", "Triangle"], ["add-line", "line", "Line"], ["add-arrow", "arrow", "Arrow"]
      ].map(([act, ic, label]) => `<button type="button" class="se-tile" data-act="${act}">${ico(ic, 22)}<span>${label}</span></button>`).join("")}</div>`;
      popFor = { kind, btn };
    } else if (kind === "charts") {
      html = `<p class="se-pop-title">Insert chart</p><div class="se-shape-grid">${CHARTS.map(([k, ic, label]) => `<button type="button" class="se-tile" data-act="add-chart" data-kind="${k}">${ico(ic, 22)}<span>${label}</span></button>`).join("")}</div><p class="se-pop-note">Stays a real chart in PowerPoint, with its own data sheet.</p>`;
      popFor = { kind, btn };
    } else if (kind === "arrange") {
      const item = (act, ic, label, key = "") => `<button type="button" class="se-pop-item" data-act="${act}">${ico(ic)}<span>${label}</span>${key ? `<kbd>${key}</kbd>` : ""}</button>`;
      html = `
        <p class="se-pop-title">Layer</p>
        ${item("front", "front", "Bring to front", "Ctrl+Shift+]")}${item("forward", "forward", "Bring forward", "Ctrl+]")}${item("backward", "backward", "Send backward", "Ctrl+[")}${item("back", "back", "Send to back", "Ctrl+Shift+[")}
        <p class="se-pop-sub">Line up with the slide</p>
        <div class="se-row">${[["al-l", "alL", "Left"], ["al-c", "alC", "Centre"], ["al-r", "alR", "Right"], ["al-t", "alT", "Top"], ["al-m", "alM", "Middle"], ["al-b", "alB", "Bottom"]].map(([a, ic, l]) => `<button type="button" class="se-btn is-icon" data-act="${a}" title="Align ${l.toLowerCase()} on slide" aria-label="Align ${l.toLowerCase()} on slide">${ico(ic)}</button>`).join("")}</div>`;
      popFor = { kind, btn };
    }
    if (kind === "translate") {
      html = translatePop();
      popFor = { kind, btn };
    }
    if (kind === "restyle") {
      html = restylePop();
      popFor = { kind, btn };
    }
    pop.innerHTML = html;
    pop.hidden = false;
    btn.classList.add("is-on");
    const host = $("#seEditor").getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const left = Math.min(r.left - host.left, host.width - pop.offsetWidth - 8);
    pop.style.left = `${Math.max(8, left)}px`;
    pop.style.top = `${r.bottom - host.top + 6}px`;
  }

  function applyColor(prop, value, opts) {
    if (prop === "bg") {
      if (!opts?.noCommit) commit();
      Object.assign(slide(), { bgMode: "color", bgColor: value === "none" ? "#ffffff" : value });
      renderStage();
      refreshThumbSoon();
      renderPanels();
      return;
    }
    const v = value === "none" ? (prop === "highlight" ? "" : "none") : value;
    // Text colour on the selected words only
    if (prop === "color" && popSel && editing && v !== "none") {
      const el = find(editing), txt = nodeOf(editing)?.querySelector(".se-txt");
      if (el && txt) {
        if (!opts?.noCommit) commit();
        el.text = txt.innerText.replace(/\n$/, "");
        S.applyStyle(el, popSel[0], popSel[1], { color: v });
        setText(txt, el);
        refreshThumbSoon();
        return;
      }
    }
    const props = { [prop]: v };
    // Picking an outline colour with no width gives it a visible width.
    const el = find(selected);
    if (prop === "stroke" && el && !el.strokeWidth && v !== "none") props.strokeWidth = el.type === "line" ? 4 : 3;
    update(props, opts);
  }

  $("#sePop").addEventListener("click", (event) => {
    const pick = event.target.closest("[data-pick]");
    if (pick && popFor?.prop) {
      applyColor(popFor.prop, pick.dataset.pick);
      closePop();
      renderPanels();
    }
  });
  let customCommitted = false;
  $("#sePop").addEventListener("input", (event) => {
    if (!event.target.matches("[data-pick-input]") || !popFor?.prop) return;
    applyColor(popFor.prop, event.target.value, { noCommit: customCommitted });
    customCommitted = true;
  });
  $("#sePop").addEventListener("change", () => { customCommitted = false; renderFmt(); });

  /* ---------- Format strip ---------- */
  const colorBtn = (prop, title, value, glyph, none) => `<button type="button" class="se-btn se-colorbtn" data-pop="color" data-prop="${prop}" title="${title}"${none ? ` data-none="${none}"` : ""}>${glyph}<i style="background:${value && value !== "none" ? value : "transparent"}"${!value || value === "none" ? ' class="is-none"' : ""}></i></button>`;
  const tog = (attr, val, on, title, inner) => `<button type="button" class="se-btn is-icon${on ? " is-on" : ""}" data-${attr}="${val}" title="${title}" aria-pressed="${on ? "true" : "false"}">${inner}</button>`;
  const opts = (list, value, fmt = (v) => v) => {
    const vals = list.includes(value) ? list : [...list, value].sort((a, b) => a - b);
    return vals.map((v) => `<option value="${v}"${v === value ? " selected" : ""}>${fmt(v)}</option>`).join("");
  };
  const tail = (el) => `
    <span class="se-fmt-fill"></span>
    <button type="button" class="se-btn" data-pop="arrange" title="Layer order and alignment">${ico("layers")}<span>Arrange</span></button>
    <button type="button" class="se-btn is-icon${el.locked ? " is-on" : ""}" data-act="lock" title="${el.locked ? "Unlock" : "Lock position"} (Ctrl+L)" aria-label="${el.locked ? "Unlock" : "Lock position"} (Ctrl+L)">${ico(el.locked ? "lock" : "unlock")}</button>
    <button type="button" class="se-btn is-icon" data-act="dup" title="Duplicate (Ctrl+D)" aria-label="Duplicate (Ctrl+D)">${ico("copy")}</button>
    <button type="button" class="se-btn is-icon is-danger" data-act="del" title="Delete (Del)" aria-label="Delete (Del)">${ico("trash")}</button>`;
  const outline = (el) => `
    ${colorBtn("stroke", "Outline colour", el.strokeWidth ? el.stroke : "none", ico("rect"), "outline")}
    <label class="se-mini" title="Outline width">${ico("minus")}<select data-prop="strokeWidth" aria-label="Outline width">${opts(WIDTHS, Number(el.strokeWidth || 0), (v) => (v ? `${v} pt` : "None"))}</select></label>`;

  function renderFmt() {
    const fmt = $("#seFmt");
    const s = slide();
    if (!s) return (fmt.innerHTML = "");
    const el = selected && find(selected);
    if (!el) {
      const tr = s.transition?.type || "none";
      fmt.innerHTML = `
        <span class="se-fmt-title">Slide ${cur + 1}</span>
        ${colorBtn("bg", "Background colour", s.bgMode === "color" ? s.bgColor : "", '<span class="se-glyph">Bg</span>')}
        ${s.bgMode === "color" && s.clean !== s.original ? '<button type="button" class="se-btn" data-act="bg-image" title="Use the slide picture as background">Use slide picture</button>' : ""}
        <span class="se-sep"></span>
        <label class="se-mini is-wide" title="Transition into this slide">${ico("sparkle")}<select data-slideprop="transition" aria-label="Transition">${TRANSITIONS.map(([v, l]) => `<option value="${v}"${v === tr ? " selected" : ""}>${v === "none" ? "No transition" : l}</option>`).join("")}</select></label>
        <span class="se-fmt-fill"></span>
        <span class="se-fmt-hint">Click anything on the slide to format it · double-click text to type</span>`;
      return;
    }
    if (el.type === "text") {
      fmt.innerHTML = `
        <select class="se-font" data-prop="fontFamily" aria-label="Font" style="font-family:${S.cssFamily(el.fontFamily)}">${FONTS.map((f) => `<option${f === el.fontFamily ? " selected" : ""} style="font-family:${S.cssFamily(f)}">${f}</option>`).join("")}</select>
        <span class="se-num">
          <button type="button" class="se-btn is-icon" data-act="size-down" title="Smaller (Ctrl+Shift+<)" aria-label="Smaller (Ctrl+Shift+<)">${ico("minus", 14)}</button>
          <input type="number" min="6" max="400" value="${Math.round(el.fontSize)}" data-prop="fontSize" aria-label="Font size">
          <button type="button" class="se-btn is-icon" data-act="size-up" title="Bigger (Ctrl+Shift+>)" aria-label="Bigger (Ctrl+Shift+>)">${ico("plus", 14)}</button>
        </span>
        <span class="se-sep"></span>
        ${tog("toggle", "bold", el.bold, "Bold (Ctrl+B)", "<b>B</b>")}
        ${tog("toggle", "italic", el.italic, "Italic (Ctrl+I)", '<i style="font-family:Georgia,serif">I</i>')}
        ${tog("toggle", "underline", el.underline, "Underline (Ctrl+U)", '<u>U</u>')}
        ${tog("toggle", "strike", el.strike, "Strikethrough", "<s>S</s>")}
        ${colorBtn("color", "Text colour", el.color, '<span class="se-glyph">A</span>')}
        ${colorBtn("highlight", "Highlight", el.highlight || "none", '<span class="se-glyph se-hl">ab</span>', "highlight")}
        <span class="se-sep"></span>
        ${tog("act", "list-bullet", /^•\s/.test(el.text), "Bulleted list", ico("bullets"))}
        ${tog("act", "list-number", /^\d+\.\s/.test(el.text), "Numbered list", ico("numbers"))}
        <span class="se-sep"></span>
        ${["left", "center", "right", "justify"].map((a) => tog("align", a, el.align === a, `Align ${a}`, ico(a))).join("")}
        <span class="se-sep"></span>
        ${[["top", "vtop"], ["middle", "vmiddle"], ["bottom", "vbottom"]].map(([v, ic]) => tog("valign", v, (el.valign || "top") === v, `Place text at the ${v}`, ico(ic))).join("")}
        <label class="se-mini" title="Line spacing">${ico("spacing")}<select data-prop="lineHeight" aria-label="Line spacing">${opts(SPACING, Math.round(el.lineHeight * 100) / 100, (v) => Number(v).toFixed(2).replace(/0$/, ""))}</select></label>
        ${tail(el)}`;
    } else if (isShape(el)) {
      fmt.innerHTML = `
        <span class="se-fmt-title">${elName(el)}</span>
        ${colorBtn("fill", "Fill colour", el.fill, '<span class="se-glyph">Fill</span>', "fill")}
        ${outline(el)}
        ${el.type === "rect" ? `<label class="se-mini is-range" title="Corner roundness">${ico("rounded")}<input type="range" min="0" max="${Math.round(Math.min(el.w, el.h) / 2)}" value="${el.radius || 0}" data-prop="radius" aria-label="Corner roundness"></label>` : ""}
        <span class="se-sep"></span>
        <button type="button" class="se-btn" data-act="shape-text" title="Put a text box on this shape">${ico("text")}<span>Add text</span></button>
        ${tail(el)}`;
    } else if (el.type === "line") {
      fmt.innerHTML = `
        <span class="se-fmt-title">${elName(el)}</span>
        ${colorBtn("stroke", "Line colour", el.stroke, ico("line"))}
        <label class="se-mini" title="Line width">${ico("minus")}<select data-prop="strokeWidth" aria-label="Line width">${opts(WIDTHS.slice(1), Number(el.strokeWidth || 4), (v) => `${v} pt`)}</select></label>
        ${tog("toggle", "arrow", el.arrow, "Arrow head", ico("arrow"))}
        ${tog("toggle", "flip", el.flip, "Flip direction", ico("flip"))}
        ${tail(el)}`;
    } else if (S.isFigure(el)) {
      const table = el.type === "table";
      fmt.innerHTML = `
        <span class="se-fmt-title">${elName(el)}</span>
        <button type="button" class="se-btn" data-act="edit-data" title="Change the words and numbers">${ico("table")}<span>Edit data</span></button>
        ${table ? "" : `<label class="se-mini is-wide" title="Chart type">${ico("chart")}<select data-prop="kind" aria-label="Chart type">${CHARTS.map(([k, , label]) => `<option value="${k}"${k === el.kind ? " selected" : ""}>${label}</option>`).join("")}</select></label>`}
        <span class="se-sep"></span>
        <select class="se-font" data-prop="fontFamily" aria-label="Font" style="font-family:${S.cssFamily(el.fontFamily)}">${FONTS.map((f) => `<option${f === el.fontFamily ? " selected" : ""} style="font-family:${S.cssFamily(f)}">${f}</option>`).join("")}</select>
        <span class="se-num">
          <button type="button" class="se-btn is-icon" data-act="size-down" title="Smaller (Ctrl+Shift+<)" aria-label="Smaller (Ctrl+Shift+<)">${ico("minus", 14)}</button>
          <input type="number" min="6" max="200" value="${Math.round(el.fontSize)}" data-prop="fontSize" aria-label="Font size">
          <button type="button" class="se-btn is-icon" data-act="size-up" title="Bigger (Ctrl+Shift+>)" aria-label="Bigger (Ctrl+Shift+>)">${ico("plus", 14)}</button>
        </span>
        ${colorBtn("color", "Text colour", el.color, '<span class="se-glyph">A</span>')}
        ${colorBtn("accent", "Main colour", el.accent, ico("palette"))}
        <span class="se-sep"></span>
        ${table
          ? `${tog("toggle", "header", el.header !== false, "First row is a heading", "<b>H</b>")}${tog("toggle", "stripe", el.stripe, "Shade every other row", ico("bullets"))}`
          : `${tog("toggle", "values", el.values !== false, "Show the numbers", "<b>12</b>")}${tog("toggle", "legend", el.legend !== false, "Show the legend", ico("bullets"))}`}
        ${tail(el)}`;
    } else {
      fmt.innerHTML = `
        <span class="se-fmt-title">${el.detected ? "Picture from the slide" : "Picture"}</span>
        ${outline(el)}
        <span class="se-sep"></span>
        <button type="button" class="se-btn" data-act="replace-image" title="Swap in another picture, same place and size">${ico("image")}<span>Replace</span></button>
        <button type="button" class="se-btn" data-act="fit-image" title="Restore the picture's own proportions">Reset shape</button>
        <button type="button" class="se-btn" data-act="merge-image" title="Merge this picture with another one: click this, then the other picture">Merge</button>
        <button type="button" class="se-btn" data-act="split-image" title="Cut this picture into its separate parts">Split</button>
        ${tail(el)}`;
    }
  }

  /* ---------- Inspector ---------- */
  function tabs() {
    return `<div class="se-tabs" role="tablist">
      <button type="button" role="tab" class="${tab === "design" ? "is-on" : ""}" aria-selected="${tab === "design"}" data-tab="design">${ico("design", 14)} Design</button>
      <button type="button" role="tab" class="${tab === "motion" ? "is-on" : ""}" aria-selected="${tab === "motion"}" data-tab="motion">${ico("motion", 14)} Motion</button>
    </div>`;
  }

  function sequence(s) {
    const list = animsOf(s);
    if (!list.length) return `<p class="se-hint">Nothing on this slide animates yet. Select a text box or picture and pick an entrance.</p>`;
    return `<ol class="se-seq">${list.map((e, i) => `<li><button type="button" class="${e.id === selected ? "is-on" : ""}" data-pick-el="${e.id}"><span class="se-seq-n">${i + 1}</span><span class="se-seq-name">${esc(elName(e))}</span><span class="se-seq-fx">${(ENTRANCES.find((x) => x[0] === e.anim.type) || [])[1] || ""}</span></button></li>`).join("")}</ol>`;
  }

  function renderProps() {
    const box = $("#seProps");
    const s = slide();
    if (!s) return (box.innerHTML = "");
    const el = selected && find(selected);
    if (!el) {
      if (tab === "motion") {
        const tr = s.transition || { type: "none", dur: 0.7 };
        box.innerHTML = `${tabs()}
          <p class="se-label">Transition into slide ${cur + 1}</p>
          <div class="se-tiles">${TRANSITIONS.map(([v, l]) => `<button type="button" class="se-tile se-tr-${v}${tr.type === v ? " is-on" : ""}" data-transition="${v}"><span class="se-tr-demo"><i></i></span><span>${l}</span></button>`).join("")}</div>
          <div class="se-field"><span>Speed</span><div class="se-seg">${[[0.4, "Fast"], [0.7, "Medium"], [1.2, "Slow"]].map(([v, l]) => `<label><input type="radio" name="seTrDur" value="${v}"${Math.abs((tr.dur || 0.7) - v) < 0.01 ? " checked" : ""}>${l}</label>`).join("")}</div></div>
          <div class="se-row"><button type="button" class="se-btn is-small" data-act="preview-tr"${tr.type === "none" ? " disabled" : ""}>${ico("play", 14)} Preview</button><button type="button" class="se-btn is-small" data-act="tr-all">Use on all slides</button></div>
          <p class="se-label">Order on this slide</p>
          ${sequence(s)}`;
        return;
      }
      box.innerHTML = `${tabs()}
        <p class="se-label">Slide ${cur + 1}</p>
        <div class="se-field"><span>Background</span>
          <div class="se-seg">
            <label><input type="radio" name="seBg" value="image"${s.bgMode === "image" ? " checked" : ""}>Slide picture</label>
            <label><input type="radio" name="seBg" value="color"${s.bgMode === "color" ? " checked" : ""}>Colour</label>
          </div>
        </div>
        <div class="se-field"><span>Text</span>
          <p class="se-hint">${s.status === "done" ? `${s.elements.filter((e) => e.type === "text").length} text boxes. Double-click text on the slide to edit it; drag to move.` : s.status === "error" ? "This slide couldn't be read; its text stays part of the image." : "Reading…"}</p>
          <div class="se-row"><button type="button" class="se-btn is-small" data-act="reread">Read text again</button><button type="button" class="se-btn is-small" data-act="clear-text">Remove text boxes</button></div>
        </div>
        <div class="se-field"><span>Speaker notes</span><textarea id="seNotes" rows="5" placeholder="Notes for this slide. Saved in the PowerPoint, not shown on the slide.">${esc(s.notes)}</textarea></div>
        <div class="se-row se-slide-actions"><button type="button" class="se-btn is-small" data-act="dup-slide">${ico("copy")} Duplicate slide</button><button type="button" class="se-btn is-small is-danger" data-act="del-slide"${deck.slides.length < 2 ? " disabled" : ""}>${ico("trash")} Delete slide</button></div>`;
      return;
    }
    if (tab === "motion") {
      const a = el.anim || { type: "none" };
      const list = animsOf(s);
      const pos = list.indexOf(el);
      box.innerHTML = `${tabs()}
        <p class="se-label">Entrance · ${esc(elName(el))}</p>
        <div class="se-tiles">${ENTRANCES.map(([v, l]) => `<button type="button" class="se-tile se-an-${v}${a.type === v ? " is-on" : ""}" data-anim="${v}"><span class="se-an-demo"><i></i></span><span>${l}</span></button>`).join("")}</div>
        ${a.type !== "none" ? `
          <div class="se-field"><span>Speed</span><select data-animprop="dur">${DURATIONS.map(([v, l]) => `<option value="${v}"${Math.abs((a.dur || 0.5) - v) < 0.01 ? " selected" : ""}>${l} (${v}s)</option>`).join("")}</select></div>
          <div class="se-field"><span>Plays on click ${pos + 1} of ${list.length}</span>
            <div class="se-row"><button type="button" class="se-btn is-small" data-act="anim-earlier"${pos <= 0 ? " disabled" : ""}>Earlier</button><button type="button" class="se-btn is-small" data-act="anim-later"${pos >= list.length - 1 ? " disabled" : ""}>Later</button><button type="button" class="se-btn is-small" data-act="preview-anim">${ico("play", 14)} Preview</button></div>
          </div>` : ""}
        <p class="se-label">Order on this slide</p>
        ${sequence(s)}`;
      return;
    }
    const k = CM_WIDE / s.w;
    const cm = (v) => (Math.round(v * k * 100) / 100).toFixed(2);
    box.innerHTML = `${tabs()}
      <p class="se-label">${esc(elName(el))}</p>
      ${el.type === "text" ? `<div class="se-field"><span>Text</span><textarea data-prop="text" rows="4">${esc(el.text)}</textarea></div>` : ""}
      ${S.isFigure(el) ? `<div class="se-row"><button type="button" class="se-btn is-small" data-act="edit-data">${ico("table", 14)} Edit data</button></div><p class="se-hint">Stays a real ${el.type} in PowerPoint and Google Slides. Double-click it to change the data.</p>` : ""}
      ${el.detected && el.type === "image" ? '<p class="se-hint">Cut out of the slide picture. Drag to move, use the handles to resize (Shift keeps its shape), Delete removes it.</p>' : ""}
      <div class="se-field"><span>Position (cm)</span>
        <div class="se-grid2"><label class="se-unit"><b>X</b><input type="number" step="0.1" value="${cm(el.x)}" data-geom="x"></label><label class="se-unit"><b>Y</b><input type="number" step="0.1" value="${cm(el.y)}" data-geom="y"></label></div>
      </div>
      <div class="se-field"><span>Size (cm)</span>
        <div class="se-grid2"><label class="se-unit"><b>W</b><input type="number" step="0.1" min="0" value="${cm(el.w)}" data-geom="w"></label><label class="se-unit"><b>H</b><input type="number" step="0.1" min="0" value="${cm(el.h)}" data-geom="h"></label></div>
        ${el.type === "image" || isShape(el) ? `<label class="se-check"><input type="checkbox" id="seKeepRatio"${el.keepRatio ? " checked" : ""}> Keep proportions</label>` : ""}
      </div>
      ${el.type !== "line" && !S.isFigure(el) ? `<div class="se-field"><span>Rotation</span>
        <div class="se-row se-rot"><input type="number" step="1" value="${Math.round(el.rotate || 0)}" data-prop="rotate" aria-label="Rotation in degrees"><b>°</b>
          <button type="button" class="se-btn is-small" data-act="rot-left" title="Rotate 90° left">${ico("rotate", 14)}<span>−90°</span></button>
          <button type="button" class="se-btn is-small" data-act="rot-right" title="Rotate 90° right"><span>+90°</span></button>
          ${el.rotate ? '<button type="button" class="se-btn is-small" data-act="rot-reset">Straighten</button>' : ""}
        </div></div>` : ""}
      <div class="se-field"><span>Opacity · ${Math.round((el.opacity ?? 1) * 100)}%</span><input type="range" min="5" max="100" value="${Math.round((el.opacity ?? 1) * 100)}" data-prop="opacity" aria-label="Opacity"></div>
      <div class="se-field"><span>Line up with the slide</span>
        <div class="se-row">${[["al-l", "alL", "left"], ["al-c", "alC", "centre"], ["al-r", "alR", "right"], ["al-t", "alT", "top"], ["al-m", "alM", "middle"], ["al-b", "alB", "bottom"]].map(([a, ic, l]) => `<button type="button" class="se-btn is-icon se-boxed" data-act="${a}" title="Align ${l} on slide" aria-label="Align ${l} on slide">${ico(ic)}</button>`).join("")}</div>
      </div>`;
  }

  /* ---------- Changing elements ---------- */
  function update(props, opts = {}) {
    const el = find(selected);
    if (!el) return;
    if (!opts.noCommit) commit();
    // Typed text keeps its styled words in place; a style set on the whole box
    // applies to all of it (its styled words follow)
    if (props.text !== undefined && el.runs) el.runs = S.remapRuns(el.text, props.text, el.runs);
    for (const k of ["bold", "italic", "color"]) if (props[k] !== undefined) S.clearRunProp(el, k);
    Object.assign(el, props);
    if (props.text !== undefined || props.doubts !== undefined) countDoubts();
    repaint(el);
    refreshThumbSoon();
  }

  function repaint(el) {
    const node = nodeOf(el.id);
    if (!node) return;
    if (editing === el.id) {
      applyBox(node, el);
      styleText(node, node.querySelector(".se-txt"), el);
      fitTextHeight(el, node);
      return;
    }
    const fresh = elementNode(el);
    node.replaceWith(fresh);
    markDoubtsSoon();
    if (el.type === "text") fitTextHeight(el, fresh);
  }

  function fitTextHeight(el, node) {
    const txt = node.querySelector(".se-txt");
    if (!txt) return;
    const need = txt.scrollHeight / zoom;
    if (need > el.h + 1) {
      el.h = need;
      node.style.height = `${el.h * zoom}px`;
    }
  }

  function toggleList(kind) {
    const el = find(selected);
    if (!el || el.type !== "text") return;
    if (editing) stopEditing();
    const lines = String(el.text).split("\n");
    const strip = (l) => l.replace(/^(?:•|\d+\.)\s+/, "");
    const has = kind === "bullet" ? lines.every((l) => /^•\s/.test(l) || !l.trim()) : lines.every((l) => /^\d+\.\s/.test(l) || !l.trim());
    let n = 0;
    const text = lines.map((l) => {
      if (!l.trim()) return l;
      if (has) return strip(l);
      n += 1;
      return `${kind === "bullet" ? "•" : `${n}.`} ${strip(l)}`;
    }).join("\n");
    update({ text });
    renderPanels();
  }

  function stepSize(dir) {
    const el = find(selected);
    if (!el || !(el.type === "text" || S.isFigure(el))) return;
    const v = Math.round(el.fontSize);
    const next = dir > 0 ? SIZES.find((x) => x > v) || v + 20 : [...SIZES].reverse().find((x) => x < v) || Math.max(6, v - 2);
    update({ fontSize: next });
    renderPanels();
  }

  function setGeom(key, cmValue) {
    const el = find(selected);
    if (!el) return;
    const px = Number(cmValue) / (CM_WIDE / slide().w);
    if (!Number.isFinite(px)) return;
    const props = { [key]: Math.round(px) };
    if (el.keepRatio && (key === "w" || key === "h") && el.w && el.h) {
      if (key === "w") props.h = Math.round(px * (el.h / el.w));
      else props.w = Math.round(px * (el.w / el.h));
    }
    update(props, { noCommit: true });
  }

  function onField(event, final) {
    const t = event.target;
    if (t.id === "seNotes") { slide().notes = t.value; return; }
    if (t.id === "seKeepRatio") { const el = find(selected); if (el) el.keepRatio = t.checked; return; }
    if (t.dataset.geom) {
      if (!final) { if (!t.dataset.started) { commit(); t.dataset.started = "1"; } setGeom(t.dataset.geom, t.value); }
      else delete t.dataset.started;
      return;
    }
    if (t.dataset.slideprop === "transition" && final) {
      commit();
      const s = slide();
      s.transition = { type: t.value, dur: s.transition?.dur || 0.7 };
      refreshThumbSoon();
      renderProps();
      return;
    }
    if (t.dataset.animprop && final) {
      const el = find(selected);
      if (el?.anim) { commit(); el.anim = { ...el.anim, [t.dataset.animprop]: Number(t.value) }; }
      return;
    }
    if (t.name === "seBg" && final) { commit(); slide().bgMode = t.value; renderStage(); refreshThumbSoon(); renderFmt(); return; }
    if (t.name === "seTrDur" && final) { commit(); const s = slide(); s.transition = { type: s.transition?.type || "none", dur: Number(t.value) }; return; }
    const prop = t.dataset.prop;
    if (!prop) return;
    let value = t.value;
    if (["fontSize", "lineHeight", "radius", "strokeWidth", "rotate"].includes(prop)) value = Number(value) || 0;
    if (prop === "opacity") value = Number(value) / 100;
    if (prop === "rotate") value = ((value % 360) + 360) % 360;
    if (prop === "text" && editing) stopEditing();
    const live = t.type === "range" || t.tagName === "TEXTAREA" || t.type === "number";
    if (!final) {
      if (live) { if (!t.dataset.started) { commit(); t.dataset.started = "1"; } update({ [prop]: value }, { noCommit: true }); }
      else update({ [prop]: value });
      if (prop === "fontFamily") t.style.fontFamily = S.cssFamily(value);
      if (prop === "opacity") { const lab = t.closest(".se-field")?.querySelector("span"); if (lab) lab.textContent = `Opacity · ${t.value}%`; }
      if (prop === "strokeWidth" || prop === "fontFamily") renderPanels();
    } else {
      delete t.dataset.started;
      // Keep the other panel in step.
      if (t.closest("#seFmt")) renderProps(); else renderFmt();
    }
  }

  for (const id of ["#seProps", "#seFmt"]) {
    $(id).addEventListener("input", (event) => onField(event, false));
    $(id).addEventListener("change", (event) => onField(event, true));
  }

  function onPanelClick(event) {
    const t = event.target.closest("button");
    if (!t || t.dataset.act || t.dataset.pop) return; // handled at app level
    const el = find(selected);
    if (t.dataset.tab) { tab = t.dataset.tab; return renderProps(); }
    if (t.dataset.pickEl) { tab = "motion"; return select(t.dataset.pickEl); }
    if (t.dataset.toggle && el) {
      if (["bold", "italic"].includes(t.dataset.toggle) && el.type === "text" && styleSelection(el, t.dataset.toggle)) return;
      const on = ["header", "values", "legend"].includes(t.dataset.toggle) ? el[t.dataset.toggle] !== false : !!el[t.dataset.toggle];
      update({ [t.dataset.toggle]: !on });
      return renderPanels();
    }
    if (t.dataset.align) { update({ align: t.dataset.align }); return renderPanels(); }
    if (t.dataset.valign) { update({ valign: t.dataset.valign }); return renderPanels(); }
    if (t.dataset.transition) {
      commit();
      const s = slide();
      s.transition = { type: t.dataset.transition, dur: s.transition?.dur || 0.7 };
      refreshThumbSoon();
      renderPanels();
      if (t.dataset.transition !== "none") previewTransition();
      return;
    }
    if (t.dataset.anim && el) {
      commit();
      if (t.dataset.anim === "none") delete el.anim;
      else {
        const order = el.anim?.order || Math.max(0, ...slide().elements.map((e) => (e.anim && e.anim.type !== "none" ? e.anim.order || 0 : 0))) + 1;
        el.anim = { type: t.dataset.anim, dur: el.anim?.dur || 0.5, order };
      }
      renumber(slide());
      refreshThumbSoon();
      renderProps();
      if (el.anim) previewAnim(el);
    }
  }
  $("#seProps").addEventListener("click", onPanelClick);
  // Keep the caret in a text box while using the format strip.
  $("#seFmt").addEventListener("mousedown", (event) => { if (event.target.closest("button")) event.preventDefault(); });
  $("#seFmt").addEventListener("click", onPanelClick);

  function renumber(s) {
    animsOf(s).forEach((e, i) => { e.anim.order = i + 1; });
  }

  /* ---------- Words that may be misread ---------- */
  // Each text box keeps the words the reader wasn't sure of (el.doubts). One is settled
  // when it's changed, or marked as right. They show on the stage only, never in a download.
  const wordChar = /[\p{L}\p{N}]/u;
  function doubtsIn(el) {
    const out = [], text = String(el.text || "");
    for (const d of el.doubts || []) {
      let at = -1;
      do {
        at = text.indexOf(d.w, at + 1);
      } while (at >= 0 && (wordChar.test(text[at - 1] || "") || wordChar.test(text[at + d.w.length] || "") || out.some((o) => at < o.end && at + d.w.length > o.start)));
      if (at >= 0) out.push({ d, start: at, end: at + d.w.length });
    }
    return out.sort((a, b) => a.start - b.start);
  }
  const allDoubts = () => deck.slides.flatMap((s) => (s.status === "done" ? s.elements.filter((e) => e.type === "text" && e.doubts).flatMap((el) => doubtsIn(el).map((x) => ({ s, el, ...x }))) : []));
  // One of each: the same word on several slides is asked about once
  const eachWord = () => { const seen = new Set(); return allDoubts().filter((x) => !seen.has(x.d.w) && seen.add(x.d.w)); };
  function countDoubts() {
    const n = eachWord().length, b = $("#seDoubtBtn");
    b.hidden = !n;
    b.textContent = `Check ${n} word${n === 1 ? "" : "s"}`;
    if (!n && !$("#seFixBar").hidden) closeCheck();
  }
  // Marked with the browser's own text highlights, so the text itself isn't touched
  let doubtTimer = 0, fix = null; // fix: the word being checked
  function markDoubtsSoon() {
    cancelAnimationFrame(doubtTimer);
    doubtTimer = requestAnimationFrame(() => {
      if (!window.Highlight || !CSS.highlights) return;
      const marks = [], now = [];
      for (const el of slide()?.elements || []) {
        if (el.type !== "text" || !el.doubts) continue;
        const txt = nodeOf(el.id)?.querySelector(".se-txt");
        if (!txt) continue;
        for (const x of doubtsIn(el)) {
          const range = document.createRange();
          range.setStart(...pointAt(txt, x.start));
          range.setEnd(...pointAt(txt, x.end));
          (fix && fix.d === x.d ? now : marks).push(range);
        }
      }
      CSS.highlights.set("se-doubt", new Highlight(...marks));
      CSS.highlights.set("se-doubt-now", new Highlight(...now));
    });
  }
  function closeCheck() {
    fix = null;
    const bar = $("#seFixBar");
    if (bar.hidden) return;
    bar.hidden = true;
    bar.replaceChildren();
    if (slide()) renderStage();
  }
  // Go to the next word (step 0: the first one from this slide on)
  function nextDoubt(step, from = null) {
    stopEditing();
    const list = eachWord();
    if (!list.length) { closeCheck(); return; }
    let at;
    if (from !== null) at = from < list.length ? from : 0;
    else if (step && fix) at = (list.findIndex((x) => x.d.w === fix.d.w) + step + list.length) % list.length;
    else at = Math.max(0, list.findIndex((x) => deck.slides.indexOf(x.s) >= cur));
    fix = list[at];
    const bar = $("#seFixBar"), opened = bar.hidden;
    bar.hidden = false;
    bar.innerHTML = `
      <span class="se-fix-pic" title="How it looks on the slide"></span>
      <label class="se-fix-word"><span>Read as</span><input type="text" id="seFixWord" autocomplete="off" spellcheck="false"></label>
      <button type="button" class="se-btn is-primary" data-act="fix-go">Looks right</button>
      <button type="button" class="se-btn" data-act="fix-skip"${list.length < 2 ? " disabled" : ""}>Skip</button>
      <span class="se-fix-count">${at + 1} of ${list.length}</span>
      <span class="se-fmt-fill"></span>
      <button type="button" class="se-btn" data-act="fix-all">All are right</button>
      <button type="button" class="se-btn" data-act="fix-close">Close</button>`;
    bar.querySelector(".se-fix-pic").append(wordPicture(fix.s, fix.d.b));
    const input = $("#seFixWord");
    input.value = fix.d.w;
    input.size = Math.max(8, Math.min(28, fix.d.w.length + 2));
    input.addEventListener("input", () => { bar.querySelector('[data-act="fix-go"]').textContent = input.value.trim() === fix.d.w ? "Looks right" : "Change"; });
    const i = deck.slides.indexOf(fix.s);
    if (i !== cur) { cur = i; selected = fix.el.id; renderAll(); $(`.se-thumb[data-slide="${i}"]`)?.scrollIntoView?.({ block: "nearest" }); }
    else { if (opened) renderStage(); select(fix.el.id); }
    markDoubtsSoon();
    if (!matchMedia("(pointer: coarse)").matches) { input.focus({ preventScroll: true }); input.select(); }
  }
  $("#seFixBar").addEventListener("keydown", (event) => {
    event.stopPropagation(); // not the editor's own shortcuts
    if (event.key === "Enter" && event.target.id === "seFixWord") { event.preventDefault(); applyCheck(); }
    if (event.key === "Escape") closeCheck();
  });
  // The word as it stands on the slide picture, with a little around it
  function wordPicture(s, [x0, y0, x1, y1]) {
    const h = Math.max(8, y1 - y0), px = h * 1.6, py = h * 0.4;
    const sx = Math.max(0, x0 - px), sy = Math.max(0, y0 - py), sw = Math.min(s.w, x1 + px) - sx, sh = Math.min(s.h, y1 + py) - sy;
    const c = document.createElement("canvas"), k = 88 / sh;
    c.height = 88;
    c.width = Math.max(1, Math.round(sw * k));
    const ctx = c.getContext("2d");
    ctx.drawImage(s.original, sx, sy, sw, sh, 0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(11,87,208,0.9)";
    ctx.fillRect((x0 - sx) * k, Math.min(c.height - 4, (y1 - sy) * k + 6), (x1 - x0) * k, 4);
    return c;
  }
  function applyCheck() {
    if (!fix) return;
    const w = fix.d.w, typed = $("#seFixWord").value.trim();
    const at = eachWord().findIndex((x) => x.d.w === w);
    const same = allDoubts().filter((x) => x.d.w === w); // the same word elsewhere gets the same answer
    if (!same.length) return nextDoubt(0);
    commit();
    const change = typed && typed !== w;
    for (const x of same.reverse()) { // (last in a box first, so the others stay where they are)
      const text = change ? x.el.text.slice(0, x.start) + typed + x.el.text.slice(x.end) : x.el.text;
      if (change && x.el.runs) x.el.runs = S.remapRuns(x.el.text, text, x.el.runs);
      x.el.text = text;
      x.el.doubts = x.el.doubts.filter((d) => d !== x.d);
      delete x.el._lines;
    }
    renderStage();
    new Set(same.map((x) => x.s)).forEach((x) => renderThumb(deck.slides.indexOf(x)));
    countDoubts();
    if (change) {
      track("Editor word fixed", { places: same.length });
      status(`Changed “${w}” to “${typed}”${same.length > 1 ? ` in ${same.length} places` : ""}. Ctrl+Z undoes it.`, "ok");
    }
    if (!allDoubts().length) { closeCheck(); renderPanels(); if (!change) status("Every word is checked.", "ok"); return; }
    nextDoubt(0, Math.max(0, at));
  }

  /* ---------- Tables and charts ---------- */
  const CHARTS = [["column", "chart", "Columns"], ["bar", "bars", "Bars"], ["line", "trend", "Lines"], ["pie", "pie", "Pie"], ["doughnut", "ring", "Ring"]];
  function addFigure(base, wide, high) {
    const s = slide();
    const box = centerBox(Math.round(s.w * wide), Math.round(Math.min(s.h, s.w * 0.75) * high));
    // In the slide's own typeface, and a colour that reads on what's behind it
    const fonts = s.elements.filter((e) => e.type === "text").map((e) => e.fontFamily);
    const font = fonts.sort((a, b) => fonts.filter((f) => f === b).length - fonts.filter((f) => f === a).length)[0] || "Arial";
    const el = { id: S.id(), ...base, ...box, fontSize: Math.round(s.w * 0.0165), fontFamily: font, color: "#1f1f1f", accent: hexOk(brand.accent) && brand.theme ? brand.accent : "#0b57d0", opacity: 1 };
    el.color = behindLum({ ...s, elements: [] }, el) < 0.5 ? "#ffffff" : "#1f1f1f";
    addElement(el);
    track("Editor figure added", { label: el.kind || el.type });
    editData(find(el.id), true);
  }

  const MAX_ROWS = 40, MAX_COLS = 12;
  // The words and numbers of a table or chart, in a small sheet (cells can be pasted from a spreadsheet)
  function editData(el, fresh = false) {
    const chart = el.type === "chart";
    let rows = el.rows.map((r) => r.map((c) => String(c ?? "")));
    const square = () => { const n = Math.max(2, ...rows.map((r) => r.length)); rows.forEach((r) => { while (r.length < n) r.push(""); }); };
    square();
    const d = document.createElement("dialog");
    d.className = "se-ask se-data";
    d.innerHTML = `<form method="dialog"><h2>${chart ? "Chart data" : "Table data"}</h2>
      <p>${chart ? "The first column holds the labels, the first row the names." : "Type in the cells."} You can paste cells from Excel or Google Sheets.</p>
      ${chart ? '<label for="seDataTitle">Title (optional)</label><input type="text" id="seDataTitle" class="se-data-title" autocomplete="off"><div class="se-data-view"><canvas></canvas></div>' : ""}
      <div class="se-data-scroll"><table class="se-data-grid"></table></div>
      <div class="se-data-more"><button type="button" class="se-btn is-small" data-more="row">${ico("plus", 14)} Row</button><button type="button" class="se-btn is-small" data-more="col">${ico("plus", 14)} Column</button></div>
      <div><button type="button" class="se-btn" data-no>Cancel</button><button type="submit" class="se-btn is-primary">Done</button></div></form>`;
    const grid = d.querySelector("table"), view = d.querySelector(".se-data-view canvas"), title = d.querySelector("#seDataTitle");
    if (title) title.value = el.title || "";
    const preview = () => {
      if (!view) return;
      const w = Math.min(600, view.parentElement.clientWidth || 600), k = Math.min(w / el.w, 200 / el.h);
      view.width = Math.round(el.w * k * 2); view.height = Math.round(el.h * k * 2);
      view.style.width = `${Math.round(el.w * k)}px`;
      const ctx = view.getContext("2d");
      S.drawFigure(ctx, { ...el, color: "#1f1f1f", rows, title: title.value }, 0, 0, k * 2);
    };
    const draw = () => {
      grid.innerHTML = rows.map((r, i) => `<tr>${r.map((c, j) => `<td><input type="text" data-r="${i}" data-c="${j}" aria-label="Row ${i + 1}, column ${j + 1}" value="${esc(c)}"${i === 0 || (chart && j === 0) ? ' class="is-head"' : ""}></td>`).join("")}<td class="se-data-x">${rows.length > 2 ? `<button type="button" data-cut-row="${i}" title="Delete row" aria-label="Delete row">${ico("trash", 14)}</button>` : ""}</td></tr>`).join("")
        + (rows[0].length > 2 ? `<tr>${rows[0].map((_c, j) => `<td class="se-data-x"><button type="button" data-cut-col="${j}" title="Delete column" aria-label="Delete column">${ico("trash", 14)}</button></td>`).join("")}<td></td></tr>` : "");
      d.querySelector('[data-more="row"]').disabled = rows.length >= MAX_ROWS;
      d.querySelector('[data-more="col"]').disabled = rows[0].length >= MAX_COLS;
      preview();
    };
    const cell = (i, j) => grid.querySelector(`input[data-r="${i}"][data-c="${j}"]`);
    grid.addEventListener("input", (event) => { const t = event.target; rows[t.dataset.r][t.dataset.c] = t.value; preview(); });
    title?.addEventListener("input", preview);
    grid.addEventListener("paste", (event) => {
      const text = event.clipboardData?.getData("text/plain") || "";
      const t = event.target;
      if (!t.dataset?.r || !/[\t\n]/.test(text.replace(/\r?\n$/, ""))) return;
      event.preventDefault();
      const r0 = Number(t.dataset.r), c0 = Number(t.dataset.c);
      // (a cell with line breaks comes in quotes)
      const lines = text.replace(/\r/g, "").replace(/\n$/, "").replace(/(^|\t|\n)"((?:[^"]|"")*)"(?=\t|\n|$)/g, (_m, a, b) => a + b.replace(/""/g, '"').replace(/\n/g, " ")).split("\n").map((l) => l.split("\t"));
      lines.slice(0, MAX_ROWS - r0).forEach((l, i) => l.slice(0, MAX_COLS - c0).forEach((v, j) => { (rows[r0 + i] = rows[r0 + i] || [])[c0 + j] = v.trim(); }));
      rows = Array.from(rows, (r) => Array.from(r || [], (v) => v ?? ""));
      square();
      draw();
      cell(r0, c0)?.focus();
    });
    d.addEventListener("click", (event) => {
      const b = event.target.closest("button");
      if (!b) return;
      if (b.dataset.more === "row") { rows.push(rows[0].map(() => "")); draw(); cell(rows.length - 1, 0)?.focus(); }
      if (b.dataset.more === "col") { rows.forEach((r) => r.push("")); draw(); cell(0, rows[0].length - 1)?.focus(); }
      if (b.dataset.cutRow) { rows.splice(Number(b.dataset.cutRow), 1); draw(); }
      if (b.dataset.cutCol) { rows.forEach((r) => r.splice(Number(b.dataset.cutCol), 1)); draw(); }
      if (b.hasAttribute("data-no")) d.close();
    });
    d.addEventListener("keydown", (event) => {
      event.stopPropagation(); // not the editor's own shortcuts
      const t = event.target;
      const step = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (t.dataset?.r && step) { event.preventDefault(); cell(Number(t.dataset.r) + step, t.dataset.c)?.select(); }
      else if (event.key === "Enter" && t === title) event.preventDefault();
    });
    let ok = false;
    d.querySelector("form").addEventListener("submit", () => { ok = true; });
    d.addEventListener("close", () => {
      d.remove();
      const now = find(el.id);
      if (!now) return;
      if (ok) {
        update({ rows, ...(chart ? { title: title.value.trim() } : {}) }, { noCommit: fresh });
        renderPanels();
      } else if (fresh) undo(); // changed their mind
    });
    app.append(d);
    d.showModal();
    draw();
    cell(chart ? 1 : 0, 0)?.select();
  }

  /* ---------- Slides from another deck ---------- */
  const MAX_DECK = 200;
  // The whole slide scaled to fit this deck's shape, with its own edge colour around it
  function fitSlide(s, w, h) {
    if (Math.abs(s.w / s.h - w / h) < 0.012 && s.w === w) return s;
    const k = Math.min(w / s.w, h / s.h), dx = (w - s.w * k) / 2, dy = (h - s.h * k) / 2;
    const onto = (canvas) => {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      const [r, g, b] = canvas.getContext("2d").getImageData(2, 2, 1, 1).data;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(canvas, dx, dy, s.w * k, s.h * k);
      return c;
    };
    const original = onto(s.original);
    const clean = !s.clean ? null : s.clean === s.original ? original : onto(s.clean);
    for (const e of s.elements) {
      Object.assign(e, { x: e.x * k + dx, y: e.y * k + dy, w: e.w * k, h: e.h * k });
      for (const p of ["fontSize", "strokeWidth", "radius"]) if (e[p]) e[p] *= k;
      if (e.doubts) e.doubts = e.doubts.map((x) => ({ ...x, b: x.b.map((v, i) => v * k + (i % 2 ? dy : dx)) }));
      delete e._lines;
    }
    return Object.assign(s, { w, h, original, clean });
  }

  async function addDeckDialog() {
    const room = MAX_DECK - deck.slides.length;
    if (room < 1) return status(`A presentation can hold up to ${MAX_DECK} slides here.`);
    const into = opening;
    const d = document.createElement("dialog");
    d.className = "se-ask se-add";
    d.innerHTML = `<form method="dialog"><h2>Add slides from another deck</h2>
      <div class="se-add-from">
        <p>Pick the slides to add. They go in after the slide you're on.</p>
        <button type="button" class="se-btn is-primary" data-files>${ico("upload")}<span>Choose files</span></button>
        <small>PDF, PowerPoint or images</small>
        <div class="se-add-saved"></div>
      </div>
      <p class="se-ask-wrong" role="alert" hidden></p>
      <div class="se-add-pick" hidden>
        <div class="se-add-bar"><span class="se-add-note"></span><button type="button" class="se-btn is-small" data-all></button></div>
        <div class="se-add-grid"></div>
      </div>
      <div><button type="button" class="se-btn" data-no>Cancel</button><button type="submit" class="se-btn is-primary" disabled>Add slides</button></div></form>
      <input type="file" multiple hidden accept=".pdf,application/pdf,.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation,.zip,application/zip,image/*">`;
    const q = (sel) => d.querySelector(sel);
    const input = q('input[type="file"]'), grid = q(".se-add-grid"), go = q('button[type="submit"]');
    const found = []; // { slide, on }
    let closed = false, run = 0, loading = false;
    const wrong = (text) => { const p = q(".se-ask-wrong"); p.hidden = !text; p.textContent = text || ""; };
    const count = () => {
      const n = found.filter((x) => x.on).length;
      go.disabled = !n || loading;
      go.textContent = n ? `Add ${n} slide${n === 1 ? "" : "s"}` : "Add slides";
      q("[data-all]").textContent = n && n === found.length ? "Clear all" : "Select all";
      q(".se-add-note").textContent = loading ? "Opening…" : n > room ? `Only ${room} more fit: a presentation can hold up to ${MAX_DECK} slides.` : `${n} of ${found.length} selected`;
      if (n > room) go.disabled = true;
    };
    const show = (sl) => {
      found.push({ slide: sl, on: false });
      const b = document.createElement("button");
      b.type = "button";
      b.className = "se-add-item";
      b.dataset.at = String(found.length - 1);
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", `Slide ${found.length}`);
      const n = document.createElement("span");
      n.textContent = String(found.length);
      b.append(S.slideCanvas(sl, 240 / sl.w, { original: !sl.clean }), n);
      grid.append(b);
      count();
    };
    const start = () => { run += 1; found.length = 0; grid.replaceChildren(); wrong(""); loading = true; q(".se-add-from").hidden = true; q(".se-add-pick").hidden = false; count(); return run; };
    const end = (message) => {
      loading = false;
      count();
      wrong(message);
      if (!found.length) { q(".se-add-from").hidden = false; q(".se-add-pick").hidden = true; }
    };
    const fromFiles = async (picked) => {
      const mine = start();
      let message = "";
      try {
        const files = await realFiles(picked);
        if (!files.some((f) => isPdfFile(f) || isDeckFile(f) || isImageFile(f))) message = unsupportedReason(files).text;
        for await (const got of slidesIn(files, { onFail: (_f, error) => { message = openErrorReason(error).text; } })) {
          if (closed || mine !== run) return;
          show(got.slide);
        }
      } catch (error) { message = openErrorReason(error).text; }
      if (!closed && mine === run) end(message || (found.length ? "" : openErrorReason({ kind: "empty" }).text));
    };
    const fromSaved = async (deckId) => {
      const mine = start();
      let message = "";
      try {
        const { data } = await store.get(deckId);
        for (const saved of data.slides) {
          const sl = await savedSlide(saved);
          if (closed || mine !== run) return;
          sl.id = S.id(); // (the same deck can be added twice)
          sl.elements.forEach((e) => { e.id = S.id(); });
          show(sl);
        }
      } catch (_error) { message = "That presentation isn't on this computer any more."; }
      if (!closed && mine === run) end(message);
    };
    input.addEventListener("change", () => { if (input.files.length) void fromFiles([...input.files]); });
    d.addEventListener("dragover", (event) => event.preventDefault());
    d.addEventListener("drop", (event) => { event.preventDefault(); if (event.dataTransfer?.files.length) void fromFiles([...event.dataTransfer.files]); });
    d.addEventListener("keydown", (event) => event.stopPropagation());
    let last = null;
    d.addEventListener("click", (event) => {
      const b = event.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-no")) d.close();
      if (b.hasAttribute("data-files")) input.click();
      if (b.dataset.saved) void fromSaved(b.dataset.saved);
      const set = (i, on) => { found[i].on = on; grid.children[i].setAttribute("aria-pressed", String(on)); };
      if (b.hasAttribute("data-all")) { const on = !found.every((x) => x.on); found.forEach((_x, i) => set(i, on)); count(); }
      if (b.dataset.at) {
        const i = Number(b.dataset.at), on = !found[i].on;
        // Shift: everything from the last one clicked
        if (event.shiftKey && last !== null) for (let j = Math.min(last, i); j <= Math.max(last, i); j += 1) set(j, on);
        else set(i, on);
        last = i;
        count();
      }
    });
    let ok = false;
    d.querySelector("form").addEventListener("submit", () => { ok = true; });
    d.addEventListener("close", () => {
      closed = true;
      d.remove();
      const picked = found.filter((x) => x.on).map((x) => x.slide);
      if (!ok || !picked.length || into !== opening || !deck.slides.length) return;
      const { w, h } = deck.slides[0];
      const slides = picked.map((x) => fitSlide(x, w, h));
      stopEditing();
      commit();
      slides.forEach((x) => canvases.set(x.id, x));
      deck.slides.splice(cur + 1, 0, ...slides);
      cur += 1;
      selected = null;
      renderAll();
      $(`.se-thumb[data-slide="${cur}"]`)?.scrollIntoView?.({ block: "nearest" });
      status(`Added ${slides.length} slide${slides.length === 1 ? "" : "s"}. Ctrl+Z undoes it.`, "ok");
      track("Editor slides added", { slides: slides.length });
      const waiting = slides.filter((x) => x.status === "pending");
      if (waiting.length && $("#seOcr").checked) readSlides(waiting, $("#seObjects").checked);
      else waiting.forEach((x) => { S.skipAnalysis(x); renderThumb(deck.slides.indexOf(x)); });
    });
    app.append(d);
    count();
    d.showModal();
    if (store) {
      const list = (await store.list().catch(() => [])).filter((m) => m.id !== deck.id).slice(0, 8);
      if (list.length) q(".se-add-saved").innerHTML = `<p>Or one of your presentations</p>${list.map((m) => `<button type="button" data-saved="${esc(m.id)}">${m.thumb ? `<img src="${m.thumb}" alt="">` : ""}<span data-no-i18n>${esc(m.title)}</span><small>${m.slideCount} slide${m.slideCount === 1 ? "" : "s"}</small></button>`).join("")}`;
    }
  }

  /* ---------- Actions ---------- */
  function addElement(el) {
    commit();
    const s = slide();
    s.elements.push(el);
    selected = el.id;
    closePop();
    renderStage();
    renderPanels();
    refreshThumbSoon();
  }

  function centerBox(w, h) {
    const s = slide();
    return { x: Math.round((s.w - w) / 2), y: Math.round((s.h - h) / 2), w, h };
  }

  function moveLayer(dir) {
    const s = slide();
    const i = s.elements.findIndex((e) => e.id === selected);
    if (i < 0) return;
    commit();
    const [el] = s.elements.splice(i, 1);
    if (dir === "front") s.elements.push(el);
    else if (dir === "back") s.elements.unshift(el);
    else s.elements.splice(Math.max(0, Math.min(s.elements.length, i + (dir === "forward" ? 1 : -1))), 0, el);
    renderStage();
    refreshThumbSoon();
    closePop();
  }

  function alignOnSlide(how) {
    const el = find(selected);
    if (!el) return;
    const s = slide();
    const m = Math.round(s.w * 0.04); // safe margin
    const props = { l: { x: m }, c: { x: Math.round((s.w - el.w) / 2) }, r: { x: s.w - el.w - m }, t: { y: m }, m: { y: Math.round((s.h - el.h) / 2) }, b: { y: s.h - el.h - m } }[how];
    update(props);
    renderProps();
  }

  function rotateBy(deg) {
    const el = find(selected);
    if (!el) return;
    update({ rotate: deg === null ? 0 : ((((el.rotate || 0) + deg) % 360) + 360) % 360 });
    renderProps();
  }

  function shiftAnim(dir) {
    const s = slide();
    const list = animsOf(s);
    const i = list.findIndex((e) => e.id === selected);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    commit();
    [list[i].anim.order, list[j].anim.order] = [list[j].anim.order, list[i].anim.order];
    renumber(s);
    renderProps();
  }

  const shapeBase = { opacity: 1, stroke: "#1f1f1f", strokeWidth: 0 };
  const actions = {
    new: () => { clearTimeout(saveTimer); void saveNow().then(renderRecent); $("#seEditor").hidden = true; $("#seStart").hidden = false; app.classList.remove("is-full"); },
    undo, redo,
    "add-text": () => addElement({ id: S.id(), type: "text", ...centerBox(700, 90), text: "Double-click to edit", fontSize: 56, lineHeight: 1.2, color: "#1f1f1f", bold: false, italic: false, align: "left", valign: "top", fontFamily: "Arial", opacity: 1 }),
    "add-rect": () => addElement({ id: S.id(), type: "rect", ...centerBox(420, 260), fill: "#0b57d0", radius: 0, ...shapeBase }),
    "add-rounded": () => addElement({ id: S.id(), type: "rect", ...centerBox(420, 260), fill: "#d2e3fc", radius: 36, ...shapeBase }),
    "add-ellipse": () => addElement({ id: S.id(), type: "ellipse", ...centerBox(300, 300), fill: "#f9ab00", ...shapeBase }),
    "add-triangle": () => addElement({ id: S.id(), type: "triangle", ...centerBox(320, 280), fill: "#188038", ...shapeBase }),
    "add-line": () => addElement({ id: S.id(), type: "line", ...centerBox(520, 0), stroke: "#1f1f1f", strokeWidth: 4, opacity: 1 }),
    "add-arrow": () => addElement({ id: S.id(), type: "line", ...centerBox(520, 0), stroke: "#0b57d0", strokeWidth: 5, arrow: true, opacity: 1 }),
    "add-table": () => addFigure({ type: "table", rows: [["Topic", "2025", "2026"], ["First", "", ""], ["Second", "", ""], ["Third", "", ""]], header: true, stripe: false }, 0.62, 0.36),
    "add-chart": (btn) => {
      const kind = btn.dataset.kind || "column";
      const round = kind === "pie" || kind === "doughnut";
      addFigure({ type: "chart", kind, title: "", rows: round ? [["", "Share"], ["First", "45"], ["Second", "30"], ["Third", "25"]] : [["", "2025", "2026"], ["First", "12", "18"], ["Second", "20", "26"], ["Third", "15", "31"]], values: true, legend: true }, round ? 0.4 : 0.55, 0.55);
    },
    "edit-data": () => { const el = find(selected); if (el && S.isFigure(el)) editData(el); },
    "add-deck": () => addDeckDialog(),
    "check-words": () => ($("#seFixBar").hidden ? nextDoubt(0) : closeCheck()),
    "fix-go": () => applyCheck(),
    "fix-skip": () => nextDoubt(1),
    "fix-all": () => {
      commit();
      deck.slides.forEach((x) => x.elements.forEach((e) => { delete e.doubts; }));
      closeCheck();
      countDoubts();
      markDoubtsSoon();
      status("All words marked as right. Ctrl+Z undoes it.", "ok");
    },
    "fix-close": () => closeCheck(),
    "add-image": () => { replacing = false; $("#seImageInput").click(); },
    "replace-image": () => { replacing = true; $("#seImageInput").click(); },
    "split-image": async () => {
      const el = find(selected);
      if (!el || el.type !== "image") return;
      let parts = null;
      try { parts = await S.splitPicture(el); } catch (_error) { parts = null; }
      if (!parts) { status("This picture is one piece, so there's nothing to split."); return; }
      commit();
      const list = slide().elements;
      list.splice(list.indexOf(el), 1, ...parts);
      selected = parts[0].id;
      renderStage();
      renderPanels();
      refreshThumbSoon();
      status(`Split into ${parts.length} pictures.`);
    },
    "merge-image": () => {
      const el = find(selected);
      if (!el || el.type !== "image") return;
      mergeFrom = el.id;
      status("Now click the picture to merge it with (Esc cancels).");
    },
    "fit-image": () => {
      const el = find(selected);
      if (!el || el.type !== "image") return;
      const img = new Image();
      img.onload = () => { update({ h: Math.round(el.w * (img.naturalHeight / img.naturalWidth)) }); renderProps(); };
      img.src = el.src;
    },
    "shape-text": () => {
      const el = find(selected);
      if (!el) return;
      const light = /^#(?:[89a-f][0-9a-f]){3}$/i.test(el.fill || "") || el.fill === "none";
      addElement({ id: S.id(), type: "text", x: el.x + 16, y: el.y, w: Math.max(40, el.w - 32), h: el.h, text: "Text", fontSize: Math.max(18, Math.min(64, Math.round(el.h / 4))), lineHeight: 1.2, color: light ? "#1f1f1f" : "#ffffff", bold: true, italic: false, align: "center", valign: "middle", fontFamily: "Arial", opacity: 1, rotate: el.rotate || 0 });
      startEditing(selected);
    },
    original: (btn) => { showOriginal = !showOriginal; btn.classList.toggle("is-on", showOriginal); selected = null; renderStage(); renderPanels(); },
    present: () => present(cur),
    "bk-theme": (b) => {
      const t = THEMES.find((x) => x.id === b.dataset.theme);
      if (!t) return;
      readBrandForm();
      Object.assign(brand, { theme: t.id, head: t.head, body: t.body, ink: t.ink, text: t.text, accent: t.accent, card: t.card, bg: t.bg, bgOn: !!t.bgOn || brand.bgOn && t.bgOn !== false });
      reopenRestyle(false);
      void applyBrand();
    },
    "bk-apply": () => { readBrandForm(); brand.theme = brand.theme || "custom"; void applyBrand(); },
    "bk-logo": () => { readBrandForm(); logoInput.click(); },
    "bk-logo-clear": () => { brand.logo = null; reopenRestyle(); },
    "bk-save": async () => {
      readBrandForm();
      if (!(await proOk())) return;
      const { scope: _s, ...kit } = brand;
      try { localStorage.setItem(KIT_KEY, JSON.stringify(kit)); } catch (_e) { return status("Couldn't save the kit (the logo may be too large).", "error"); }
      reopenRestyle();
      status("Saved as your brand kit. Use “Apply my kit” on any deck.", "ok");
      track("Brand kit saved", { logo: brand.logo ? "yes" : "no" });
    },
    "bk-use": async () => {
      const kit = loadKit();
      if (!kit || !(await proOk())) return;
      Object.assign(brand, kit, { scope: "all" });
      closePop();
      void applyBrand({ kit: true });
    },
    "bk-replace": () => replaceEverywhere($("#seBkFind")?.value || "", $("#seBkRepl")?.value || "", !!$("#seBkCase")?.checked),
    "translate-go": () => {
      const to = $("#seTrTo")?.value;
      const scope = app.querySelector('#sePop input[name="seTrScope"]:checked')?.value || "all";
      const notes = Boolean($("#seTrNotes")?.checked);
      closePop();
      if (!to) return;
      try { localStorage.setItem("ntEditorTranslateTo", to); } catch (_e) { /* remembered only when storage works */ }
      void translateDeck(to, scope, notes);
    },
    full: () => { app.classList.toggle("is-full"); setTimeout(renderStage, 30); },
    menu: () => { $("#seMenu").hidden = !$("#seMenu").hidden; },
    pptx: () => runExport("pptx"),
    gslides: () => runExport("gslides"),
    pdf: () => runExport("pdf"),
    png: () => runExport("png"),
    "png-one": () => runExport("png-one"),
    pictures: () => runExport("pictures"),
    "add-slide": () => {
      commit();
      const first = deck.slides[0];
      const s = S.blankSlide(first?.w, first?.h, "#ffffff");
      deck.slides.splice(cur + 1, 0, s);
      cur += 1;
      selected = null;
      renderAll();
    },
    "dup-slide": () => {
      commit();
      const src = slide();
      const copy = Object.assign(S.newSlide(src.original), { clean: src.clean, bgMode: src.bgMode, bgColor: src.bgColor, notes: src.notes, transition: src.transition ? { ...src.transition } : undefined, status: src.status, elements: JSON.parse(JSON.stringify(src.elements)).map((e) => ({ ...e, id: S.id() })) });
      deck.slides.splice(cur + 1, 0, copy);
      cur += 1;
      renderAll();
    },
    "del-slide": () => {
      if (deck.slides.length < 2) return;
      commit();
      deck.slides.splice(cur, 1);
      cur = Math.min(cur, deck.slides.length - 1);
      selected = null;
      renderAll();
    },
    "bg-image": () => { commit(); slide().bgMode = "image"; renderStage(); refreshThumbSoon(); renderPanels(); },
    reread: () => {
      const s = slide();
      commit();
      s.status = "working";
      renderAll();
      queue = queue.then(async () => {
        showProgress("Reading text on this slide…");
        try { await S.analyze(s, (p) => showProgress(`Reading text… ${Math.round(p * 100)}%`), readOpts($("#seObjects").checked)); } catch (_e) { S.skipAnalysis(s); s.status = "error"; }
        showProgress("");
        if (deck.slides.includes(s)) { renderThumb(deck.slides.indexOf(s)); refreshRead(s); if (slide() === s) renderPanels(); }
        scheduleSave(400);
      });
    },
    "clear-text": () => { commit(); const s = slide(); s.elements = s.elements.filter((e) => e.type !== "text"); renderStage(); renderPanels(); refreshThumbSoon(); },
    front: () => moveLayer("front"),
    forward: () => moveLayer("forward"),
    backward: () => moveLayer("backward"),
    back: () => moveLayer("back"),
    "al-l": () => alignOnSlide("l"), "al-c": () => alignOnSlide("c"), "al-r": () => alignOnSlide("r"),
    "al-t": () => alignOnSlide("t"), "al-m": () => alignOnSlide("m"), "al-b": () => alignOnSlide("b"),
    "rot-left": () => rotateBy(-90), "rot-right": () => rotateBy(90), "rot-reset": () => rotateBy(null),
    lock: () => { const el = find(selected); if (!el) return; update({ locked: !el.locked }); renderPanels(); },
    dup: () => { const el = find(selected); if (el) addElement({ ...JSON.parse(JSON.stringify(el)), id: S.id(), x: el.x + 30, y: el.y + 30, locked: false, anim: undefined }); },
    del: () => removeSelected(),
    "size-up": () => stepSize(1),
    "size-down": () => stepSize(-1),
    "list-bullet": () => toggleList("bullet"),
    "list-number": () => toggleList("number"),
    "anim-earlier": () => shiftAnim(-1),
    "anim-later": () => shiftAnim(1),
    "preview-anim": () => { const el = find(selected); if (el?.anim) previewAnim(el); },
    "preview-tr": () => previewTransition(),
    "tr-all": () => {
      const tr = slide().transition;
      commit();
      deck.slides.forEach((s) => { s.transition = tr ? { ...tr } : { type: "none", dur: 0.7 }; });
      renderThumbs();
      status(tr && tr.type !== "none" ? `“${TRANSITIONS.find((x) => x[0] === tr.type)[1]}” is now used on all ${deck.slides.length} slides.` : "Transitions removed from all slides.", "ok");
    }
  };

  app.addEventListener("click", (event) => {
    const popBtn = event.target.closest("[data-pop]");
    if (popBtn) return openPop(popBtn);
    const btn = event.target.closest("[data-act]");
    if (btn && actions[btn.dataset.act]) {
      if (btn.disabled) return;
      if (/^(add-|check-)/.test(btn.dataset.act) && !deck?.slides?.[cur]) return; // the deck is still opening
      if (btn.dataset.act !== "menu") $("#seMenu").hidden = true;
      if (!btn.closest("#sePop") || btn.closest(".se-shape-grid") || /^(front|back|forward|backward)$/.test(btn.dataset.act)) closePop();
      return actions[btn.dataset.act](btn);
    }
    const thumb = event.target.closest(".se-thumb");
    if (thumb) {
      stopEditing();
      cur = Number(thumb.dataset.slide);
      selected = null;
      renderAll();
    }
    if (!event.target.closest(".se-split")) $("#seMenu").hidden = true;
    if (!event.target.closest("#sePop")) closePop();
  });

  let replacing = false;
  $("#seImageInput").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const src = await new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(file); });
    const img = await createImageBitmap(file);
    const el = find(selected);
    if (replacing && el?.type === "image") {
      update({ src, h: Math.round(el.w * (img.height / img.width)), detected: false });
      renderPanels();
      return;
    }
    const s = slide();
    const w = Math.min(s.w * 0.5, img.width);
    addElement({ id: S.id(), type: "image", ...centerBox(Math.round(w), Math.round((w * img.height) / img.width)), src, opacity: 1, keepRatio: true });
  });

  function removeSelected() {
    if (!selected) return;
    commit();
    const s = slide();
    s.elements = s.elements.filter((e) => e.id !== selected);
    selected = null;
    renumber(s);
    renderStage();
    renderPanels();
    refreshThumbSoon();
  }

  /* ---------- Direct manipulation ---------- */
  let drag = null;

  // Snap lines: slide edges and centre, and other elements' edges and centres.
  function snapTargets(el) {
    const s = slide();
    const xs = [0, s.w / 2, s.w];
    const ys = [0, s.h / 2, s.h];
    for (const o of s.elements) {
      if (o.id === el.id || o.rotate) continue;
      xs.push(o.x, o.x + o.w / 2, o.x + o.w);
      ys.push(o.y, o.y + o.h / 2, o.y + o.h);
    }
    return { xs, ys };
  }
  function snapAxis(pos, size, targets, tol) {
    let best = null;
    for (const t of targets) {
      for (const [off, kind] of [[0, 0], [size / 2, 1], [size, 2]]) {
        const d = t - (pos + off);
        if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, line: t, kind };
      }
    }
    return best;
  }
  function showGuides(lines) {
    const stage = $("#seStage");
    stage.querySelectorAll(".se-guide").forEach((g) => g.remove());
    for (const [axis, v] of lines) {
      const g = document.createElement("div");
      g.className = `se-guide is-${axis}`;
      g.style[axis === "x" ? "left" : "top"] = `${v * zoom}px`;
      stage.append(g);
    }
  }

  // Clicking the grey area around the slide clears the selection.
  $("#seWrap").addEventListener("pointerdown", (event) => {
    if (event.target !== event.currentTarget) return;
    stopEditing();
    if (selected) select(null);
  });
  let mergeFrom = null; // picture waiting for a second one to merge with
  async function finishMerge(otherId) {
    const a = find(mergeFrom), b = find(otherId);
    mergeFrom = null;
    if (!a || !b || a === b) return;
    if (b.type !== "image") { status("Merging works on pictures only."); return; }
    const list = slide().elements;
    const ordered = [a, b].sort((p, q) => list.indexOf(p) - list.indexOf(q));
    let merged;
    try { merged = await S.mergePictures(ordered); } catch (error) { status(error.message || "These pictures couldn't be merged."); return; }
    commit();
    const at = list.indexOf(ordered[1]);
    list.splice(at, 1, merged);
    list.splice(list.indexOf(ordered[0]), 1);
    selected = merged.id;
    renderStage();
    renderPanels();
    refreshThumbSoon();
    status("Merged into one picture.");
  }
  // A card found on the slide carries what sits on it (its text, its icon) when it's moved
  function ridersOf(el) {
    if (!el.detected || !isShape(el) || el.rotate) return [];
    const list = slide()?.elements || [];
    const at = list.indexOf(el), pad = 4;
    return list.filter((o, i) => i > at && !o.locked && !o.rotate && o.x >= el.x - pad && o.y >= el.y - pad && o.x + o.w <= el.x + el.w + pad && o.y + o.h <= el.y + el.h + pad)
      .map((o) => ({ id: o.id, x: o.x, y: o.y }));
  }
  $("#seStage").addEventListener("pointerdown", (event) => {
    const node = event.target.closest(".se-el");
    if (mergeFrom) {
      event.preventDefault();
      if (node && node.dataset.id !== mergeFrom) { finishMerge(node.dataset.id); return; }
      if (!node) { mergeFrom = null; status(""); }
      return;
    }
    if (!node) {
      stopEditing();
      if (selected) select(null);
      return;
    }
    const idv = node.dataset.id;
    if (editing === idv) return; // let the caret move
    const el = find(idv);
    if (!el) return;
    event.preventDefault();
    if (selected !== idv) select(idv);
    if (el.locked) return;
    const handle = event.target.closest("[data-handle]")?.dataset.handle || null;
    const r = node.getBoundingClientRect();
    drag = { id: idv, handle, sx: event.clientX, sy: event.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2, start: { x: el.x, y: el.y, w: el.w, h: el.h, rotate: el.rotate || 0 }, moved: false, before: snapshot(), snap: snapTargets(el), riders: handle ? [] : ridersOf(el) };
    $("#seStage").setPointerCapture(event.pointerId);
  });
  $("#seStage").addEventListener("pointermove", (event) => {
    if (!drag) return;
    const el = find(drag.id);
    if (!el) return;
    let dx = (event.clientX - drag.sx) / zoom;
    let dy = (event.clientY - drag.sy) / zoom;
    if (!drag.moved && Math.hypot(dx, dy) < 2) return;
    drag.moved = true;
    const st = drag.start;
    const guides = [];
    if (drag.handle === "rot") {
      let deg = (Math.atan2(event.clientY - drag.cy, event.clientX - drag.cx) * 180) / Math.PI + 90;
      if (event.shiftKey) deg = Math.round(deg / 15) * 15;
      else if ([0, 90, 180, 270, 360, -90].some((a) => Math.abs(deg - a) < 3)) deg = Math.round(deg / 90) * 90;
      el.rotate = ((Math.round(deg) % 360) + 360) % 360;
      status(`Rotation ${el.rotate}°`);
    } else if (!drag.handle) {
      let x = st.x + dx, y = st.y + dy;
      if (!event.altKey && !st.rotate) {
        const tol = 6 / zoom;
        const sx = snapAxis(x, st.w, drag.snap.xs, tol);
        const sy = snapAxis(y, st.h, drag.snap.ys, tol);
        if (sx) { x += sx.d; guides.push(["x", sx.line]); }
        if (sy) { y += sy.d; guides.push(["y", sy.line]); }
      }
      if (event.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) y = st.y; else x = st.x; }
      el.x = Math.round(x);
      el.y = Math.round(y);
      for (const r of drag.riders) {
        const o = find(r.id);
        if (!o) continue;
        o.x = r.x + el.x - st.x;
        o.y = r.y + el.y - st.y;
        const n = nodeOf(o.id);
        if (n) applyBox(n, o);
      }
    } else {
      // Work in the element's own (rotated) frame.
      const a = (-(st.rotate || 0) * Math.PI) / 180;
      [dx, dy] = [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
      const h = drag.handle;
      const minW = el.type === "line" ? 0 : 20, minH = el.type === "line" ? 0 : 16;
      let { x, y, w, h: hh } = st;
      if (h.includes("e")) w = Math.max(minW, st.w + dx);
      if (h.includes("s")) hh = Math.max(minH, st.h + dy);
      if (h.includes("w")) { w = Math.max(minW, st.w - dx); x = st.x + st.w - w; }
      if (h.includes("n")) { hh = Math.max(minH, st.h - dy); y = st.y + st.h - hh; }
      const keep = (event.shiftKey || el.keepRatio) && el.type !== "text" && el.type !== "line" && h.length === 2;
      if (keep && st.h) { const ratio = st.w / st.h; if (w / hh > ratio) w = hh * ratio; else hh = w / ratio; if (h.includes("w")) x = st.x + st.w - w; if (h.includes("n")) y = st.y + st.h - hh; }
      Object.assign(el, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) });
    }
    showGuides(guides);
    const node = nodeOf(el.id);
    if (node) {
      if (drag.handle && drag.handle !== "rot" && el.type !== "text" && el.type !== "image") {
        paint(node, el); // shapes/lines redraw at the new size
        addHandles(node, el);
      } else applyBox(node, el);
    }
  });
  $("#seStage").addEventListener("pointerup", () => {
    if (!drag) return;
    showGuides([]);
    if (drag.moved) {
      history.push(drag.before);
      future = [];
      const el = find(drag.id);
      const node = el && nodeOf(el.id);
      if (el?.type === "text" && node) fitTextHeight(el, node);
      refreshThumbSoon();
      renderProps();
      if (drag.handle === "rot") status("");
    }
    drag = null;
  });

  // Pointer capture retargets clicks to the stage, so hit-test by position.
  const hitAt = (x, y) => document.elementsFromPoint(x, y).find((n) => n.classList?.contains("se-el")) || null;

  $("#seStage").addEventListener("dblclick", (event) => {
    const hit = hitAt(event.clientX, event.clientY);
    const node = hit && hit.classList.contains("se-text") ? hit : null;
    if (!node) {
      if (hit && S.isFigure(find(hit.dataset.id) || {})) { selected = hit.dataset.id; actions["edit-data"](); return; }
      if (hit && isShape(find(hit.dataset.id))) { selected = hit.dataset.id; actions["shape-text"](); return; }
      if (!hit && slide()?.status === "done" && !showOriginal) {
        // Double-click empty space: new text box there.
        const rect = $("#seStage").getBoundingClientRect();
        actions["add-text"]();
        update({ x: Math.round((event.clientX - rect.left) / zoom - 20), y: Math.round((event.clientY - rect.top) / zoom - 40), text: "" }, { noCommit: true });
        startEditing(selected);
      }
      return;
    }
    if (find(node.dataset.id)?.locked) return;
    startEditing(node.dataset.id);
  });

  function startEditing(idv, caret) {
    const node = nodeOf(idv);
    const el = find(idv);
    const txt = node?.querySelector(".se-txt");
    if (!node || !el || !txt) return;
    editing = idv;
    if (caret === undefined) commit(); // (else: back to typing after the slide was drawn again)
    node.querySelectorAll(".se-handle, .se-locktag").forEach((h) => h.remove());
    txt.contentEditable = "plaintext-only";
    if (txt.contentEditable !== "plaintext-only") txt.contentEditable = "true";
    node.classList.add("is-editing");
    txt.focus();
    const range = document.createRange();
    range.selectNodeContents(txt);
    if (caret !== undefined) { const [n, o] = pointAt(txt, caret); range.setStart(n, o); range.collapse(true); }
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    txt.oninput = () => {
      const typed = txt.innerText.replace(/\n$/, "");
      if (el.runs) el.runs = S.remapRuns(el.text, typed, el.runs);
      el.text = typed;
      fitTextHeight(el, node);
      const ta = $('#seProps textarea[data-prop="text"]');
      if (ta) ta.value = el.text;
      refreshThumbSoon();
      countDoubts();
      markDoubtsSoon();
    };
  }

  // Clicking anywhere outside the box being typed in ends editing, except
  // the format strip, which formats the box being typed in.
  document.addEventListener("pointerdown", (event) => {
    if (!editing) return;
    if (event.target.closest(`.se-el[data-id="${CSS.escape(editing)}"]`)) return;
    if (event.target.closest("#seFmt, #sePop")) return;
    stopEditing();
  }, true);

  function stopEditing() {
    if (!editing) return;
    const node = nodeOf(editing);
    const el = find(editing);
    editing = null;
    if (node && el) {
      const txt = node.querySelector(".se-txt");
      node.classList.remove("is-editing");
      if (txt) {
        txt.contentEditable = "false";
        const typed = txt.innerText.replace(/\n$/, "");
        if (el.runs) el.runs = S.remapRuns(el.text, typed, el.runs);
        el.text = typed;
      }
      if (!el.text.trim()) {
        slide().elements = slide().elements.filter((e) => e !== el);
        selected = null;
      }
    }
    renderStage();
    renderPanels();
    refreshThumbSoon();
  }

  document.addEventListener("keydown", (event) => {
    if ($("#seEditor").hidden) return;
    if (!$("#sePresent").hidden) return;
    const typing = editing || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    const el = selected && find(selected);
    if (mod && key === "z" && !typing) { event.preventDefault(); event.shiftKey ? redo() : undo(); return; }
    if (mod && key === "y" && !typing) { event.preventDefault(); redo(); return; }
    if (event.key === "Escape" && mergeFrom) { mergeFrom = null; status(""); return; }
    if (event.key === "Escape") { if (!$("#sePop").hidden) closePop(); else if (editing) stopEditing(); else if (selected) select(null); else app.classList.remove("is-full"); return; }
    if (event.key === "F5") { event.preventDefault(); present(event.shiftKey ? cur : 0); return; }
    // Text styling works while typing too (whole box).
    if (mod && el?.type === "text" && ["b", "i", "u"].includes(key)) {
      event.preventDefault();
      const prop = { b: "bold", i: "italic", u: "underline" }[key];
      if (prop !== "underline" && styleSelection(el, prop)) return;
      update({ [prop]: !el[prop] });
      renderPanels();
      return;
    }
    if (mod && event.shiftKey && el?.type === "text" && (event.key === ">" || event.key === "." || event.key === "<" || event.key === ",")) { event.preventDefault(); stepSize(event.key === ">" || event.key === "." ? 1 : -1); return; }
    if (typing) return;
    if (mod && key === "l" && el) { event.preventDefault(); actions.lock(); return; }
    if (mod && (event.key === "]" || event.key === "[" || event.code === "BracketRight" || event.code === "BracketLeft") && el) {
      event.preventDefault();
      const up = event.key === "]" || event.code === "BracketRight";
      moveLayer(event.shiftKey ? (up ? "front" : "back") : (up ? "forward" : "backward"));
      return;
    }
    if (mod && key === "c" && el) { clipboard = JSON.parse(JSON.stringify(el)); status("Copied. Paste with Ctrl+V, on any slide."); return; }
    if (mod && key === "x" && el) { clipboard = JSON.parse(JSON.stringify(el)); removeSelected(); return; }
    if (mod && key === "v" && clipboard) {
      event.preventDefault();
      const same = slide().elements.some((e) => e.x === clipboard.x && e.y === clipboard.y);
      addElement({ ...JSON.parse(JSON.stringify(clipboard)), id: S.id(), x: clipboard.x + (same ? 30 : 0), y: clipboard.y + (same ? 30 : 0), anim: undefined });
      return;
    }
    if (mod && key === "d" && selected) { event.preventDefault(); actions.dup(); return; }
    if ((event.key === "Delete" || event.key === "Backspace") && selected) { event.preventDefault(); removeSelected(); return; }
    if (event.key === "Enter" && el?.type === "text" && !el.locked) { event.preventDefault(); startEditing(selected); return; }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[event.key]) {
      event.preventDefault();
      if (el) {
        if (el.locked) return;
        const step = event.shiftKey ? 10 : 1;
        update({ x: el.x + arrows[event.key][0] * step, y: el.y + arrows[event.key][1] * step }, { noCommit: true });
      } else if (event.key === "ArrowDown" || event.key === "ArrowRight") { cur = Math.min(deck.slides.length - 1, cur + 1); renderAll(); }
      else { cur = Math.max(0, cur - 1); renderAll(); }
    }
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(renderStage, 120); });

  /* ---------- Motion: transitions and entrance animations ---------- */
  const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
  function tween(ms, fn) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / ms);
        fn(p);
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  // Paint the frame between slide pictures A and B at progress p.
  function paintTransition(ctx, A, B, type, p) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const e = easeInOut(p);
    ctx.save();
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const draw = (img, x = 0, y = 0, sw = w, sh = h) => img && ctx.drawImage(img, x, y, sw, sh);
    if (type === "push") { draw(A, 0, -e * h); draw(B, 0, h - e * h); }
    else if (type === "cover") { draw(A); draw(B, w - e * w, 0); }
    else if (type === "uncover") { draw(B); draw(A, -e * w, 0); }
    else if (type === "wipe") { draw(A); ctx.beginPath(); ctx.rect(0, 0, e * w, h); ctx.clip(); draw(B); }
    else if (type === "split") { draw(A); ctx.beginPath(); ctx.rect(0, h / 2 - (e * h) / 2, w, e * h); ctx.clip(); draw(B); }
    else if (type === "circle") { draw(A); ctx.beginPath(); ctx.arc(w / 2, h / 2, (e * Math.hypot(w, h)) / 2, 0, Math.PI * 2); ctx.clip(); draw(B); }
    else if (type === "zoom") { draw(A); ctx.globalAlpha = e; const k = 0.4 + 0.6 * e; draw(B, (w * (1 - k)) / 2, (h * (1 - k)) / 2, w * k, h * k); }
    else if (type === "bars") {
      draw(A);
      const n = 28;
      const shown = Math.floor(p * n);
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) if (((i * 17) % n) < shown) ctx.rect((i * w) / n, 0, w / n + 1, h);
      ctx.clip();
      draw(B);
    } else if (type === "dissolve") {
      draw(A);
      const cell = Math.max(8, Math.round(w / 48));
      ctx.beginPath();
      for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
        const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        if (r < p) ctx.rect(x, y, cell, cell);
      }
      ctx.clip();
      draw(B);
    } else if (type === "cut") { draw(p < 0.5 ? A : B); }
    else { draw(A); ctx.globalAlpha = e; draw(B); }
    ctx.restore();
  }

  // Preview overlays on the stage.
  function overlay() {
    const s = slide();
    const c = document.createElement("canvas");
    c.className = "se-preview";
    c.width = Math.round(s.w * zoom * devicePixelRatio);
    c.height = Math.round(s.h * zoom * devicePixelRatio);
    $("#seStage").append(c);
    return c;
  }
  let previewing = false;
  async function previewTransition() {
    const s = slide();
    const tr = s.transition;
    if (!tr || tr.type === "none" || previewing) return;
    previewing = true;
    const c = overlay();
    const sc = zoom * devicePixelRatio;
    const prev = deck.slides[cur - 1];
    const A = prev ? S.slideCanvas(prev, sc) : null;
    const B = S.slideCanvas(s, sc);
    await tween((tr.dur || 0.7) * 1000, (p) => paintTransition(c.getContext("2d"), A, B, tr.type, p));
    c.remove();
    previewing = false;
  }
  async function previewAnim(el) {
    if (previewing || !el.anim) return;
    previewing = true;
    const s = slide();
    const c = overlay();
    const sc = zoom * devicePixelRatio;
    const ctx = c.getContext("2d");
    await tween((el.anim.dur || 0.5) * 1000, (p) => {
      ctx.clearRect(0, 0, c.width, c.height);
      S.drawSlide(ctx, s, sc, { anim: { id: el.id, type: el.anim.type, p } });
    });
    await new Promise((r) => setTimeout(r, 150));
    c.remove();
    previewing = false;
  }

  /* ---------- Present ---------- */
  const pres = { i: 0, step: 0, busy: false };
  const presScale = (s) => Math.min(window.innerWidth / s.w, window.innerHeight / s.h) * devicePixelRatio;
  function frameOf(s, step, anim) {
    const sc = presScale(s);
    const c = document.createElement("canvas");
    c.width = Math.round(s.w * sc);
    c.height = Math.round(s.h * sc);
    const hidden = new Set(animsOf(s).slice(step).map((e) => e.id));
    if (anim) hidden.delete(anim.id);
    S.drawSlide(c.getContext("2d"), s, sc, { hidden, anim });
    return c;
  }
  function presCanvas(s) {
    const c = $("#sePresent canvas");
    const sc = presScale(s);
    const w = Math.round(s.w * sc), h = Math.round(s.h * sc);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    c.style.width = `${w / devicePixelRatio}px`;
    return c;
  }
  function showFrame() {
    const s = deck.slides[pres.i];
    if (!s) return;
    const c = presCanvas(s);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(frameOf(s, pres.step), 0, 0);
  }
  function present(i) {
    stopEditing();
    closePop();
    Object.assign(pres, { i, step: 0, busy: false });
    const box = $("#sePresent");
    box.hidden = false;
    box.requestFullscreen?.().catch(() => {});
    showFrame();
  }
  async function presNext() {
    if (pres.busy) return;
    const s = deck.slides[pres.i];
    const list = animsOf(s);
    if (pres.step < list.length) {
      const el = list[pres.step];
      pres.busy = true;
      const c = presCanvas(s);
      const ctx = c.getContext("2d");
      await tween((el.anim.dur || 0.5) * 1000, (p) => { ctx.drawImage(frameOf(s, pres.step, { id: el.id, type: el.anim.type, p }), 0, 0); });
      pres.step += 1;
      pres.busy = false;
      return showFrame();
    }
    if (pres.i >= deck.slides.length - 1) return endPresent();
    const A = presCanvas(s);
    const from = document.createElement("canvas");
    from.width = A.width;
    from.height = A.height;
    from.getContext("2d").drawImage(A, 0, 0);
    pres.i += 1;
    pres.step = 0;
    const next = deck.slides[pres.i];
    const tr = next.transition;
    if (tr && tr.type && tr.type !== "none") {
      pres.busy = true;
      const to = frameOf(next, 0);
      const c = presCanvas(next);
      await tween((tr.dur || 0.7) * 1000, (p) => paintTransition(c.getContext("2d"), from, to, tr.type, p));
      pres.busy = false;
    }
    showFrame();
  }
  function presPrev() {
    if (pres.busy) return;
    if (pres.step > 0) pres.step -= 1;
    else if (pres.i > 0) { pres.i -= 1; pres.step = animsOf(deck.slides[pres.i]).length; }
    showFrame();
  }
  function endPresent() {
    $("#sePresent").hidden = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  $("#sePresent").addEventListener("click", (event) => {
    if (event.clientX < window.innerWidth / 4) presPrev();
    else presNext();
  });
  document.addEventListener("keydown", (event) => {
    if ($("#sePresent").hidden) return;
    if (event.key === "Escape") return endPresent();
    if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(event.key)) { event.preventDefault(); presNext(); }
    if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(event.key)) { event.preventDefault(); presPrev(); }
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && !$("#sePresent").hidden) endPresent(); else if (!$("#sePresent").hidden) showFrame(); });

  /* ---------- Export ---------- */
  // One export at a time. Clicked while slides are still being read: say so,
  // download as soon as they are, and offer to download right away instead
  // (slides not read yet go in as pictures, without text boxes).
  const EXPORT_NAME = { pptx: "PowerPoint", gslides: "Google Slides file", pdf: "PDF", png: "images", "png-one": "slide", pictures: "pictures" };
  let exporting = null;
  const unreadCount = () => deck.slides.filter((x) => x.status === "pending" || x.status === "working").length + (arriving ? Math.max(0, arriving.total - arrived.length) : 0);
  function exportBusy(on) {
    const label = $("#seEditor .se-split .se-btn.is-primary:first-child span");
    if (label) label.textContent = on ? "Preparing…" : PRIMARY.label;
    $("#seEditor .se-split")?.classList.toggle("is-busy", on);
  }
  function statusWithButton(msg, label, onClick) {
    status(msg);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "se-status-btn";
    b.textContent = label;
    b.addEventListener("click", onClick);
    $("#seStatus").append(" ", b);
  }
  async function runExport(kind) {
    stopEditing();
    if (exporting) {
      status(`Your ${EXPORT_NAME[exporting]} is already on its way.`);
      return;
    }
    exporting = kind;
    exportBusy(true);
    const clicked = Date.now();
    let skipped = 0;
    let left = false;
    const onHide = () => { if (document.visibilityState === "hidden" && !left) { left = true; track("Slide deck export abandoned", { format: kind, waited: Math.round((Date.now() - clicked) / 1000), unread: unreadCount() }); } };
    try {
      if (unreadCount()) {
        // Wait for the text to be read, or for "Download now"
        let skipWait = () => {};
        const skip = new Promise((resolve) => { skipWait = resolve; });
        const say = () => {
          const n = unreadCount();
          // (while pages are still opening there's nothing complete to download yet)
          if (n && arriving) status(`Your ${EXPORT_NAME[kind]} will download as soon as the text on every slide is read: ${n} slide${n === 1 ? "" : "s"} to go.`);
          else if (n) statusWithButton(`Your ${EXPORT_NAME[kind]} will download as soon as the text on every slide is read: ${n} slide${n === 1 ? "" : "s"} to go.`, "Download now", () => skipWait("now"));
        };
        say();
        const timer = setInterval(say, 1500);
        document.addEventListener("visibilitychange", onHide);
        const how = await Promise.race([queue.then(() => "read"), skip]);
        clearInterval(timer);
        document.removeEventListener("visibilitychange", onHide);
        if (how === "now") skipped = unreadCount();
      }
      // Slides not read yet go in as their picture, without text boxes
      const source = skipped
        ? { ...deck, slides: deck.slides.map((x) => (x.status === "pending" || x.status === "working" ? { ...x, clean: null, elements: [], bgMode: "image" } : x)) }
        : deck;
      const prog = (i, n) => status(`Exporting slide ${Math.min(n, i + 1)} of ${n}…`);
      const started = Date.now();
      const done = () => track("Slide deck exported", { format: kind, slides: kind === "png-one" ? 1 : deck.slides.length, seconds: Math.round((Date.now() - started) / 1000), waited: Math.round((started - clicked) / 1000), unread: skipped });
      if (kind === "pptx" || kind === "gslides") await S.exportPptx(source, `${deck.title} (editable).pptx`, prog);
      else if (kind === "pdf") await S.exportPdf(source, `${deck.title} (edited).pdf`, prog);
      else if (kind === "png") await S.exportPngs(source, deck.title, prog);
      else if (kind === "png-one") await S.exportPngs({ slides: [source.slides[cur]] }, IG ? `${deck.title} (edited)` : `${deck.title} - slide ${cur + 1}`, prog);
      else if (kind === "pictures") { const n = await S.exportPictures(source, deck.title); status(`${n} picture${n === 1 ? "" : "s"} downloaded.`, "ok"); done(); return; }
      done();
      const motion = deck.slides.some((x) => (x.transition && x.transition.type !== "none") || animsOf(x).length);
      const note = skipped ? ` ${skipped} slide${skipped === 1 ? " was" : "s were"} still being read, so ${skipped === 1 ? "it has" : "they have"} no text boxes yet; download again when reading is done to get them.` : "";
      if (kind === "gslides") {
        // Google Slides opens the PowerPoint file as an editable deck
        statusWithButton(`Downloaded “${deck.title} (editable).pptx”. To edit it in Google Slides: open Slides, choose File → Import slides (or upload it to Drive and pick Open with → Google Slides).${note}`, "Open Google Slides", () => { track("Google Slides opened", { slides: deck.slides.length }); window.open("https://docs.google.com/presentation/u/0/create", "_blank", "noopener"); });
        setTimeout(() => installPrompt(kind), 1200);
        return;
      }
      status(kind === "pptx" ? `PowerPoint downloaded${motion ? ", with your transitions and animations" : ""}. Opens in PowerPoint, Keynote or Google Slides (File → Import).${note}` : `Downloaded.${note}`, "ok");
      setTimeout(() => afterDownload(kind), 1200);
    } catch (error) {
      status(error.message || "Export failed.", "error");
      track("Slide deck export failed", { format: kind, slides: deck.slides.length, error: String(error?.message || "unknown").slice(0, 80) });
    } finally {
      document.removeEventListener("visibilitychange", onHide);
      exporting = null;
      exportBusy(false);
    }
  }
})();
