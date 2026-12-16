// Run with: node tests/ea.test.mjs — free MT5 link through the customer's expert advisor.
import assert from "assert";
import * as broker from "../functions/api/account/broker.js";
import * as poll from "../functions/api/ea/poll.js";
import * as report from "../functions/api/ea/report.js";
import * as signal from "../functions/api/trade/signal.js";
import * as ea from "../functions/api/trade/ea.js";
import * as mw from "../functions/_middleware.js";
import { sign } from "../lib/auth.js";

const kv = new Map();
const env = { AUTH_SECRET: "test-secret-0123456789", OWNER_EMAIL: "owner@x.com",
  AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const ck = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "cu@x.com", n: "Cu", x: Date.now() + 864e5 });
// There is no free trial any more: the customer has free access from the owner, so the EA is active.
kv.set("acct:cu@x.com", JSON.stringify({ email: "cu@x.com", name: "Cu", trialStart: Date.now(), plan: "free", planUntil: 0, broker: null, createdAt: Date.now() }));
const post = (p, b) => new Request("https://app.test" + p, { method: "POST", headers: { cookie: ck, "content-type": "application/json" }, body: JSON.stringify(b) });
const get = (p, c) => new Request("https://app.test" + p, c ? { headers: { cookie: c } } : {});

// link MT5 -> token, waiting for the EA
let r = await broker.onRequestPost({ request: post("/api/account/broker", { mode: "real", provider: "mt5", login: "5012345", server: "Broker-Live" }), env });
let j = await r.json(); assert.strictEqual(j.broker.status, "waiting_ea"); const tok = j.broker.eaToken; assert.ok(tok && tok.length > 40);
// EA endpoints are public (no cookie) but need the token
const next = async () => new Response("NEXT");
assert.strictEqual(await (await mw.onRequest({ request: get("/api/ea/poll?token=x"), env, next })).text(), "NEXT");
r = await poll.onRequest({ request: get("/api/ea/poll?token=bad"), env }); assert.strictEqual(r.status, 401);
r = await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok) + "&bal=1000&eq=1005&cur=USD&login=5012345&pos=0"), env });
assert.strictEqual(await r.text(), "OK");
r = await ea.onRequest({ request: get("/api/trade/ea", ck), env }); j = await r.json();
assert.strictEqual(j.connected, true); assert.strictEqual(j.hb.bal, 1000);
// app queues a signal; EA receives it once
r = await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "XAU", side: "BUY", sl: 2630.5, tp: 2680, risk: 9 }), env });
j = await r.json(); assert.ok(j.ok); const id = j.id;
r = await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env });
const lines = (await r.text()).split("\n"); assert.strictEqual(lines[0], "OK");
assert.strictEqual(lines[1], [id, "XAUUSD", "BUY", 2, 2630.5, 2680].join(";"), "risk capped at 2%");
r = await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env }); assert.strictEqual(await r.text(), "OK", "delivered once");
assert.strictEqual((await (await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "XAU", side: "UP", sl: 1, tp: 2 }), env })).json()).error, "bad_side");
// robot: open by USD notional, then CLOSE by reference
r = await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "BTC", side: "SELL", sl: 99000, tp: 96000, risk: 1, usd: 5000 }), env });
const rid = (await r.json()).id;
r = await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "BTC", side: "CLOSE", ref: rid }), env }); assert.ok((await r.json()).ok);
let L = (await (await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env })).text()).split("\n");
assert.deepStrictEqual(L, ["OK", [rid, "BTCUSD", "CLOSE", 0, 0, 0].join(";")], "undelivered open is dropped, close is sent");
await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "BTC", side: "BUY", sl: 96000, tp: 99000, risk: 1, usd: 5000 }), env });
L = (await (await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env })).text()).split("\n");
assert.ok(L[1].endsWith(";5000"), "notional sent to the EA");
// gold straddle: owner only, delivered with lots*100 and max spread; STRADOFF always delivered
assert.strictEqual((await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "XAU", side: "STRAD" }), env })).status, 403);
const envO = Object.assign({}, env, { OWNER_EMAIL: "cu@x.com" });
assert.ok((await (await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "XAU", side: "STRAD", dist: 0.5, tpDist: 8, slDist: 1, lots: 0.05, maxSpread: 0.05 }), env: envO })).json()).ok);
L = (await (await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env })).text()).split("\n");
assert.match(L[1], /^S[0-9a-z]+;XAUUSD;STRAD;0.5;1;8;5;0.05$/);
await signal.onRequestPost({ request: post("/api/trade/signal", { asset: "XAU", side: "STRADOFF" }), env: envO });
L = (await (await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env })).text()).split("\n");
assert.match(L[1], /;XAUUSD;STRADOFF;/);
// report
await report.onRequest({ request: get("/api/ea/report?token=" + encodeURIComponent(tok) + "&id=" + id + "&ok=1&ticket=991&price=2650.1&msg=0.10%20lots"), env });
j = await (await ea.onRequest({ request: get("/api/trade/ea", ck), env })).json(); assert.strictEqual(j.reports[0].ticket, "991");
// switching accounts keeps the same token
r = await broker.onRequestPost({ request: post("/api/account/broker", { mode: "real", provider: "mt5", login: "5099999", server: "Broker-Demo" }), env });
assert.strictEqual((await r.json()).broker.eaToken, tok);
assert.strictEqual((await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env })).status, 200);
// asking for a new token issues one; the old one stops working
r = await broker.onRequestPost({ request: post("/api/account/broker", { mode: "real", provider: "mt5", login: "5012345", server: "Broker-Live", newToken: true }), env });
assert.strictEqual((await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok)), env })).status, 401);
const tok2 = (await r.json()).broker.eaToken;
// access ended -> PAUSED
const a = JSON.parse(kv.get("acct:cu@x.com")); a.plan = "trial"; a.trialStart -= 9 * 864e5; kv.set("acct:cu@x.com", JSON.stringify(a));
assert.strictEqual(await (await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok2)), env })).text(), "PAUSED");
// account linked before the free link: token issued on first status check
const b = JSON.parse(kv.get("acct:cu@x.com")); delete b.broker.eaToken; kv.set("acct:cu@x.com", JSON.stringify(b));
j = await (await ea.onRequest({ request: get("/api/trade/ea", ck), env })).json(); assert.ok(j.token && j.token.length > 40);
console.log("ea tests passed");
