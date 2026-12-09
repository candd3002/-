// Stripe: monthly subscription (4.99 EUR) through Stripe Checkout, managed in the Stripe customer portal.
// Secrets live in Cloudflare Pages settings, never in the code: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
// optional STRIPE_PRICE_ID (otherwise the price is created inline: 4.99 EUR / month).
export const PRICE_CENTS = 499, CURRENCY = "eur";
export const stripeOn = env => !!(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET);

function form(obj, pre, out) {
  out = out || [];
  for (const k of Object.keys(obj)) {
    const v = obj[k], name = pre ? pre + "[" + k + "]" : k;
    if (v == null) continue;
    if (typeof v === "object") form(v, name, out); else out.push(encodeURIComponent(name) + "=" + encodeURIComponent(String(v)));
  }
  return out.join("&");
}
export async function stripe(env, path, params, method) {
  const r = await fetch("https://api.stripe.com/v1/" + path, {
    method: method || "POST",
    headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY, "Content-Type": "application/x-www-form-urlencoded" },
    body: params ? form(params) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || ("stripe " + r.status));
  return j;
}
export async function checkoutUrl(env, email, origin, customer) {
  const item = env.STRIPE_PRICE_ID ? { price: env.STRIPE_PRICE_ID, quantity: 1 }
    : { quantity: 1, price_data: { currency: CURRENCY, unit_amount: PRICE_CENTS, recurring: { interval: "month" }, product_data: { name: "Baqer Sniper Pro" } } };
  const p = { mode: "subscription", "line_items": [item], client_reference_id: email, metadata: { email },
    subscription_data: { metadata: { email } }, allow_promotion_codes: "true",
    success_url: origin + "/?paid=1", cancel_url: origin + "/" };
  if (customer) p.customer = customer; else p.customer_email = email;
  return (await stripe(env, "checkout/sessions", p)).url;
}
export async function portalUrl(env, customer, origin) {
  return (await stripe(env, "billing_portal/sessions", { customer, return_url: origin + "/" })).url;
}
// Stripe-Signature: t=<unix>,v1=<hex hmac of "t.body">; 5 minutes tolerance.
export async function verifyWebhook(env, raw, header) {
  const parts = Object.fromEntries(String(header || "").split(",").map(x => x.split("=").map(s => s.trim())).filter(x => x.length === 2 && x[0] !== "v1"));
  const sigs = String(header || "").split(",").map(s => s.trim()).filter(s => s.startsWith("v1=")).map(s => s.slice(3));
  const t = parseInt(parts.t, 10); if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(t + "." + raw)));
  const hex = [...mac].map(b => b.toString(16).padStart(2, "0")).join("");
  return sigs.some(s => s.length === hex.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}
