// /api/app/broadcast
// POST (owner only): queue a notification for every app user. The phone-notification worker reads this list
// every minute and sends a Web Push to all subscribed phones.
// GET (public, read by the worker): the last messages of the past 24 hours. They go to everyone anyway.
import { json, readSession } from "../../../lib/auth.js";
import { readShared, saveShared } from "../../../lib/app-store.js";
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!s.owner) return json({ error: "forbidden" }, 403);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const title = clip(b.title, 80), body = clip(b.body, 240);
  const url = /^\/(#[a-z0-9-]+)?$/i.test(String(b.url || "")) ? b.url : "/";
  if (!title && !body) return json({ error: "empty" }, 400);
  const now = Date.now(), list = (await readShared(env, "bcast", [])).filter(m => now - m.at < 864e5);
  const item = { id: now.toString(36), at: now, title: title || "Baqer Sniper", body, url };
  list.push(item);
  try { await saveShared(env, "bcast", list.slice(-10)); } catch (e) { return json({ error: "kv_write" }, 503); }
  return json({ ok: true, item });
}
export async function onRequestGet({ env }) {
  const now = Date.now(), list = (await readShared(env, "bcast", [])).filter(m => now - m.at < 864e5);
  return new Response(JSON.stringify({ at: now, items: list }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
}
export function onRequest() { return json({ error: "method" }, 405); }
