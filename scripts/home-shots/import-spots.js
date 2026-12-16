#!/usr/bin/env node
// Render the homepage's "where the button appears" shots.
//
//   node scripts/home-shots/import-spots.js
//
// Loads the real extension (notebooktools-extension/) in Chromium and opens a
// stand-in page for each site, served in place of the real URL so the
// extension's own content scripts place the button exactly as they would
// there. Each shot is framed in a browser window like the store screenshots,
// with a soft glow on the button, a pointer where you click and a close-up of
// the button, and written as
// website/assets/import-spots/<site>.webp. Nothing is fetched from the sites.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const EXT = path.join(ROOT, 'notebooktools-extension');
const OUT = path.join(ROOT, 'website', 'assets', 'import-spots');

const base = (dark) => `
*{box-sizing:border-box} body{margin:0;font-family:Arial,sans-serif;background:${dark?'#141414':'#fff'};color:${dark?'#e8e8e8':'#1a1a1a'}}
.bar{height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;border-bottom:1px solid ${dark?'#2a2a2a':'#e5e5e5'}}
.logo{font-weight:700;font-size:18px}.mock{font-size:11px;opacity:.55;margin-left:8px;font-weight:400}
.pill{display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:999px;background:${dark?'#2a2a2a':'#f1f1f1'};font-size:14px;margin-left:8px;white-space:nowrap}
.ln{height:12px;border-radius:6px;background:${dark?'#2c2c2c':'#e9e9e9'};margin:10px 0}
.side{width:240px;border-right:1px solid ${dark?'#2a2a2a':'#e5e5e5'};padding:16px}
.msg{max-width:680px;margin:24px auto;padding:0 20px}.u{margin-left:auto;width:60%;background:${dark?'#262626':'#f2f2f2'};border-radius:18px;padding:12px 16px}
.avatar{width:32px;height:32px;border-radius:50%;background:#8ab4f8;display:inline-block}`;
const lines = n => Array.from({length:n},(_,i)=>`<div class="ln" style="width:${90-(i*13)%40}%"></div>`).join('');
const chat = (name, dark, extraHead='') => `<style>${base(dark)}</style><div style="display:flex;height:100vh">
<div class="side"><div class="logo">${name}</div>${lines(8)}</div>
<main style="flex:1">${extraHead}<div class="msg"><div class="u" data-message-author-role="user">Explain how photosynthesis works</div></div>
<div class="msg" data-message-author-role="assistant">${lines(9)}</div><div class="msg">${lines(6)}</div></main></div>`;

const PAGES = [
 ['youtube','YouTube','https://www.youtube.com/watch?v=photosynthesis',`<style>${base(false)} ytd-watch-metadata,#actions{display:block} #top-level-buttons-computed{display:flex;align-items:center} ytd-menu-renderer{display:flex}</style>
 <div class="bar"><div class="logo">▶ YouTube</div><div style="width:480px;height:38px;border:1px solid #ddd;border-radius:20px"></div><span class="avatar"></span></div>
 <div id="columns" style="display:flex;gap:24px;padding:24px"><div id="primary" style="flex:1"><div id="primary-inner">
 <div style="aspect-ratio:16/9;background:#111;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#666;font-size:48px">▶</div>
 <ytd-watch-metadata><h1 class="ytd-watch-metadata" style="font-size:20px;margin:12px 0">How Photosynthesis Works, Explained</h1>
 <div id="actions" style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;align-items:center;gap:10px"><span class="avatar"></span><b>Science Channel</b><span class="pill" style="background:#0f0f0f;color:#fff">Subscribe</span></div>
 <ytd-menu-renderer><div id="top-level-buttons-computed"><span class="pill">👍 12K | 👎</span><span class="pill">↗ Share</span><span class="pill">⤓ Download</span><span class="pill">···</span></div></ytd-menu-renderer></div></ytd-watch-metadata>
 </div></div><div style="width:400px">${lines(12)}</div></div>`],
 ['chatgpt','ChatGPT','https://chatgpt.com/c/photosynthesis', chat('ChatGPT',false,`<header style="height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 16px"><b>ChatGPT ▾</b><div id="conversation-header-actions" style="display:flex;align-items:center"><span class="pill">↗ Share</span><span class="pill">···</span></div></header>`)],
 ['gemini','Gemini','https://gemini.google.com/app/photosynthesis', chat('Gemini',false,`<top-bar-actions style="display:flex;height:56px;align-items:center;justify-content:space-between;padding:0 16px"><b>Gemini ▾</b><div class="right-section" style="display:flex;align-items:center"><span class="pill">↗ Share</span><span class="avatar" style="margin-left:8px"></span></div></top-bar-actions>`)],
 ['x','X (Twitter)','https://x.com/someone/status/1864201937', `<style>${base(false)}</style><div style="display:flex;justify-content:center;height:100vh">
 <div class="side" style="width:260px"><div class="logo">𝕏</div>${lines(7)}</div>
 <div data-testid="primaryColumn" style="width:600px;border-right:1px solid #e5e5e5"><div role="navigation" style="height:53px;display:flex;align-items:center;gap:24px;padding:0 16px"><span>←</span><b style="flex:1">Post</b></div>
 <article data-testid="tweet" style="padding:16px;border-bottom:1px solid #eee"><div style="display:flex;gap:10px;align-items:center"><span class="avatar"></span><b>Some Author</b> <span style="opacity:.6">@someone</span></div><div data-testid="tweetText" style="margin:12px 0;font-size:17px">A long thread about how plants turn light into energy 🧵</div>${lines(4)}</article>${lines(6)}</div>
 <div style="width:350px;padding:16px">${lines(8)}</div></div>`],
 ['claude','Claude','https://claude.ai/chat/photosynthesis', chat('Claude',false,`<div style="height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 16px"><b>Photosynthesis explained ▾</b><div style="display:flex;align-items:center"><button class="pill" style="border:0">Share</button></div></div>`)],
 ['perplexity','Perplexity','https://www.perplexity.ai/search/how-does-photosynthesis-work', chat('Perplexity',false,`<div style="height:56px;display:flex;align-items:center;padding:0 16px;border-bottom:1px solid #eee"><b style="flex:1">How does photosynthesis work?</b><div style="display:flex;align-items:center"><button class="pill" style="border:0" aria-label="Share">↗ Share</button><span class="pill">🔖</span></div></div>`)],
 ['grok','Grok','https://grok.com/c/photosynthesis', chat('Grok',true,`<div style="height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 16px"><b>Photosynthesis</b><div style="display:flex;align-items:center"><button class="pill" style="border:0;color:#eee">Share</button></div></div>`).replace('<style>','<style>html{background:#141414}')],
 ['kimi','Kimi','https://www.kimi.com/chat/photosynthesis', chat('Kimi',false,`<div style="height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 16px"><b>Photosynthesis</b><div style="display:flex;align-items:center"><button class="pill" style="border:0">分享</button></div></div>`)],
 ['reddit','Reddit','https://www.reddit.com/r/biology/comments/1abc23/how_does_photosynthesis_work/', `<style>${base(false)}</style><div class="bar"><div class="logo">reddit</div><div style="width:500px;height:40px;background:#eee;border-radius:20px"></div><span class="avatar"></span></div>
 <div style="display:flex;gap:24px;max-width:1100px;margin:24px auto"><div style="flex:1"><shreddit-post style="display:block"><div style="opacity:.6;font-size:13px">r/biology · 5h</div><h1 style="font-size:22px">How does photosynthesis actually work?</h1>${lines(4)}<div style="display:flex;margin-top:8px"><span class="pill" style="margin:0 8px 0 0">⬆ 1.2k ⬇</span><span class="pill" style="margin:0 8px 0 0">💬 214</span><span class="pill" style="margin:0">↗ Share</span></div></shreddit-post><div style="margin-top:16px;border-top:1px solid #eee;padding-top:8px">${lines(8)}</div></div><div style="width:300px">${lines(10)}</div></div>`],
 ['linkedin','LinkedIn','https://www.linkedin.com/posts/someone_photosynthesis-activity-123', `<style>${base(false)} body{background:#f4f2ee}</style><div class="bar" style="background:#fff"><div class="logo">in</div><div style="display:flex;gap:28px">${'<span class="avatar" style="background:#ccc;border-radius:6px"></span>'.repeat(5)}</div></div>
 <div style="display:flex;gap:24px;max-width:1100px;margin:24px auto"><div style="width:220px;background:#fff;border-radius:8px;padding:16px">${lines(5)}</div><div style="flex:1;background:#fff;border-radius:8px;padding:16px"><div style="display:flex;gap:10px;align-items:center"><span class="avatar"></span><b>Some Author</b></div>${lines(6)}<div class="feed-shared-social-action-bar" style="display:flex;align-items:center;gap:4px;border-top:1px solid #eee;margin-top:12px;padding-top:6px"><span class="pill" style="margin:0;background:none">👍 Like</span><span class="pill" style="margin:0;background:none">💬 Comment</span><span class="pill" style="margin:0;background:none">🔁 Repost</span><span class="pill" style="margin:0;background:none">➤ Send</span></div></div><div style="width:300px;background:#fff;border-radius:8px;padding:16px">${lines(6)}</div></div>`],
 ['googledocs','Google Docs','https://docs.google.com/document/d/photosynthesis-notes/edit', `<style>${base(false)} body{background:#f8f9fa}</style><div class="bar" style="background:#fff"><div class="logo">📄 Untitled document</div><div class="docs-titlebar-buttons" style="display:flex;align-items:center"><div id="docs-titlebar-share-client-button" class="pill" style="background:#c2e7ff">🔒 Share</div><span class="avatar" style="margin-left:8px"></span></div></div>
 <div style="height:40px;background:#edf2fa;margin:6px 16px;border-radius:20px"></div><div style="width:816px;min-height:900px;background:#fff;margin:16px auto;padding:72px;box-shadow:0 1px 3px rgba(0,0,0,.15)"><h1>Photosynthesis notes</h1>${lines(18)}</div>`],

];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ctx = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true, viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1.5,
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
  });
  const html = Object.fromEntries(PAGES.map((p) => [p[2], `<!doctype html><html><head><meta charset="utf-8"></head><body>${p[3]}</body></html>`]));
  await ctx.route('**/*', (r) => {
    const url = r.request().url();
    if (url.startsWith('chrome-extension://')) return r.continue();
    if (r.request().resourceType() === 'document' && html[url]) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: html[url] });
    return r.abort();
  });
  const encoder = await ctx.newPage();
  for (const [key, name, url] of PAGES) {
    const page = await ctx.newPage();
    await page.goto(url);
    const sel = key === 'youtube' ? '.notebooktools-youtube-action' : '#notebooktools-platform-action';
    await page.waitForSelector(sel, { timeout: 8000 });
    await page.waitForTimeout(900);
    // Soft glow on the button (hover look) and where the pointer goes
    const spot = await page.evaluate((sel) => {
      const button = document.querySelector(sel).querySelector('button');
      button.style.boxShadow = '0 0 0 4px rgba(11,87,208,.16), 0 6px 18px -4px rgba(11,87,208,.35)';
      button.style.borderColor = 'rgba(11,87,208,.55)';
      const r = button.getBoundingClientRect();
      return { x: r.left + r.width * 0.62, y: r.top + r.height * 0.62, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    }, sel);
    const png = (await page.screenshot()).toString('base64');
    await page.close();

    const u = new URL(url);
    const host = u.host.replace(/^www\./, '') + u.pathname + u.search;
    // Close-up of the button, readable even when the shot is phone-sized.
    // Sits in the half of the window away from the button.
    const Z = 2.2, LW = 600, LH = 190;
    const srcW = LW / Z, srcH = LH / Z;
    const sx = Math.min(Math.max(spot.cx - srcW / 2, 0), 1280 - srcW);
    const sy = Math.min(Math.max(spot.cy - srcH / 2, 0), 760 - srcH);
    const loupe = {
      left: 40 + (1280 - LW) / 2,
      top: 40 + 76 + (spot.cy < 380 ? 760 - LH - 48 : 48),
      bgX: -sx * Z, bgY: -sy * Z,
      curX: (spot.x - sx) * Z, curY: (spot.y - sy) * Z,
    };
    await encoder.setViewportSize({ width: 1360, height: 912 });
    await encoder.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
      html,body{margin:0}
      body{width:1360px;height:912px;background:linear-gradient(135deg,#e8f0fe 0%,#f4f7fc 55%,#eef1f6 100%);font-family:Arial,sans-serif}
      .win{position:absolute;left:40px;top:40px;width:1280px;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 24px 60px -20px rgba(31,31,31,.35)}
      .tabs{height:36px;background:#e9ebee;display:flex;align-items:flex-end;padding:0 12px;gap:8px}
      .dots{display:flex;gap:7px;align-self:center;margin-right:10px}.dots i{width:12px;height:12px;border-radius:50%;display:block}
      .tab{background:#fff;height:28px;border-radius:9px 9px 0 0;padding:0 14px;display:flex;align-items:center;font-size:12px;color:#3c4043;min-width:200px}
      .bar{height:40px;display:flex;align-items:center;gap:14px;padding:0 14px;border-bottom:1px solid #e3e3e3;color:#5f6368;font-size:15px}
      .url{flex:1;height:28px;border-radius:14px;background:#f1f3f4;display:flex;align-items:center;padding:0 14px;font-size:13px;color:#3c4043}
      .page{position:relative;display:block;width:1280px;height:760px}
      .cursor{position:absolute;width:30px;height:30px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
      .loupe{position:absolute;width:${LW}px;height:${LH}px;border-radius:20px;overflow:hidden;background-color:#fff;
        background-image:url(data:image/png;base64,${png});background-size:${1280 * Z}px ${760 * Z}px;background-position:${loupe.bgX}px ${loupe.bgY}px;
        box-shadow:0 0 0 1px rgba(11,87,208,.25),0 0 0 6px rgba(11,87,208,.08),0 26px 50px -18px rgba(31,31,31,.45)}
      .loupe .cursor{width:44px;height:44px}
    </style></head><body>
      <div class="win">
        <div class="tabs"><span class="dots"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></span><span class="tab">${name}</span></div>
        <div class="bar"><span>←</span><span>→</span><span>↻</span><span class="url">${host}</span></div>
        <img class="page" src="data:image/png;base64,${png}">
      </div>
      <div class="loupe" style="left:${loupe.left}px;top:${loupe.top}px"><svg class="cursor" style="left:${loupe.curX}px;top:${loupe.curY}px" viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.6-7.6L21 11z" fill="#1f1f1f" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
      <svg class="cursor" style="left:${40 + spot.x}px;top:${40 + 76 + spot.y}px" viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.6-7.6L21 11z" fill="#1f1f1f" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>
    </body></html>`);
    await encoder.waitForTimeout(150);
    const framed = (await encoder.screenshot()).toString('base64');
    const webp = await encoder.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      return canvas.toDataURL('image/webp', 0.84).split(',')[1];
    }, framed);
    fs.writeFileSync(path.join(OUT, `${key}.webp`), Buffer.from(webp, 'base64'));
    console.log(`${key}.webp`);
  }
  await ctx.close();
})().catch((e) => { console.error(e); process.exit(1); });
