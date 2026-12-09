// POST /api/account/portal -> { url } of the Stripe customer portal (change card, invoices, cancel).
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { stripeOn, portalUrl } from "../../../lib/stripe.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!stripeOn(env)) return json({ error: "payments_off" }, 503);
  const a = await getAccount(env, s.email);
  if (!a || !a.stripeCustomer) return json({ error: "no_subscription" }, 404);
  try { return json({ url: await portalUrl(env, a.stripeCustomer, new URL(request.url).origin) }); }
  catch (e) { return json({ error: "stripe", detail: String(e.message || e).slice(0, 120) }, 502); }
}
export function onRequest() { return json({ error: "POST only" }, 405); }
