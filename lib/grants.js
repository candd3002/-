// Free access given by the owner while KV refuses writes (free plan daily limit): kept in the edge cache
// for up to 30 days and copied into the account as soon as KV accepts writes again.
// The edge cache is per Cloudflare location, so this is a stop-gap; the KV account is the real record.
const url = e => "https://app-grants.cache/" + encodeURIComponent(e);
const C = () => (typeof caches !== "undefined" && caches.default) || null;
export async function grantGet(email) { try { const c = C(); const r = c && await c.match(url(email)); return r ? await r.json() : null; } catch (e) { return null; } }
export async function grantPut(email, g) { const c = C(); if (!c) return false; await c.put(url(email), new Response(JSON.stringify(g), { headers: { "content-type": "application/json", "cache-control": "max-age=2592000" } })); return true; }
export async function grantDel(email) { try { const c = C(); if (c) await c.delete(url(email)); } catch (e) {} }
export const grantValid = g => !!g && (g.plan === "free" || (g.plan === "pro" && g.until > Date.now()));
