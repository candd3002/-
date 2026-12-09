import { shimKV } from "./kvshim.js";
// Shared app data for the owner panel, kept in the Cloudflare KV binding AUTH_KV.
// cfg: owner settings shown to everyone · sigs: official signals · members: verified emails.
export const CFG_KEYS = { analystNote: 220, banner: 120, bannerOn: 0, bio: 600, insta: 120, channel: 200, bookUrl: 300, maintenance: 0, maintenanceMsg: 120 };
export async function getJSON(env, key, dflt) {
  if (!env.AUTH_KV) return dflt;
  shimKV(env); try { const v = await env.AUTH_KV.get(key); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; }
}
export async function putJSON(env, key, val) { shimKV(env); await env.AUTH_KV.put(key, JSON.stringify(val)); }
// Owner settings and official signals: when KV refuses the write (the free plan allows about 1000 writes a day),
// the value is kept in the edge cache until KV accepts writes again, and read from there first.
// Returns "kv" or "edge" (where it was saved); throws only when neither works.
const shUrl = k => "https://app-shared.cache/" + encodeURIComponent(k);
const edgeC = () => (typeof caches !== "undefined" && caches.default) || null;
export async function saveShared(env, key, val) {
  try { await putJSON(env, key, val); try { const c = edgeC(); if (c) await c.delete(shUrl(key)); } catch (e) {} return "kv"; }
  catch (err) { const c = edgeC(); if (!c) throw err;
    await c.put(shUrl(key), new Response(JSON.stringify({ v: val }), { headers: { "content-type": "application/json", "cache-control": "max-age=86400" } })); return "edge"; }
}
// Maintenance switched on before this time is ignored (it was turned off on 9 Dec 2026 while KV refused writes).
const MAINT_CUTOFF = 1796830420000;
const fixCfg = v => (v && v.maintenance && !((v.updatedAt || 0) > MAINT_CUTOFF)) ? Object.assign({}, v, { maintenance: false }) : v;
export async function readShared(env, key, dflt) {
  const fx = key === "cfg" ? fixCfg : (v => v);
  try { const c = edgeC(); const r = c && await c.match(shUrl(key)); if (r) return fx((await r.json()).v); } catch (e) {}
  return fx(await getJSON(env, key, dflt));
}
export function cleanCfg(prev, patch) {
  const out = Object.assign({}, prev);
  for (const k of Object.keys(CFG_KEYS)) {
    if (!(k in (patch || {}))) continue;
    const max = CFG_KEYS[k], v = patch[k];
    out[k] = max === 0 ? !!v : String(v == null ? "" : v).slice(0, max);
  }
  for (const k of ["channel", "bookUrl"]) if (out[k] && !/^https?:\/\//i.test(out[k])) out[k] = "";
  out.updatedAt = Date.now();
  return out;
}
export async function addMember(env, email, name) {
  if (!env.AUTH_KV) return;
  const list = await getJSON(env, "members", []);
  const now = Date.now(), i = list.findIndex(m => m.email === email);
  if (i >= 0) { list[i].name = name || list[i].name; list[i].lastSeen = now; }
  else list.unshift({ email, name: name || "", joinedAt: now, lastSeen: now });
  await putJSON(env, "members", list.slice(0, 5000));
}
