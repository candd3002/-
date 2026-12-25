// Run with: node tests/voice.test.mjs — the voice analyst: every sentence has its clip, and what it draws matches the candles.
import assert from "assert"; import fs from "fs"; import vm from "vm";
const D = new URL("../pages-site/", import.meta.url), W = { document: { documentElement: { classList: { contains: () => false } } } }; W.window = W; vm.createContext(W);
for (const f of ["voice/lines.js", "voice.js"]) vm.runInContext(fs.readFileSync(new URL(f, D), "utf8"), W);
const L = W.VOICE_LINES, NUM = W.VOICE_NUM, { read, plan, words, speech, local, asset } = W.__voice;
for (const [id, e] of [...Object.entries(L).map(([k, v]) => [k, v[1]]), ...Object.entries(NUM)]) assert.ok(fs.statSync(new URL("voice/" + id + ".mp3", D)).size > 1500 && e.length > 5, id);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, used = new Set();
for (let r = 0; r < 400; r++) { let p = 100 + rnd() * 4000; const v = p * .002, dr = (rnd() - .5) * v * .5, c = []; for (let i = 0; i < 300; i++) { const o = p, q = o + (rnd() - .5) * v * 2 + dr; c.push({ t: i, o, c: q, h: Math.max(o, q) + rnd() * v * .6, l: Math.min(o, q) - rnd() * v * .6 }); p = q; }
  const m = read(c, 84); assert.ok(m.R.hi >= m.px && m.S.lo <= m.px && m.R.hi > m.R.lo && m.S.hi > m.S.lo);
  assert.ok(!c.slice(m.R.i + 1).some(b => b.h > m.R.hi) && !c.slice(m.S.i + 1).some(b => b.l < m.S.lo));                    // both zones are untouched
  for (const b of m.br) assert.ok(b.a < b.b && (b.d > 0 ? c[b.b].c > b.p : c[b.b].c < b.p));                                  // a break is a close beyond the level
  if (m.swp) assert.ok(m.swp.d > 0 ? c[m.swp.b].h > m.swp.p && c[m.swp.b].c < m.swp.p : c[m.swp.b].l < m.swp.p && c[m.swp.b].c > m.swp.p);
  for (const e of [m.R.eq, m.S.eq]) if (e) assert.ok(e.a < e.b);
  for (const s of plan("XAU", { "4H": m, "1H": m, "15m": m }, { px: m.px, news: r % 2 })) { assert.ok(L[s.id], s.id); used.add(s.id); for (const k of speech("XAU", s)) assert.ok(L[k] || NUM[k], k); } }
assert.deepEqual([...words("XAU", 3636.67)], ["n36", "t37"]); assert.deepEqual([...words("BTC", 49291)], ["k49", "c3"]); assert.deepEqual([...words("EUR", 1.07)], []);
assert.equal(local("حلل شارت الذهب تحليل كامل"), "full"); assert.equal(asset("شوف البتكوين"), "BTC"); assert.equal(asset("بيتكوين"), "BTC");
// the server: only sentences from the list come back, whatever the model writes
const src = fs.readFileSync(new URL("../worker/monitor-body.js", import.meta.url), "utf8"), w = { crypto, TextEncoder, URL, JSON, Date, Promise, setTimeout }; vm.createContext(w);
vm.runInContext(src.slice(src.indexOf("const cut ="), src.indexOf("async function voiceRoute")) + ";globalThis.T={voiceParse,voiceThink,voicePrompt}", w);
const B = { cat: { res: "x", sup: "y" }, assets: ["XAU"], facts: {} }, P = t => JSON.parse(JSON.stringify(w.T.voiceParse(t, B)));
assert.deepEqual(P('```json {"say":["res","buy_now","constructor"],"text":"اشتر","asset":"DOGE","full":true}```'), { say: ["res"], text: "", asset: "", full: false });
assert.equal(P("no json"), null); assert.equal(P('{"say":[]}'), null);
const env = { AI: { run: async m => { if (m.includes("gemma")) throw new Error("down"); return { response: { say: ["sup"], text: "", asset: "", full: false } }; } } };
assert.deepEqual([...(await w.T.voiceThink(env, B, "?")).say], ["sup"]);   // the second model answers when the first is down
console.log("voice: ok,", used.size, "sentences used");
