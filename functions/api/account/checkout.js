// POST /api/account/checkout -> { url } of a Stripe Checkout page for the signed-in user (4.99 EUR / month).
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { stripeOn, checkoutUrl } from "../../../lib/stripe.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!stripeOn(env)) return json({ error: "payments_off" }, 503);
  const a = await getAccount(env, s.email);
  try { return json({ url: await checkoutUrl(env, s.email, new URL(request.url).origin, a && a.stripeCustomer) }); }
  catch (e) { return json({ error: "stripe", detail: String(e.message || e).slice(0, 120) }, 502); }
}
export function onRequest() { return json({ error: "POST only" }, 405); }
