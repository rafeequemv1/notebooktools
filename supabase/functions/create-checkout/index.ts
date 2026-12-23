// Creates a Dodo Payments checkout session for NotebookTools Pro with express
// checkout on (Apple Pay and Google Pay first), and returns its URL.
//
// Called by website/auth.js when someone clicks a "Get Pro" link. The link's
// own href stays a plain Dodo payment link, which the page falls back to when
// this function answers with an error, so buying never depends on it.
//
// Public on purpose (buyers may be signed out): the product, quantity and
// return URL are fixed here, never taken from the request. When the request
// carries a signed-in visitor's token, that verified account is attached so
// the webhook switches Pro on for it.
//
// Secret: DODO_API_KEY (live key with write access, from Dodo > Developer > API).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const PRODUCT_ID = "pdt_0NqwhiU4r4xHT1O5izA99";
const API = "https://live.dodopayments.com/checkouts";
const SITE = "https://www.notebooktools.com";
const ORIGINS = new Set([SITE, "https://notebooktools.com"]);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const allowed = ORIGINS.has(origin);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (allowed) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Headers"] = "authorization, apikey, content-type";
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Max-Age"] = "86400";
  }
  const reply = (status: number, body: Record<string, unknown>) =>
    new Response(JSON.stringify(body), { status, headers });

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });
  if (!allowed) return reply(403, { error: "Origin not allowed" });

  const apiKey = Deno.env.get("DODO_API_KEY");
  if (!apiKey) return reply(503, { error: "Express checkout is not set up" });

  const session: Record<string, unknown> = {
    product_cart: [{ product_id: PRODUCT_ID, quantity: 1 }],
    customization: { checkout_variant: "express" },
    return_url: `${SITE}/pricing?checkout=success`,
    cancel_url: `${SITE}/pricing`,
  };
  const metadata: Record<string, string> = { app: "notebooktools" };

  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (token) {
    const { data } = await supabase.auth.getUser(token).catch(() => ({ data: { user: null } }));
    const user = data?.user;
    if (user) {
      metadata.user_id = user.id;
      if (user.email) {
        const name = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "").trim();
        session.customer = name ? { email: user.email, name } : { email: user.email };
      }
    }
  }
  session.metadata = metadata;

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(session),
      signal: AbortSignal.timeout(6000),
    });
    const text = await response.text();
    if (!response.ok) {
      console.error("dodo error", response.status, text.slice(0, 500));
      return reply(502, { error: "Checkout could not be created" });
    }
    const url = JSON.parse(text).checkout_url;
    if (!url) return reply(502, { error: "Checkout could not be created" });
    return reply(200, { url });
  } catch (err) {
    console.error("checkout failed", err);
    return reply(502, { error: "Checkout could not be created" });
  }
});
