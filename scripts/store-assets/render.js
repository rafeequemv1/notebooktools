#!/usr/bin/env node
// Render the Chrome Web Store listing images from store.html and the site's
// product shots (website/assets, made by scripts/home-shots/render.js).
//
//   node scripts/store-assets/render.js
//
// Writes store-assets/ at the repo root: 5 screenshots (1280×800), the small
// promo tile (440×280) and the marquee (1400×560), as 24-bit PNG (no alpha),
// as the store requires. Rendered at 2× and scaled down for sharp text.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const SITE = path.join(ROOT, 'website');
const OUT = path.join(ROOT, 'store-assets');
const SHOTS = [
  ['s1', 'screenshot-1-notebooklm-toolkit.png', 1280, 800],
  ['s2', 'screenshot-2-one-click-import.png', 1280, 800],
  ['s3', 'screenshot-3-notebooks-hub.png', 1280, 800],
  ['s4', 'screenshot-4-slide-editor.png', 1280, 800],
  ['s5', 'screenshot-5-study-and-export.png', 1280, 800],
  ['tile', 'promo-small-440x280.png', 440, 280],
  ['marquee', 'promo-marquee-1400x560.png', 1400, 560],
];
const type = (f) => ({ '.html': 'text/html', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' })[path.extname(f)] || 'application/octet-stream';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
  await ctx.route('https://store.local/**', (r) => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname);
    const f = p === '/store.html' ? path.join(__dirname, 'store.html') : path.join(SITE, p);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: type(f), body: fs.readFileSync(f) });
  });
  const page = await ctx.newPage();
  await page.goto('https://store.local/store.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'store-'));
  for (const [id, name, w, h] of SHOTS) {
    const big = path.join(tmp, name);
    await page.locator(`#${id}`).screenshot({ path: big });
    // exact size, 24-bit RGB (the store rejects images with transparency)
    execFileSync('python3', ['-I', '-c', `import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB').resize((int(sys.argv[3]),int(sys.argv[4])),Image.LANCZOS)\nim.save(sys.argv[2],'PNG',optimize=True)`, big, path.join(OUT, name), String(w), String(h)]);
    console.log('wrote', name, `${w}×${h}`);
  }
  await b.close();
})();
