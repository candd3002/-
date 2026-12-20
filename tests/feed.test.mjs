// Run with: node tests/feed.test.mjs — live trades / notifications need the app's 1 h token.
import assert from "assert";
import { feedToken } from "../lib/feed.js";
import * as tokenApi from "../functions/api/app/feedtoken.js";
import { sign } from "../lib/auth.js";
const W = (await import("../worker/monitor.js")).default;

const store = new Map();   // the shared Durable Object ("app" and "all" stores)
const stub = { fetch: async (u, o) => { const p = new URL(u).pathname, b = JSON.parse(o && o.body || "{}");
  if (p === "/aget") { const r = store.get("a:" + b.k); return Response.json(r ? { v: r } : { v: null, miss: true }); }
  if (p === "/aput") { store.set("a:" + b.k, b.v); return Response.json({ ok: true }); }
  return Response.json({}); } };
const SUBS = { idFromName: n => n, get: () => stub };
const kv = new Map();
const env = { AUTH_SECRET: "test-secret-0123456789", SUBS, MONITOR_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const now = Date.now();
kv.set("state", JSON.stringify({ init: true, orders: {
  a: { id: "a", st: "open", t: now - 60e3 }, b: { id: "b", st: "pending", t: now - 60e3 },
  c: { id: "c", st: "done", t: now - 5 * 3600e3, u: now - 2 * 3600e3 }, d: { id: "d", st: "done", t: now - 600e3, u: now - 60e3 } }, feed: [{ id: "x", title: "t" }] }));
const get = (p, m) => W.fetch(new Request("https://alert.test" + p, { method: m || "GET", body: m === "POST" ? "{}" : undefined }), env);

// no token: nothing live
let j = await (await get("/signals")).json();
assert.deepStrictEqual(j.orders.map(o => o.id), ["c"], "only trades that ended more than 1 h ago");
for (const p of ["/open", "/latest"]) assert.strictEqual((await get(p)).status, 401, p + " needs the token");
for (const p of ["/subscribe", "/test-me"]) assert.strictEqual((await get(p, "POST")).status, 401, p + " needs the token");
for (const p of ["/test", "/history", "/backtest", "/export.csv"]) assert.strictEqual(await (await get(p)).text(), "baqer monitor ok", p + " removed");
// wrong / forged / expired tokens
const t = await feedToken(env);
assert.strictEqual((await get("/open?tk=abc.def")).status, 401);
assert.ok(t && t.tk && t.x > now);
assert.strictEqual((await get("/open?tk=" + encodeURIComponent(t.tk.slice(0, -2) + "xx"))).status, 401, "changed signature");
const old = await sign(store.get("a:feed:key"), { k: "f", x: now - 1000 });
assert.strictEqual((await get("/open?tk=" + encodeURIComponent(old))).status, 401, "expired");
const other = await sign("someone-else-key", { k: "f", x: now + 3600e3 });
assert.strictEqual((await get("/open?tk=" + encodeURIComponent(other))).status, 401, "signed with another key");
// valid token: everything
j = await (await get("/signals?tk=" + encodeURIComponent(t.tk))).json();
assert.strictEqual(j.orders.length, 4);
assert.strictEqual((await get("/open?tk=" + encodeURIComponent(t.tk))).status, 200);
assert.strictEqual((await (await get("/latest?tk=" + encodeURIComponent(t.tk))).json()).items[0].id, "x");
// the app's token endpoint needs a session
assert.strictEqual((await tokenApi.onRequestGet({ request: new Request("https://app.test/api/app/feedtoken"), env })).status, 401);
const ck = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "cu@x.com", n: "Cu", x: now + 864e5 });
const r = await tokenApi.onRequestGet({ request: new Request("https://app.test/api/app/feedtoken", { headers: { cookie: ck } }), env });
assert.strictEqual(r.status, 200); const tk2 = (await r.json()).tk;
assert.strictEqual((await get("/open?tk=" + encodeURIComponent(tk2))).status, 200);
console.log("feed token tests passed");
