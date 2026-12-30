// The welcome email: three things to try, then the Pro offer. Tables and inline
// styles only, so it holds up in Gmail, Outlook and Apple Mail.

const SITE = "https://www.notebooktools.com";
const FONT = "font-family:'Google Sans',Roboto,'Segoe UI',Arial,Helvetica,sans-serif;";
const ADDRESS = "NotebookTools, Mavoor, Kerala, India";
// $49 until the end of January 31, 2027 everywhere. After that the email shows no price.
const LAUNCH_ENDS = Date.parse("2027-02-01T12:00:00Z");

// Where each tracked link goes (/e/c/<id>/<key>). Only these addresses, never one from the URL.
const utm = "utm_source=email&utm_medium=email&utm_campaign=";
const STORE = "https://chromewebstore.google.com/detail/fhjgbniefbimnklnnomlhkkiekcjddmj";
export const LINKS: Record<string, string> = {
  chrome: `${STORE}?${utm}welcome`,
  import: `${SITE}/features/add-youtube?${utm}welcome`,
  organize: `${SITE}/features/notebooks-hub?${utm}welcome`,
  slides: `${SITE}/features/slide-editor?${utm}welcome`,
  pricing: `${SITE}/pricing?${utm}welcome`,
  support: `${SITE}/support?${utm}welcome`,
  // The purchase confirmation
  "pro-open": "https://notebooklm.google.com/",
  "pro-account": `${SITE}/account?${utm}pro`,
};

const FEATURES = [
  ["import", "Send anything to NotebookLM", "Add YouTube videos, playlists, webpages and all your open tabs, without copying links.", "The Send to NotebookLM button under a YouTube video"],
  ["organize", "Find any notebook in seconds", "See every notebook on one dashboard, sorted into folders and tags.", "The notebooks dashboard with folders and tags"],
  ["slides", "Fix your slides, then present", "Change the text on a NotebookLM deck, translate it and download it as a PowerPoint.", "The slide editor with a NotebookLM deck open"],
];
const PERKS = [
  "Unlimited folders, tags and saved prompts",
  "Unlimited chat exports to PDF, Word and Markdown",
  "Your logo, colors and fonts on every deck",
  "Move, tag and delete notebooks in bulk",
  "Every future Pro feature",
];

// A first name we can safely greet with, or nothing.
function firstName(name: string): string {
  const first = (name || "").trim().split(/\s+/)[0] || "";
  return /^[\p{L}\p{M}'’-]{2,20}$/u.test(first) ? first.replace(/'/g, "’") : "";
}

export function welcomeEmail(o: { id: string; name: string; now?: number }): { subject: string; html: string; text: string; headers: Record<string, string> } {
  const go = (key: string) => `${SITE}/e/c/${o.id}/${key}`;
  const unsubscribe = `${SITE}/unsubscribe?id=${o.id}`;
  const launch = (o.now ?? Date.now()) < LAUNCH_ENDS;
  const name = firstName(o.name);
  const subject = "Get more out of NotebookLM";
  const title = name ? `Welcome, ${name}` : "Welcome to NotebookTools";
  const lead = "NotebookTools adds the missing buttons to NotebookLM. Here are three things to try first.";
  const pre = launch ? "Three things to try first, and Pro for $49 until January 31." : "Three things to try first.";
  const button = (key: string, label: string, bg: string) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${bg}" style="border-radius:999px;background:${bg};"><a href="${go(key)}" style="${FONT}display:inline-block;padding:14px 30px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">${label}</a></td></tr></table>`;

  const features = FEATURES.map(([key, t, d, alt]) => `<tr><td style="padding:0 32px 32px;">
<a href="${go(key)}" style="text-decoration:none;"><img src="${SITE}/assets/email/${key}.jpg" width="494" alt="${alt}" style="display:block;width:100%;max-width:494px;height:auto;border:1px solid #e1e7f2;border-radius:16px;"></a>
<h2 style="${FONT}margin:18px 0 4px;font-size:18px;line-height:1.35;font-weight:600;"><a href="${go(key)}" style="color:#1f1f1f;text-decoration:none;">${t}</a></h2>
<p style="${FONT}margin:0;font-size:15px;line-height:1.55;color:#5f6368;">${d}</p></td></tr>`).join("\n");

  const price = launch
    ? `<p style="${FONT}margin:0 0 6px;font-size:40px;line-height:1.1;font-weight:600;letter-spacing:-1px;color:#1f1f1f;"><s style="font-size:22px;font-weight:400;letter-spacing:0;color:#6b7280;">$119</s>&nbsp; $49</p>
<p style="${FONT}margin:0 0 20px;font-size:15px;line-height:1.5;color:#444746;">Launch price until January 31. Pay once, keep it for life.</p>`
    : `<p style="${FONT}margin:0 0 20px;font-size:15px;line-height:1.5;color:#444746;">Pay once, keep it for life. No subscription.</p>`;
  const perks = PERKS.map((p) => `<tr><td width="26" valign="top" style="${FONT}padding:0 0 9px;font-size:15px;line-height:1.45;font-weight:700;color:#137333;">&#10003;</td><td style="${FONT}padding:0 0 9px;font-size:15px;line-height:1.45;color:#1f1f1f;">${p}</td></tr>`).join("");
  const buy = launch ? "Get Pro for $49" : "See Pro";
  const small = `${FONT}color:#444746;font-weight:600;text-decoration:none;`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f3f6fc;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f6fc" style="background:#f3f6fc;"><tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="background:#ffffff;border:1px solid #e1e7f2;border-radius:24px;overflow:hidden;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td align="center" bgcolor="#eaf1fe" style="background:#eaf1fe;background-image:linear-gradient(180deg,#dfeafd 0%,#f6f9ff 100%);border-radius:23px 23px 0 0;padding:40px 32px 36px;">
<img src="${SITE}/assets/logo-mark.png" width="52" height="52" alt="" style="display:block;margin:0 auto 12px;padding:8px;background:#ffffff;border:1px solid #dbe4f5;border-radius:18px;"><span style="${FONT}font-size:17px;font-weight:600;color:#1f1f1f;">NotebookTools</span>
<h1 style="${FONT}margin:26px 0 12px;font-size:27px;line-height:1.25;font-weight:600;letter-spacing:-.4px;color:#1f1f1f;">${title}</h1>
<p style="${FONT}margin:0 auto 26px;max-width:410px;font-size:16px;line-height:1.55;color:#444746;">${lead}</p>
${button("chrome", "Add to Chrome, free", "#1f1f1f")}
</td></tr>
<tr><td style="font-size:0;line-height:32px;height:32px;">&nbsp;</td></tr>
${features}
<tr><td style="padding:0 32px 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf1fe" style="background:#eaf1fe;border-radius:20px;"><tr><td style="padding:28px 28px 26px;">
<h2 style="${FONT}margin:0 0 14px;font-size:21px;line-height:1.3;font-weight:600;color:#1f1f1f;">Want no limits? Go Pro</h2>
${price}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">${perks}</table>
${button("pricing", buy, "#0b57d0")}
<p style="${FONT}margin:14px 0 0;font-size:13px;line-height:1.5;color:#5f6368;">Full refund within 14 days. No subscription.</p>
</td></tr></table></td></tr>
</table></td></tr>
<tr><td align="center" style="${FONT}padding:26px 20px 0;font-size:12px;line-height:1.7;color:#5f6368;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;"><tr><td align="center" style="border:1px solid #c9d1de;border-radius:999px;background:#ffffff;"><a href="${unsubscribe}" style="${FONT}display:inline-block;padding:9px 20px;font-size:13px;font-weight:600;color:#444746;text-decoration:none;">Unsubscribe</a></td></tr></table>
You got this because you created a NotebookTools account.<br><a href="${go("support")}" style="${small}">Get help</a><br>${ADDRESS}<br>An independent tool for NotebookLM. Not affiliated with Google.
<img src="${SITE}/e/o/${o.id}.gif" width="1" height="1" alt="" style="display:block;border:0;"></td></tr>
</table></td></tr></table></body></html>`;

  const text = [title, "", lead, "", `Add to Chrome, free: ${go("chrome")}`, "",
    ...FEATURES.map(([key, t, d]) => `- ${t}: ${d}\n  ${go(key)}`), "", "Want no limits? Go Pro",
    launch ? "$49 instead of $119 until January 31. Pay once, keep it for life." : "Pay once, keep it for life.",
    ...PERKS.map((p) => `- ${p}`), `${buy}: ${go("pricing")}`, "Full refund within 14 days.", "",
    "You got this because you created a NotebookTools account.", `Unsubscribe: ${unsubscribe}`, ADDRESS].join("\n");

  return { subject, html, text, headers: { "List-Unsubscribe": `<${SITE}/e/u/${o.id}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
}
