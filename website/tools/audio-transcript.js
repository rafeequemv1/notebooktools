/* Audio to text for NotebookLM: turn an Audio Overview you downloaded (or any
   recording) into a transcript with timestamps. Speech recognition runs in
   the browser (Whisper); the audio is never uploaded. */
(() => {
  const { $, esc, copy, download } = window.NTTools;
  const P = window.NTPdf;
  const MODELS = {
    fast: { id: "onnx-community/whisper-tiny.en", label: "Fast · English", size: "about 45 MB" },
    better: { id: "onnx-community/whisper-base.en", label: "More accurate · English", size: "about 80 MB" },
    multi: { id: "onnx-community/whisper-base", label: "Other languages", size: "about 80 MB" },
  };
  let worker = null;
  let pieces = [];
  let fileName = "Transcript";
  let started = 0;

  const stamp = (s) => {
    const t = Math.max(0, Math.round(s));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const sec = String(t % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
  };
  const srtTime = (s) => {
    const ms = Math.round(s * 1000);
    const p = (n, w = 2) => String(n).padStart(w, "0");
    return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
  };

  function text({ times = $("#atTimes").checked } = {}) {
    return pieces.filter((p) => p.text).map((p) => (times ? `[${stamp(p.start)}] ${p.text}` : p.text)).join("\n\n");
  }

  function renderOut() {
    const out = $("#atOutput");
    out.innerHTML = pieces.filter((p) => p.text).map((p) => `<p>${$("#atTimes").checked ? `<span class="at-time">${stamp(p.start)}</span> ` : ""}${esc(p.text)}</p>`).join("");
    const words = window.NTTools.words(text({ times: false }));
    $("#atStats").textContent = words ? `${window.NTTools.fmt(words)} words` : "";
    $("#atActions").hidden = !words;
  }

  async function decode(file) {
    const buf = await file.arrayBuffer();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx({ sampleRate: 16000 });
    try {
      const audio = await ctx.decodeAudioData(buf);
      if (audio.numberOfChannels === 1) return audio.getChannelData(0);
      const a = audio.getChannelData(0);
      const b = audio.getChannelData(1);
      const mono = new Float32Array(a.length);
      for (let i = 0; i < a.length; i += 1) mono[i] = (a[i] + b[i]) / 2;
      return mono;
    } finally {
      ctx.close?.();
    }
  }

  function setBusy(on) {
    $("#atStop").hidden = !on;
    $("#atModel").disabled = on;
  }

  async function run(file) {
    stop();
    pieces = [];
    renderOut();
    fileName = P.baseName(file.name || "Recording");
    const key = $("#atModel").value;
    const model = MODELS[key];
    P.status($("#atStatus"), "Opening the audio…");
    let audio;
    try {
      audio = await decode(file);
    } catch (_error) {
      return P.status($("#atStatus"), "That file couldn't be played. Try an MP3, M4A, WAV, OGG or WebM file.", "error");
    }
    const seconds = audio.length / 16000;
    $("#atFile").hidden = false;
    $("#atFile").innerHTML = `<span class="pdf-file-icon">${/\.(\w+)$/.exec(file.name || "")?.[1]?.toUpperCase().slice(0, 4) || "AUD"}</span><span class="pdf-file-text"><span class="pdf-file-name">${esc(file.name || "Recording")}</span><span class="pdf-file-meta">${stamp(seconds)} long · ${P.fmtBytes(file.size || 0)}</span></span>`;
    started = Date.now();
    setBusy(true);
    P.status($("#atStatus"), `Getting the speech model ready (${model.size}, downloaded once and then kept in your browser)…`);
    try { window.piqo?.("Audio transcript started", { model: key, minutes: Math.round(seconds / 60) }); } catch (_e) { /* analytics optional */ }
    worker = new Worker("/tools/audio-worker.js", { type: "module" });
    worker.onmessage = (event) => {
      const m = event.data;
      if (m.type === "download") {
        P.progress($("#atBar"), m.loaded, m.total);
        P.status($("#atStatus"), `Downloading the speech model: ${Math.round((m.loaded / m.total) * 100)}% of ${P.fmtBytes(m.total)}. Only the first time.`);
      } else if (m.type === "ready") {
        P.progress($("#atBar"), 0, 1);
        P.status($("#atStatus"), "Listening… the transcript appears below as each part is done.");
      } else if (m.type === "chunk") {
        pieces[m.index] = { start: m.start, text: m.text };
        renderOut();
        P.progress($("#atBar"), m.index + 1, m.total);
        const elapsed = (Date.now() - started) / 1000;
        const left = Math.round((elapsed / (m.index + 1)) * (m.total - m.index - 1));
        P.status($("#atStatus"), `Transcribing: ${stamp(Math.min(seconds, (m.index + 1) * 30))} of ${stamp(seconds)} done${m.index + 1 < m.total && m.index > 0 ? ` · about ${left < 60 ? `${Math.max(5, Math.ceil(left / 5) * 5)}s` : `${Math.round(left / 60)} min`} left` : ""}.`);
      } else if (m.type === "done") {
        setBusy(false);
        P.progress($("#atBar"), 1, 1);
        P.status($("#atStatus"), "Done. Copy the transcript or download it, then add it to NotebookLM as a source.", "ok");
        try { window.piqo?.("Audio transcript done", { model: key, minutes: Math.round(seconds / 60), seconds: Math.round((Date.now() - started) / 1000) }); } catch (_e) { /* analytics optional */ }
        worker.terminate();
        worker = null;
      } else if (m.type === "error") {
        setBusy(false);
        P.status($("#atStatus"), /fetch|network|Failed to/i.test(m.message) ? "The speech model couldn't be downloaded. Check your connection (or ad blocker) and try again." : `Transcription stopped: ${m.message}`, "error");
        try { window.piqo?.("Audio transcript failed", { model: key, error: String(m.message).slice(0, 80) }); } catch (_e) { /* analytics optional */ }
        worker?.terminate();
        worker = null;
      }
    };
    const lang = key === "multi" ? $("#atLang").value : "";
    worker.postMessage({ audio, model: model.id, language: lang }, [audio.buffer]);
  }

  function stop() {
    if (!worker) return;
    worker.terminate();
    worker = null;
    setBusy(false);
    P.status($("#atStatus"), "Stopped. What was transcribed so far is below.");
  }

  // The sample is a 40-second two-voice recording that ships with the site
  P.dropZone($("#atDrop"), { label: "Drop an audio file (MP3, M4A, WAV…)", accept: "audio/*,.mp3,.m4a,.wav,.ogg,.webm,.aac,.flac,video/mp4,video/webm" }, ([f]) => run(f));
  $("#atSample")?.addEventListener("click", async () => {
    const res = await fetch("/tools/samples/audio-overview-sample.mp3");
    const blob = await res.blob();
    run(new File([blob], "NotebookLM Audio Overview sample.mp3", { type: "audio/mpeg" }));
  });
  $("#atModel").addEventListener("change", () => { $("#atLangField").hidden = $("#atModel").value !== "multi"; });
  $("#atStop").addEventListener("click", stop);
  $("#atTimes").addEventListener("change", renderOut);
  $("#atActions").addEventListener("click", (e) => {
    const b = e.target.closest("[data-at]");
    if (!b) return;
    const kind = b.dataset.at;
    if (kind === "copy") copy(text(), b);
    if (kind === "txt") download(`${fileName} (transcript).txt`, `${text()}\n`);
    if (kind === "md") download(`${fileName} (transcript).md`, `# ${fileName}\n\n${pieces.filter((p) => p.text).map((p) => `**[${stamp(p.start)}]** ${p.text}`).join("\n\n")}\n`, "text/markdown");
    if (kind === "srt") {
      const rows = pieces.filter((p) => p.text).map((p, i, all) => `${i + 1}\n${srtTime(p.start)} --> ${srtTime(all[i + 1]?.start ?? p.start + 30)}\n${p.text}\n`);
      download(`${fileName}.srt`, rows.join("\n"), "application/x-subrip");
    }
    try { window.piqo?.("Audio transcript exported", { format: kind }); } catch (_e) { /* analytics optional */ }
  });
})();
