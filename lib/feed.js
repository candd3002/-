// Short-lived token that lets a signed-in, paying user (or the app's own server) read the alert worker's
// live trades and subscribe to its notifications. The HMAC key is created once and kept in the shared
// Durable Object ("app" store, key "feed:key"), which the alert worker reads too: no extra secret to set.
import { sign } from "./auth.js";
const K = "feed:key", TTL = 3600e3;
const app = env => env.SUBS ? env.SUBS.get(env.SUBS.idFromName("app")) : null;
async function call(env, p, b) { const r = await app(env).fetch("https://subs" + p, { method: "POST", body: JSON.stringify(b) }); if (!r.ok) throw new Error("do " + r.status); return r.json(); }
let KEY = null;
export async function feedKey(env) {
  if (KEY) return KEY;
  if (!app(env)) return null;
  let v = (await call(env, "/aget", { k: K })).v;
  if (!v) {
    const a = new Uint8Array(32); crypto.getRandomValues(a);
    await call(env, "/aput", { k: K, v: btoa(String.fromCharCode(...a)), exp: 0 });
    v = (await call(env, "/aget", { k: K })).v;   // two first requests at once: both keep the one that was saved last
  }
  KEY = v || null; return KEY;
}
export async function feedToken(env) {
  const key = await feedKey(env); if (!key) return null;
  const x = Date.now() + TTL;
  return { tk: await sign(key, { k: "f", x }), x };
}
