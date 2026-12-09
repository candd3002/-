// /api/app/broadcast
// POST (owner only): send a notification to every subscribed phone. The message goes straight to the
// phone-notification worker (no KV write, so the daily KV write limit cannot block it). The worker has no
// secret of its own: it calls GET ?verify=1 here to confirm the message was signed with AUTH_SECRET.
import { json, readSession } from "../../../lib/auth.js";
const WORKER = "https://alert.llemurmf.workers.dev";
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const enc = new TextEncoder();
async function mac(secret, m) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(["bcast", m.id, m.at, m.title, m.body, m.url].join("\n"))));
  let s = ""; for (const x of sig) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!s.owner) return json({ error: "forbidden" }, 403);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const title = clip(b.title, 80) || "Baqer Sniper", body = clip(b.body, 240);
  const url = /^\/(#[a-z0-9-]+)?$/i.test(String(b.url || "")) ? String(b.url) : "/";
  if (!clip(b.title, 80) && !body) return json({ error: "empty" }, 400);
  const at = Date.now(), m = { id: at.toString(36), at: String(at), title, body, url };
  m.sig = await mac(env.AUTH_SECRET, m);
  try {
    const r = await fetch(WORKER + "/broadcast", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(m) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: "worker", detail: j.error || r.status }, 502);
    return json({ ok: true, sent: j.sent || 0, total: j.total || 0 });
  } catch (e) { return json({ error: "worker_unreachable" }, 502); }
}
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  if (u.searchParams.get("verify") !== "1") return json({ items: [] });
  const m = { id: u.searchParams.get("id") || "", at: u.searchParams.get("at") || "", title: u.searchParams.get("title") || "", body: u.searchParams.get("body") || "", url: u.searchParams.get("url") || "/" };
  const want = await mac(env.AUTH_SECRET, m), got = u.searchParams.get("sig") || "";
  let ok = want.length === got.length; for (let i = 0; i < want.length; i++) ok = ok && want[i] === got[i];
  return json({ ok: ok && Math.abs(Date.now() - Number(m.at)) < 5 * 60e3 });
}
export function onRequest() { return json({ error: "method" }, 405); }
