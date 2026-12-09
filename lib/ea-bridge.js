// Free MetaTrader 5 link (no subscription, no password): the customer runs the "Baqer Sniper" expert
// advisor in their own MT5. It polls /api/ea/poll with a personal token, executes the orders queued for it
// and reports back. One KV record per customer ("eas:<email>") keeps the queue, the last heartbeat and reports;
// it is written only when something changes or the heartbeat is older than a minute (KV write limits).
import { sign, unsign } from "./auth.js";
import { getJSON as kvGet, putJSON as kvPut } from "./app-store.js";
// When KV refuses writes (daily limit of the free plan), the value is kept in the edge cache until KV works again,
// so trading never stops. A later successful KV write removes the cached copy.
async function putJSON(env, k, v) {
  try { await kvPut(env, k, v); try { const c = edge(); if (c) await c.delete(fbUrl(k)); } catch (e) {} }
  catch (e) { const c = edge(); if (!c) throw e; await c.put(fbUrl(k), new Response(JSON.stringify({ v }), { headers: { "content-type": "application/json", "cache-control": "max-age=86400" } })); }
}
async function getJSON(env, k, d) {
  try { const c = edge(); const r = c && await c.match(fbUrl(k)); if (r) return (await r.json()).v; } catch (e) {}
  return kvGet(env, k, d);
}
const fbUrl = k => "https://ea-hb.cache/kv/" + encodeURIComponent(k);

export const EA_SYMBOLS = { XAU: "XAUUSD", XAG: "XAGUSD", EUR: "EURUSD", GBP: "GBPUSD", BTC: "BTCUSD", ETH: "ETHUSD", SOL: "SOLUSD", XRP: "XRPUSD" };
const key = e => "eas:" + e;
// The queue (written only by the app's signals), the heartbeat, the reports and the delivery cursor live in
// separate keys, so a heartbeat or a report can never overwrite an order that was just queued.
const kHb = e => "eah:" + e, kRep = e => "ear:" + e, kCur = e => "eac:" + e;
export async function eaState(env, email) {
  const [st, hb, rep, cur] = await Promise.all([getJSON(env, key(email), { r: "", q: [] }), getJSON(env, kHb(email), null), getJSON(env, kRep(email), null), getJSON(env, kCur(email), 0)]);
  st.q = st.q || []; st.hb = hb || st.hb || null; st.hbKvT = st.hb ? st.hb.t : 0; const lh = await eaHbCache(email); if (lh && (!st.hb || lh.t > st.hb.t)) st.hb = lh; st.rep = rep || st.rep || []; st.cur = +cur || 0; return st; }
export async function eaSave(env, email, st) { const { hb, rep, cur, hbKvT, ...rest } = st; rest.q = rest.q || []; await putJSON(env, key(email), rest);
  await edgePut("q/" + email, { qt: Math.max(0, ...rest.q.map(o => o.t || 0)) }); }
// small edge-cache helpers (no daily limits; per data centre, so only used as a hint)
export async function edgeGet(k) { try { const c = edge(); const r = c && await c.match("https://ea-hb.cache/" + encodeURIComponent(k)); return r ? await r.json() : null; } catch (e) { return null; } }
export async function edgePut(k, v) { try { const c = edge(); if (c) await c.put("https://ea-hb.cache/" + encodeURIComponent(k), new Response(JSON.stringify(v), { headers: { "content-type": "application/json", "cache-control": "max-age=900" } })); } catch (e) {} }
// Live heartbeat (equity every few seconds) goes to the edge cache, which has no daily write limit.
// KV (1000 writes/day on the free plan) only gets it when something important changes or every 5 minutes.
const hbUrl = e => "https://ea-hb.cache/" + encodeURIComponent(e);
const edge = () => (typeof caches !== "undefined" && caches.default) || null;
export async function eaHbCache(email) { try { const c = edge(); const r = c && await c.match(hbUrl(email)); return r ? await r.json() : null; } catch (e) { return null; } }
export async function eaSaveHbLive(email, hb) { try { const c = edge(); if (c) await c.put(hbUrl(email), new Response(JSON.stringify(hb), { headers: { "content-type": "application/json", "cache-control": "max-age=900" } })); } catch (e) {} }
export const eaSaveHb = (env, email, hb) => putJSON(env, kHb(email), hb);
export const eaSaveRep = (env, email, rep) => putJSON(env, kRep(email), rep);
export const eaSaveCur = (env, email, t) => putJSON(env, kCur(email), t);

export async function newEaToken(env, email) {
  const a = new Uint8Array(9); crypto.getRandomValues(a); const r = [...a].map(b => b.toString(16).padStart(2, "0")).join("");
  const st = await eaState(env, email); st.r = r; st.q = []; await eaSave(env, email, st); await eaSaveRep(env, email, []); await edgePut("p/" + email, {});   // old token stops at once
  return sign(env.AUTH_SECRET, { k: "ea", e: email, r, x: Date.now() + 3650 * 864e5 });
}
// -> { email, st } or null
export async function eaFromToken(env, token) {
  const t = await unsign(env.AUTH_SECRET, String(token || ""));
  if (!t || t.k !== "ea" || !t.e || !t.r) return null;
  const st = await eaState(env, t.e); if (st.r !== t.r) return null;
  return { email: t.e, st };
}
export const eaConnected = st => !!(st && st.hb && Date.now() - st.hb.t < 90000);
export function eaClean(v, n) { return String(v == null ? "" : v).replace(/[^A-Za-z0-9 ._:@#+/-]/g, "").slice(0, n || 40); }
