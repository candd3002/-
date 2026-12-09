// POST /api/stripe/webhook (public, signed by Stripe): turns paid subscriptions on and cancelled ones off.
// A failed save answers 500, so Stripe retries the event later (for up to 3 days).
import { json, normEmail, validEmail } from "../../../lib/auth.js";
import { getAccount, ensureAccount, saveAccount } from "../../../lib/account.js";
import { stripeOn, verifyWebhook } from "../../../lib/stripe.js";
const GRACE = 2 * 864e5;
export async function onRequestPost({ request, env }) {
  if (!stripeOn(env) || !env.AUTH_KV) return json({ error: "payments_off" }, 503);
  const raw = await request.text();
  if (!(await verifyWebhook(env, raw, request.headers.get("stripe-signature")))) return json({ error: "bad_signature" }, 400);
  let ev; try { ev = JSON.parse(raw); } catch (e) { return json({ error: "bad_json" }, 400); }
  const o = (ev.data && ev.data.object) || {}, md = o.metadata || {};
  const subMd = (o.subscription_details && o.subscription_details.metadata) || (o.parent && o.parent.subscription_details && o.parent.subscription_details.metadata) || {};
  const email = normEmail(md.email || subMd.email || o.client_reference_id || o.customer_email || (o.customer_details && o.customer_details.email) || "");
  const handled = ["checkout.session.completed", "invoice.paid", "customer.subscription.deleted", "customer.subscription.updated"];
  if (!handled.includes(ev.type)) return json({ ok: true, ignored: ev.type });
  if (!validEmail(email)) return json({ ok: true, note: "no email" });
  try {
    const a = (await getAccount(env, email)) || (await ensureAccount(env, email, ""));
    if (a.plan === "free") return json({ ok: true, note: "free access" });
    if (o.customer) a.stripeCustomer = o.customer;
    if (ev.type === "checkout.session.completed" && o.payment_status === "paid") {
      a.plan = "pro"; a.planUntil = Math.max(a.planUntil || 0, Date.now() + 31 * 864e5 + GRACE); a.stripeSub = o.subscription || a.stripeSub;
    } else if (ev.type === "invoice.paid") {
      const end = Math.max(0, ...((o.lines && o.lines.data) || []).map(l => (l.period && l.period.end) || 0)) * 1000;
      a.plan = "pro"; a.planUntil = Math.max(a.planUntil || 0, (end || Date.now() + 31 * 864e5) + GRACE);
    } else if (ev.type === "customer.subscription.deleted") {
      a.planUntil = Math.min(a.planUntil || 0, Date.now()); a.stripeSub = null;
    } else if (ev.type === "customer.subscription.updated" && ["unpaid", "canceled", "incomplete_expired"].includes(o.status)) {
      a.planUntil = Math.min(a.planUntil || 0, Date.now());
    }
    await saveAccount(env, a);
    return json({ ok: true });
  } catch (e) { return json({ error: "save_failed" }, 500); }
}
export function onRequest() { return json({ error: "POST only" }, 405); }
