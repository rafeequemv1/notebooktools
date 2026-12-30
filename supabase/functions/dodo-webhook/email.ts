// The email a buyer gets after paying for NotebookTools Pro. Tables and inline
// styles only, so it holds up in Gmail, Outlook and Apple Mail.

export type Order = { email: string; hasAccount: boolean; amount?: number | null; currency?: string | null; paymentId?: string | null; date?: string | null; logId?: string };

const SITE = "https://www.notebooktools.com";
const STORE = "https://chromewebstore.google.com/detail/fhjgbniefbimnklnnomlhkkiekcjddmj";
const FONT = "font-family:'Google Sans',Roboto,'Segoe UI',Arial,Helvetica,sans-serif;";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function money(amount?: number | null, currency?: string | null): string {
  if (amount == null || !currency) return "";
  try {
    const f = new Intl.NumberFormat("en-US", { style: "currency", currency });
    return f.format(amount / 10 ** (f.resolvedOptions().maximumFractionDigits ?? 2));
  } catch {
    return "";
  }
}

function day(date?: string | null): string {
  const d = date ? new Date(date) : new Date();
  return (isNaN(d.getTime()) ? new Date() : d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

const PERKS = [
  ["Organize without limits", "Unlimited folders and tags, with bulk move, tag and delete."],
  ["Export everything", "Chats to PDF, Word or Markdown, and whole notebooks as a ZIP."],
  ["Your brand on every deck", "Save your logo, colors and fonts, and reuse them on any slide deck."],
  ["Work faster", "Unlimited saved prompts, prompt queues of 25, and notebook merge."],
];
const STEPS = (email: string) => [
  ["Create your account", `Use <strong style="color:#1f1f1f;">${email}</strong>, the email you paid with.`],
  ["Add the extension", `Get <a href="${STORE}" style="color:#0b57d0;text-decoration:none;">NotebookTools for Chrome</a>, if you don&rsquo;t have it yet.`],
  ["Sign in to the side panel", "Use the same email or Google account. Pro switches on by itself."],
];

function row(mark: string, title: string, text: string): string {
  return `<tr><td width="44" valign="top" style="padding:0 0 18px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="30" height="30" align="center" valign="middle" bgcolor="#e8f0fe" style="${FONT}width:30px;height:30px;border-radius:15px;background:#e8f0fe;color:#0b57d0;font-size:14px;line-height:30px;font-weight:700;">${mark}</td></tr></table></td>
<td valign="top" style="${FONT}padding:0 0 18px;font-size:14px;line-height:1.5;color:#5f6368;"><strong style="font-size:15px;font-weight:600;color:#1f1f1f;">${title}</strong><br>${text}</td></tr>`;
}

function fact(label: string, value: string, last = false): string {
  const line = last ? "" : "border-bottom:1px solid #e8ecf4;";
  return `<tr><td style="${FONT}${line}padding:12px 0;font-size:13px;color:#5f6368;">${label}</td><td align="right" style="${FONT}${line}padding:12px 0 12px 12px;font-size:13px;font-weight:600;color:#1f1f1f;word-break:break-word;">${value}</td></tr>`;
}

export function proEmail(o: Order): { subject: string; html: string; text: string } {
  const email = esc(o.email);
  const paid = money(o.amount, o.currency);
  const subject = o.hasAccount ? "Your NotebookTools Pro is active" : "Activate your NotebookTools Pro";
  const title = o.hasAccount ? "You&rsquo;re on Pro, for life" : "Switch on your Pro plan";
  const lead = o.hasAccount
    ? "Thank you for buying NotebookTools Pro. The free limits are gone, and every future Pro feature is yours too."
    : "Thank you for buying NotebookTools Pro. Create your account with the email you paid with, and Pro switches on.";
  const pre = o.hasAccount ? "The free limits are gone. Here's what you can do now." : "Create your account with this email and Pro switches on.";
  // Counted on /admin (see the emails function). Without a log id the links go straight there.
  const tracked = (key: string, url: string) => o.logId ? `${SITE}/e/c/${o.logId}/${key}` : url;
  const cta = o.hasAccount ? ["Open NotebookLM", tracked("pro-open", "https://notebooklm.google.com/")] : ["Create my account", tracked("pro-account", `${SITE}/account`)];
  const list = o.hasAccount ? PERKS.map(([t, d]) => row("&#10003;", t, d)) : STEPS(email).map(([t, d], i) => row(String(i + 1), t, d));
  const facts: [string, string][] = [["Account", email], ["Plan", "Pro, lifetime"]];
  if (paid) facts.push(["Paid", paid]);
  facts.push(["Date", day(o.date)]);
  if (o.paymentId) facts.push(["Order", esc(o.paymentId)]);

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f3f6fc;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f6fc" style="background:#f3f6fc;"><tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="background:#ffffff;border:1px solid #e1e7f2;border-radius:24px;overflow:hidden;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td align="center" bgcolor="#eaf1fe" style="background:#eaf1fe;background-image:linear-gradient(180deg,#dfeafd 0%,#f6f9ff 100%);border-radius:23px 23px 0 0;padding:40px 32px 36px;">
<a href="${SITE}" style="${FONT}text-decoration:none;color:#1f1f1f;"><img src="${SITE}/assets/logo-mark.png" width="52" height="52" alt="" style="display:block;margin:0 auto 12px;padding:8px;background:#ffffff;border:1px solid #dbe4f5;border-radius:18px;"><span style="font-size:17px;font-weight:600;color:#1f1f1f;">NotebookTools</span></a>
<h1 style="${FONT}margin:26px 0 12px;font-size:27px;line-height:1.25;font-weight:600;letter-spacing:-.4px;color:#1f1f1f;">${title}</h1>
<p style="${FONT}margin:0 auto 26px;max-width:410px;font-size:16px;line-height:1.55;color:#444746;">${lead}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#1f1f1f" style="border-radius:999px;background:#1f1f1f;"><a href="${cta[1]}" style="${FONT}display:inline-block;padding:14px 30px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">${cta[0]}</a></td></tr></table>
</td></tr>
<tr><td style="padding:34px 32px 6px;">
<h2 style="${FONT}margin:0 0 20px;font-size:18px;line-height:1.3;font-weight:600;color:#1f1f1f;">${o.hasAccount ? "What you can do now" : "How to switch it on"}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${list.join("\n")}</table>
</td></tr>
<tr><td style="padding:4px 32px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f7f9fd" style="background:#f7f9fd;border-radius:16px;"><tr><td style="padding:8px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${facts.map(([l, v], i) => fact(l, v, i === facts.length - 1)).join("\n")}</table></td></tr></table>
<p style="${FONT}margin:22px 0 0;font-size:13px;line-height:1.6;color:#5f6368;">${o.hasAccount ? `Still seeing Free? Sign out of the NotebookTools side panel and back in. Not installed yet? <a href="${STORE}" style="color:#0b57d0;text-decoration:none;">Add it to Chrome</a>. ` : ""}If Pro isn&rsquo;t right for you, ask within 14 days for a <a href="${SITE}/refunds" style="color:#0b57d0;text-decoration:none;">full refund</a>. Your receipt comes separately from Dodo Payments.</p>
</td></tr>
</table></td></tr>
<tr><td align="center" style="${FONT}padding:26px 20px 0;font-size:12px;line-height:1.7;color:#6b7280;"><a href="${SITE}/support" style="color:#444746;text-decoration:none;font-weight:600;">Get help</a> &nbsp;&middot;&nbsp; <a href="${SITE}/account" style="color:#444746;text-decoration:none;font-weight:600;">Your account</a> &nbsp;&middot;&nbsp; <a href="${SITE}" style="color:#444746;text-decoration:none;font-weight:600;">notebooktools.com</a><br>An independent tool for NotebookLM. Not affiliated with Google.${o.logId ? `<img src="${SITE}/e/o/${o.logId}.gif" width="1" height="1" alt="" style="display:block;border:0;">` : ""}</td></tr>
</table></td></tr></table></body></html>`;

  const plain = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(+n)).replace(/&rsquo;/g, "'");
  const items = o.hasAccount ? PERKS.map(([t, d]) => `- ${t}: ${d}`) : STEPS(email).map(([t, d], i) => `${i + 1}. ${t}. ${plain(d)}`);
  const text = [plain(title), "", plain(lead), "", `${cta[0]}: ${cta[1]}`, "", ...items, "", ...facts.map(([l, v]) => `${l}: ${plain(v)}`), "",
    `Extension: ${STORE}`, `Help: ${SITE}/support`, `Full refund within 14 days: ${SITE}/refunds`].join("\n");
  return { subject, html, text };
}
