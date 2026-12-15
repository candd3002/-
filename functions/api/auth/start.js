// POST /api/auth/start  { name, email }  ->  emails a 6-digit code, sets the signed pending cookie.
import { unsign, getCookie, json, normEmail, validEmail, cleanName, isAllowed, isFreeEnv, randomCode, codeMac, nonce, sign, cookie, bump, peek,
  sendCodeEmail, PENDING_COOKIE, CODE_MINUTES, MAX_SENDS_PER_HOUR } from "../../../lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.AUTH_SECRET) return json({ error: "setup", message: "AUTH_SECRET is not set" }, 503);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const email = normEmail(body && body.email), name = cleanName(body && body.name);
  if (!validEmail(email)) return json({ error: "bad_email" }, 400);
  if (!name) return json({ error: "bad_name" }, 400);
  if (!isAllowed(env, email) && !(await isFreeEnv(env, email))) return json({ error: "not_allowed" }, 403);
  const ip = request.headers.get("cf-connecting-ip") || "0";
  // Only emails that were really sent count toward the limit; a failed send never locks anyone out.
  const kE = "sent:e:" + email, kI = "sent:i:" + ip;
  if ((await peek(env, kE)) >= MAX_SENDS_PER_HOUR || (await peek(env, kI)) >= MAX_SENDS_PER_HOUR * 4) return json({ error: "too_many" }, 429);
  const code = randomCode(), exp = Date.now() + CODE_MINUTES * 60e3, nn = nonce();
  try { await sendCodeEmail(env, email, name, code); }
  catch (e) { console.log("mail error: " + e.message); return json({ error: e.reason || "mail_failed" }, 502); }
  await bump(env, kE, 3600); await bump(env, kI, 3600);
  // Codes from the last two emails to the same address stay valid until they expire (people often type the code of an older email).
  let older = [];
  try { const o = await unsign(env.AUTH_SECRET, getCookie(request, PENDING_COOKIE)); if (o && o.k === "p" && o.e === email) older = [{ x: o.x, j: o.j, h: o.h }].concat(o.o || []).filter(c => c.x > Date.now()).slice(0, 2); } catch (e) {}
  const pending = await sign(env.AUTH_SECRET, { k: "p", e: email, n: name, x: exp, j: nn, h: await codeMac(env.AUTH_SECRET, email, code, exp, nn), o: older });
  return json({ ok: true, minutes: CODE_MINUTES }, 200, [["set-cookie", cookie(PENDING_COOKIE, pending, CODE_MINUTES * 60)]]);
}
export function onRequest() { return json({ error: "POST only" }, 405); }
