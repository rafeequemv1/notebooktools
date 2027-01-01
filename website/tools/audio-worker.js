/* Speech-to-text worker for the audio transcript tool. Runs Whisper in the
   browser with transformers.js; the model is downloaded once from Hugging
   Face and kept in the browser's cache. Audio never leaves the device. */
let transcriber = null;
let loadedModel = "";

async function load(model) {
  if (transcriber && loadedModel === model) return transcriber;
  const { pipeline, env } = await import("/tools/vendor/transformers/transformers.min.js");
  env.allowLocalModels = false;
  env.backends.onnx.wasm.wasmPaths = "/tools/vendor/transformers/";
  env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
  const files = {};
  transcriber = await pipeline("automatic-speech-recognition", model, {
    dtype: "q8",
    device: "wasm",
    progress_callback: (p) => {
      if (p.status === "progress" && p.total) {
        files[p.file] = [p.loaded, p.total];
        const all = Object.values(files);
        const loaded = all.reduce((a, [l]) => a + l, 0);
        const total = all.reduce((a, [, t]) => a + t, 0);
        self.postMessage({ type: "download", loaded, total });
      }
    },
  });
  loadedModel = model;
  return transcriber;
}

self.onmessage = async (event) => {
  const { audio, model, language, chunk = 30 } = event.data;
  try {
    const asr = await load(model);
    self.postMessage({ type: "ready" });
    const rate = 16000;
    const step = chunk * rate;
    const total = Math.ceil(audio.length / step);
    for (let i = 0; i < total; i += 1) {
      const start = i * step;
      const piece = audio.subarray(start, Math.min(audio.length, (i + 1) * step));
      const options = { return_timestamps: false };
      if (language && !/\.en$/.test(model)) Object.assign(options, { language, task: "transcribe" });
      const out = await asr(piece, options);
      self.postMessage({ type: "chunk", index: i, total, start: (i * step) / rate, text: String(out?.text || "").trim() });
    }
    self.postMessage({ type: "done" });
  } catch (error) {
    self.postMessage({ type: "error", message: String(error?.message || error) });
  }
};
