// Run with: node tests/voice.test.mjs — the voice analyst: every sentence has its clip, and what it draws matches the candles.
import assert from "assert"; import fs from "fs"; import vm from "vm";
const D = new URL("../pages-site/", import.meta.url), W = { document: { documentElement: { classList: { contains: () => false } } } }; W.window = W; vm.createContext(W);
for (const f of ["voice/lines.js", "voice.js"]) vm.runInContext(fs.readFileSync(new URL(f, D), "utf8"), W);
const L = W.VOICE_LINES, { read, plan } = W.__voice;
for (const id of Object.keys(L)) assert.ok(fs.statSync(new URL("voice/" + id + ".mp3", D)).size > 3000 && L[id][1].length > 15, id);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, used = new Set();
for (let r = 0; r < 400; r++) { let p = 100 + rnd() * 4000; const v = p * .002, dr = (rnd() - .5) * v * .5, c = []; for (let i = 0; i < 300; i++) { const o = p, q = o + (rnd() - .5) * v * 2 + dr; c.push({ t: i, o, c: q, h: Math.max(o, q) + rnd() * v * .6, l: Math.min(o, q) - rnd() * v * .6 }); p = q; }
  const m = read(c, 84); assert.ok(m.R.hi >= m.px && m.S.lo <= m.px && m.R.hi > m.R.lo && m.S.hi > m.S.lo);
  assert.ok(!c.slice(m.R.i + 1).some(b => b.h > m.R.hi) && !c.slice(m.S.i + 1).some(b => b.l < m.S.lo));                    // both zones are untouched
  for (const b of m.br) assert.ok(b.a < b.b && (b.d > 0 ? c[b.b].c > b.p : c[b.b].c < b.p));                                  // a break is a close beyond the level
  if (m.swp) assert.ok(m.swp.d > 0 ? c[m.swp.b].h > m.swp.p && c[m.swp.b].c < m.swp.p : c[m.swp.b].l < m.swp.p && c[m.swp.b].c > m.swp.p);
  for (const e of [m.R.eq, m.S.eq]) if (e) assert.ok(e.a < e.b);
  for (const s of plan("XAU", m, m)) { assert.ok(L[s.id], s.id); used.add(s.id); } }
console.log("voice: ok,", used.size, "sentences used");
