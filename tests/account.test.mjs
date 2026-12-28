// Run with: node tests/account.test.mjs   — free trial, linking a trading account, paywall, owner grants.
import assert from "assert";
import * as mw from "../functions/_middleware.js";
import * as acct from "../functions/api/account/index.js";
import * as broker from "../functions/api/account/broker.js";
import * as plan from "../functions/api/account/plan.js";
import { sign } from "../lib/auth.js";
import { status, makeBroker, TRIAL_DAYS } from "../lib/account.js";
import { onboardPage, paywallPage } from "../lib/account-pages.js";

const kv = new Map();
const env = { AUTH_SECRET: "test-secret-0123456789", OWNER_EMAIL: "owner@x.com",
  AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const cookie = async (e, n) => "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e, n, x: Date.now() + 864e5 });
const req = (path, c, body) => new Request("https://app.test" + path, body ? { method: "POST", headers: { cookie: c, "content-type": "application/json" }, body: JSON.stringify(body) } : { headers: { cookie: c } });
const next = async () => new Response("<html>APP</html>", { headers: { "content-type": "text/html" } });
const gate = (path, c) => mw.onRequest({ request: req(path, c), env, next });

// status(): trial math
const now = Date.now();
let st = status({ trialStart: now, plan: "trial", broker: null }, false, now);
assert.deepStrictEqual([st.plan, st.active, st.daysLeft, st.needsBroker], ["expired", false, 0, false], "no free trial");
assert.strictEqual(TRIAL_DAYS, 0);
st = status({ trialStart: now - 8 * 864e5, plan: "trial", broker: { mode: "demo" } }, false, now);
assert.deepStrictEqual([st.plan, st.active, st.needsBroker], ["expired", false, false]);
st = status({ trialStart: now - 30 * 864e5, plan: "pro", planUntil: now + 864e5, broker: null }, false, now);
assert.deepStrictEqual([st.plan, st.active], ["pro", true]);
assert.strictEqual(status(null, true).plan, "owner");

// makeBroker(): validation, never a password
assert.strictEqual(makeBroker({ mode: "demo" }).broker.balance, 10000);
assert.strictEqual(makeBroker({ mode: "real", provider: "mt5", login: "123456", server: "X", password: "p" }).error, "no_password");
assert.strictEqual(makeBroker({ mode: "real", provider: "zzz", login: "123456" }).error, "bad_provider");
assert.strictEqual(makeBroker({ mode: "real", provider: "mt5", login: "1", server: "Broker-Live" }).error, "bad_login");
assert.strictEqual(makeBroker({ mode: "real", provider: "mt5", login: "123456", server: "" }).error, "bad_server");
const rb = makeBroker({ mode: "real", provider: "binance", login: "sub.acc" }).broker;
assert.deepStrictEqual([rb.mode, rb.status], ["real", "pending"]);

// pages render without leaks
assert.ok(onboardPage("<x>", { daysLeft: 7 }).includes("&lt;x&gt;"));
assert.ok(!onboardPage("A", { daysLeft: 3 }).includes("undefined"));
assert.ok(paywallPage("A", { channel: "https://t.me/x" }).includes("https://t.me/x"));
assert.ok(!paywallPage("A", { channel: "javascript:alert(1)" }).includes("javascript:"));

// flow: new customer -> onboarding -> demo -> app
const c = await cookie("cu@x.com", "Cu");
let r = await acct.onRequest({ request: req("/api/account", c), env });
let j = await r.json(); assert.deepStrictEqual([j.plan, j.daysLeft, j.needsBroker], ["expired", 0, false]);
r = await gate("/", c); assert.strictEqual(r.status, 402, "no trial: subscription page first");
{ const b = JSON.parse(kv.get("acct:cu@x.com")); b.plan = "pro"; b.planUntil = Date.now() + 864e5; kv.set("acct:cu@x.com", JSON.stringify(b)); }
r = await gate("/", c); assert.ok((await r.text()).includes("/api/account/broker"), "onboarding page");
r = await gate("/app.js", c); assert.strictEqual(await r.text(), "<html>APP</html>", "assets not intercepted");
r = await gate("/api/account", c); assert.strictEqual(await r.text(), "<html>APP</html>", "account api reachable");
r = await broker.onRequestPost({ request: req("/api/account/broker", c, { mode: "real", provider: "mt5", login: "123", server: "S-1", password: "x" }), env });
assert.strictEqual(r.status, 503, "direct link off without METAAPI_TOKEN");
assert.ok(!(kv.get("acct:cu@x.com") || "").includes("\"x\""), "password never stored");
r = await broker.onRequestPost({ request: req("/api/account/broker", c, { mode: "demo" }), env });
j = await r.json(); assert.strictEqual(j.broker.mode, "demo"); assert.strictEqual(j.needsBroker, false);
r = await gate("/", c); assert.strictEqual(await r.text(), "<html>APP</html>");

// subscription over -> paywall page, APIs 402, account/auth still reachable
const a = JSON.parse(kv.get("acct:cu@x.com")); a.planUntil = Date.now() - 1; kv.set("acct:cu@x.com", JSON.stringify(a));
r = await gate("/", c); assert.strictEqual(r.status, 402); assert.ok((await r.text()).includes("Pro"));
r = await gate("/api/candles", c); assert.strictEqual(r.status, 402); assert.strictEqual((await r.json()).error, "trial_ended");
r = await gate("/api/auth/me", c); assert.strictEqual(r.status, 200);

// owner grants Pro -> open again; non-owner cannot grant
const o = await cookie("owner@x.com", "Owner");
assert.strictEqual((await plan.onRequestPost({ request: req("/api/account/plan", c, { email: "cu@x.com", plan: "pro" }), env })).status, 403);
r = await plan.onRequestPost({ request: req("/api/account/plan", o, { email: "cu@x.com", plan: "pro", days: 30 }), env });
assert.strictEqual((await r.json()).plan, "pro");
r = await gate("/", c); assert.strictEqual(await r.text(), "<html>APP</html>");

// owner is never gated; no KV = nobody locked out
r = await gate("/", o); assert.strictEqual(await r.text(), "<html>APP</html>");
r = await mw.onRequest({ request: req("/", await cookie("n@x.com", "N")), env: { AUTH_SECRET: env.AUTH_SECRET }, next });
assert.strictEqual(await r.text(), "<html>APP</html>");
console.log("account tests passed");
