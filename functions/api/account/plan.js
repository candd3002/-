// POST /api/account/plan (owner only)  { email, plan: "free" | "none" | "pro" | "vip" | "trial", days }
// free = no subscription needed, no end date · none = access removed (trial ended, no plan).
// Grants or extends a subscription by hand until online payments are switched on.
import { json, readSession, normEmail, validEmail } from "../../../lib/auth.js";
import { getAccount, ensureAccount, saveAccount, status, PLANS } from "../../../lib/account.js";
import { grantPut, grantDel } from "../../../lib/grants.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!s.owner) return json({ error: "forbidden" }, 403);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const email = normEmail(b && b.email), days = Math.max(1, Math.min(400, parseInt(b && b.days, 10) || 30));
  if (!validEmail(email)) return json({ error: "bad_email" }, 400);
  // KV full: keep free access / a free month in the edge cache until KV accepts writes again.
  const held = async () => {
    if (b.plan === "free" || b.plan === "pro") { await grantPut(email, { plan: b.plan === "free" ? "free" : "pro", until: Date.now() + days * 864e5, at: Date.now() }); return json({ ok: true, email, held: true, plan: b.plan }); }
    if (b.plan === "none") { await grantDel(email); }
    return json({ error: "kv_full" }, 503); };
  let a; try { a = (await getAccount(env, email)) || (await ensureAccount(env, email, "")); } catch (e) { return held(); }
  if (!a) return held();
  if (b.plan === "free") { a.plan = "free"; a.planUntil = 0; }
  else if (b.plan === "none") { a.plan = "expired"; a.planUntil = 0; a.trialStart = 0; }
  else if (b.plan === "trial") { a.plan = "trial"; a.trialStart = Date.now(); a.planUntil = 0; }
  else if (PLANS.includes(b.plan)) { a.plan = b.plan; a.planUntil = Math.max(Date.now(), a.planUntil || 0) + days * 864e5; }
  else return json({ error: "bad_plan" }, 400);
  try { await saveAccount(env, a); } catch (e) { return held(); }
  if (b.plan === "none") await grantDel(email);
  return json({ ok: true, email, ...status(a, false) });
}
export function onRequest() { return json({ error: "POST only" }, 405); }
