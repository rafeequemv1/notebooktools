// Sends the welcome email and records what happens to every email we send.
// The website forwards www.notebooktools.com/e/* here (vercel.json).
//
//   POST run        send to whoever email_claim() picks (cron job, needs x-email-key)
//   POST test       send the welcome email to the admin accounts only (needs x-email-key)
//   GET  o/<id>.gif an email was opened
//   GET  c/<id>/<k> a link was clicked; k is a key of LINKS
//   POST u/<id>     unsubscribe (the page at /unsubscribe, and one-click in Gmail and Apple Mail)
//   POST hook       Resend's delivery reports, signed with RESEND_WEBHOOK_SECRET
//
// Secrets: RESEND_API_KEY, optional RESEND_FROM, RESEND_WEBHOOK_SECRET ("whsec_...").
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { LINKS, welcomeEmail } from "./welcome.ts";

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const GIF = Uint8Array.from(atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"), (c) => c.charCodeAt(0));

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function record(event: string, args: { log_id?: string; provider_id?: string; link?: string }): Promise<boolean> {
  const { data, error } = await supabase.rpc("email_event", { event, ...args });
  if (error) console.error("email_event", event, error.message);
  return !error && data === true;
}

type Mail = { id: string; email: string; name: string };

async function send(m: Mail): Promise<boolean> {
  const update = (fields: Record<string, unknown>) => supabase.from("email_log").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", m.id);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY") ?? ""}`, "Content-Type": "application/json", "Idempotency-Key": m.id },
      body: JSON.stringify({ from: Deno.env.get("RESEND_FROM") || "NotebookTools <noreply@notebooktools.com>", to: [m.email], ...welcomeEmail(m) }),
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("resend error", response.status, body.name);
      // A bad address stays failed; limits and outages are tried again.
      const final = response.status === 400 || response.status === 422;
      await update({ status: "failed", error: `${response.status} ${body.name ?? ""}`.trim(), ...(final ? { attempts: 3 } : {}) });
      return false;
    }
    const { error } = await update({ status: "sent", error: null, resend_id: body.id ?? null, sent_at: new Date().toISOString() });
    if (error) console.error("email_log", error.message);
    return true;
  } catch (err) {
    console.error("send", err);
    await update({ status: "failed", error: "network" });
    return false;
  }
}

async function sendAll(list: Mail[]) {
  let sent = 0;
  for (const m of list) {
    if (await send(m)) sent++;
    await new Promise((r) => setTimeout(r, 550)); // Resend allows 2 requests a second
  }
  return { picked: list.length, sent };
}

async function sendTest() {
  const { data: admins, error } = await supabase.from("profiles").select("id, email").eq("is_admin", true);
  if (error) throw error;
  const { data: rows, error: failed } = await supabase.from("email_log")
    .insert(admins.map((a) => ({ type: "test", user_id: a.id, email: a.email }))).select("id, email");
  if (failed) throw failed;
  return await sendAll(rows.map((r) => ({ ...r, name: "" })));
}

// Standard Webhooks signature: base64(HMAC-SHA256(secret, `${id}.${timestamp}.${body}`)).
async function signed(req: Request, body: string, secret: string): Promise<boolean> {
  const id = req.headers.get("svix-id"), at = req.headers.get("svix-timestamp"), signatures = req.headers.get("svix-signature");
  if (!id || !at || !signatures || Math.abs(Date.now() / 1000 - Number(at)) > 300) return false;
  const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", bytes(secret.trim().replace(/^whsec_/, "")), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const data = new TextEncoder().encode(`${id}.${at}.${body}`);
  for (const part of signatures.split(" ")) {
    const [version, sig] = part.split(",");
    try {
      if (version === "v1" && await crypto.subtle.verify("HMAC", key, bytes(sig), data)) return true;
    } catch { /* not base64 */ }
  }
  return false;
}

async function hook(req: Request) {
  const secret = Deno.env.get("RESEND_WEBHOOK_SECRET");
  if (!secret) return json(503, { error: "RESEND_WEBHOOK_SECRET is not set" });
  const body = await req.text();
  if (!(await signed(req, body, secret))) return json(401, { error: "Invalid signature" });
  const event = JSON.parse(body);
  const kind = ({ "email.delivered": "delivered", "email.bounced": "bounced", "email.complained": "complained" } as Record<string, string>)[event.type];
  if (!kind || !event.data?.email_id) return json(200, { ignored: event.type });
  return json(200, { recorded: await record(kind, { provider_id: event.data.email_id }) });
}

Deno.serve(async (req) => {
  const [action = "", rawId = "", link = ""] = new URL(req.url).pathname.replace(/^.*?\/emails\/?/, "").split("/");
  const id = rawId.replace(/\.gif$/, "");
  try {
    if (req.method === "GET" && action === "o") {
      if (UUID.test(id)) await record("opened", { log_id: id });
      return new Response(GIF, { headers: { "Content-Type": "image/gif", "Cache-Control": "no-store" } });
    }
    if (req.method === "GET" && action === "c") {
      const target = Object.hasOwn(LINKS, link) ? LINKS[link] : "https://www.notebooktools.com/";
      if (UUID.test(id) && Object.hasOwn(LINKS, link)) await record("clicked", { log_id: id, link });
      return new Response(null, { status: 302, headers: { Location: target, "Cache-Control": "no-store" } });
    }
    if (req.method !== "POST") return json(405, { error: "Method not allowed" });
    if (action === "u") {
      const ok = UUID.test(id) && await record("unsubscribed", { log_id: id });
      return json(ok ? 200 : 404, { ok });
    }
    if (action === "hook") return await hook(req);
    if (action === "run" || action === "test") {
      const { data: allowed } = await supabase.rpc("email_key_ok", { key: req.headers.get("x-email-key") ?? "" });
      if (allowed !== true) return json(401, { error: "Not allowed" });
      if (action === "test") return json(200, await sendTest());
      const { data, error } = await supabase.rpc("email_claim");
      if (error) throw error;
      return json(200, await sendAll(data ?? []));
    }
    return json(404, { error: "Not found" });
  } catch (err) {
    console.error("emails", action, err);
    return json(500, { error: "Something went wrong" });
  }
});
