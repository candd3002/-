// Our own MT5 host: only the host (Bearer HOST_SECRET) can register and take jobs; jobs are removed once done.
import assert from "node:assert";
import { onRequestPost as register } from "../functions/api/host/register.js";
import { onRequest as jobs } from "../functions/api/host/jobs.js";
import { hostQueue } from "../lib/host.js";
const kv = new Map(), env = { HOST_SECRET: "s3cret", AUTH_KV: { get: async (k, t) => { const v = kv.get(k) ?? null; return t === "json" && v ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const req = (method, body, auth) => new Request("https://x/api/host/jobs", { method, headers: Object.assign({ "content-type": "application/json" }, auth ? { authorization: auth } : {}), body: body ? JSON.stringify(body) : undefined });
assert.strictEqual((await register({ request: req("POST", { pub: "A".repeat(300) }), env })).status, 403, "no secret -> refused");
assert.strictEqual((await register({ request: req("POST", { pub: "A".repeat(300) }, "Bearer wrong"), env })).status, 403);
assert.strictEqual((await register({ request: req("POST", { pub: "short" }, "Bearer s3cret"), env })).status, 400);
assert.strictEqual((await register({ request: req("POST", { pub: "A".repeat(300) }, "Bearer s3cret"), env })).status, 200);
assert.strictEqual((await jobs({ request: req("GET"), env })).status, 403);
await hostQueue(env, { type: "start", login: "1", server: "S", encPw: "x", token: "t" });
await hostQueue(env, { type: "start", login: "1", server: "S", encPw: "y", token: "t" });   // same account -> replaces
let j = await (await jobs({ request: req("GET", null, "Bearer s3cret"), env })).json();
assert.strictEqual(j.jobs.length, 1); assert.strictEqual(j.jobs[0].encPw, "y");
await jobs({ request: req("POST", { done: [j.jobs[0].id], status: { "1@S": "running" } }, "Bearer s3cret"), env });
j = await (await jobs({ request: req("GET", null, "Bearer s3cret"), env })).json();
assert.strictEqual(j.jobs.length, 0);
console.log("host ok");
