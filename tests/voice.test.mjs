// Run with: node tests/voice.test.mjs — the voice analyst: every sentence has its clip, and what it draws matches the candles.
import assert from "assert"; import fs from "fs"; import vm from "vm";
const D = new URL("../pages-site/", import.meta.url), W = { document: { documentElement: { classList: { contains: () => false } } } }; W.window = W; vm.createContext(W);
for (const f of ["voice/lines.js", "voice.js"]) vm.runInContext(fs.readFileSync(new URL(f, D), "utf8"), W);
const L = W.VOICE_LINES, { read, plan, local, asset } = W.__voice;
for (const [id, e] of Object.entries(L).map(([k, v]) => [k, v[1]])) assert.ok(fs.statSync(new URL("voice/" + id + ".mp3", D)).size > 1500 && e.length > 5, id);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, used = new Set();
for (let r = 0; r < 400; r++) { let p = 100 + rnd() * 4000; const v = p * .002, dr = (rnd() - .5) * v * .5, c = []; for (let i = 0; i < 300; i++) { const o = p, q = o + (rnd() - .5) * v * 2 + dr; c.push({ t: i, o, c: q, h: Math.max(o, q) + rnd() * v * .6, l: Math.min(o, q) - rnd() * v * .6 }); p = q; }
  const m = read(c, 84); assert.ok(m.R.hi >= m.px && m.S.lo <= m.px && m.R.hi > m.R.lo && m.S.hi > m.S.lo);
  assert.ok(!c.slice(m.R.i + 1).some(b => b.h > m.R.hi) && !c.slice(m.S.i + 1).some(b => b.l < m.S.lo));                    // both zones are untouched
  for (const b of m.br) assert.ok(b.a < b.b && (b.d > 0 ? c[b.b].c > b.p : c[b.b].c < b.p));                                  // a break is a close beyond the level
  if (m.swp) assert.ok(m.swp.d > 0 ? c[m.swp.b].h > m.swp.p && c[m.swp.b].c < m.swp.p : c[m.swp.b].l < m.swp.p && c[m.swp.b].c > m.swp.p);
  for (const e of [m.R.eq, m.S.eq]) if (e) assert.ok(e.a < e.b);
  for (const s of plan("XAU", { "4H": m, "1H": m, "15m": m }, { px: m.px, news: r % 2 })) { assert.ok(L[s.id], s.id); used.add(s.id); } }
assert.equal(local("حلل شارت الذهب تحليل كامل"), "full"); assert.equal(asset("شوف البتكوين"), "BTC"); assert.equal(asset("بيتكوين"), "BTC");
// the server: free answers, but no price that nobody gave her, and only drawings and cards that exist
const src = fs.readFileSync(new URL("../worker/monitor-body.js", import.meta.url), "utf8"), w = { crypto, TextEncoder, URL, JSON, Date, Promise, setTimeout, clearTimeout }; vm.createContext(w);
vm.runInContext(src.slice(src.indexOf("const cut ="), src.indexOf("async function voiceRoute")) + ";globalThis.T={voiceBad,voiceHint,voiceSaid,voiceClean,sayText,voiceParse,voiceThink,voicePrompt,voiceNumbers,voiceCalc,voiceTrades}", w);
const B = { cat: { res: "x [3656.06]", sup: "y" }, assets: ["XAU"], facts: { "الأسعار": "الذهب 3636.67، يورو 1.07041" } }, P = (t, q) => JSON.parse(JSON.stringify(w.T.voiceParse(t, B, q)));
const a1 = P('```json {"text":"الذهب عند 3636.67. راح يوصل 3710 باچر. المقاومة 3656.","show":["res","buy_now","constructor"],"card":"price","asset":"DOGE","full":false,"next":["a"]}```');
assert.deepEqual(a1, { text: "الذهب عند 3636.67. المقاومة 3656.", show: ["res"], card: "price", calc: {}, asset: "", full: false, next: ["a"] });
assert.equal(P('{"text":"من 3700 يعني 20 بيب."}', "دخلت من 3700").text, "من 3700 يعني 20 بيب.");      // a price the user said himself may be repeated
assert.equal(P('{"text":"البيب 0.10$، ورصيد 1000$ بمخاطرة 2% يعني 20$."}').text, "البيب 0.10$، ورصيد 1000$ بمخاطرة 2% يعني 20$.");
assert.equal(P("no json"), null); assert.equal(P('{"show":["res"]}'), null);
const env = { AI: { run: async m => { if (m.includes("gemma")) throw new Error("down"); return { response: { text: "هلا", show: ["sup"], card: "none", asset: "", full: false, next: [] } }; } } };
assert.equal((await w.T.voiceThink(env, B, "?")).text, "هلا");   // the second model answers when the first is down
const Q = (q, a) => JSON.parse(JSON.stringify(w.T.voiceCalc(q, a || "XAU")));
assert.equal(Q("عندي 1000 دولار واريد اخاطر 2 بالمية ووقفي 50 بيب شكد لوت؟").line, "المخاطرة 20$، وحجم اللوت على الذهب = 20 ÷ (50 بيب × 10$) = 0.04 لوت");
assert.deepEqual(Q("ربحت ٣٥ بيب بالذهب بلوت 0.2 شكد يطلع"), { card: "pip", calc: { lot: .2, pips: 35 }, asset: "XAU", line: "35 بيب على الذهب بلوت 0.2 = 70$ (قيمة البيب 2$)" });
assert.equal(Q("شكد كلفة السبريد 3 بيب على نص لوت يورو دولار").line, "3 بيب على اليورو بلوت 0.5 = 15$ (قيمة البيب 5$)");
assert.deepEqual([Q("شلون أحسب حجم اللوت").card, Q("شنو أخبار اليوم").card, Q("شنو رأي المدارس").card, Q("رافعة 500 شكد مارجن لوت واحد").calc.leverage, Q("شلون اخبارك").card, Q("رصيدي 5,000 مخاطرة 1%").calc.balance], ["lot", "news", "schools", 500, "", 5000]);
const lab = P("السؤال: راح يصعد لو يهبط؟\nالجواب: يميل للصعود.\nلأن الأربع ساعات صاعد.\nالرسم: res, foo\nالبطاقة: schools\nالأصل: XAU\nبعدها: ليش؟ | وين الوقف؟");
assert.deepEqual(lab, { text: "يميل للصعود. لأن الأربع ساعات صاعد.", show: ["res"], card: "schools", calc: {}, asset: "XAU", full: false, next: ["ليش؟", "وين الوقف؟"], q: "راح يصعد لو يهبط؟" });
assert.equal(w.T.voiceParse("الجواب: يميل للصعود.", { ...B, hist: [{ q: "؟", a: "يميل للصعود." }] }, "ليش"), null);   // never the same answer twice
// what is said to her: commands, terms with a recorded answer, and everything else for the server
{ const c = fs.readFileSync(new URL("../pages-site/voice.js", import.meta.url), "utf8"), z = { has: () => true }; vm.createContext(z); vm.runInContext(c.slice(c.indexOf("const KB=[["), c.indexOf("const MKT=")) + ";globalThis.known=known;globalThis.CMD=CMD", z);
  for (const [q, a] of [["توقفي", "stop"], ["وگفي هسه", "stop"], ["بس خلاص", "stop"], ["عيدي", "again"], ["عيدي الجواب مرة ثانية", "again"], ["حللي البيتكوين", "full"], ["حلل الشارت كامل", "full"], ["حلللي الذهب على الساعة", "full"], ["إذا تربطين تحليل فني بالاقتصادي شنو يصير", ""], ["بس شنو رأيج بالذهب", ""], ["شنو ستوب لوس", ""]]) assert.equal(z.CMD(q), a, q);
  for (const [q, a] of [["شنو السبريد؟", "k_spread"], ["كيف أحسب البيب والنقاط؟", "k_pip"], ["شلون أحسب حجم اللوت المناسب لرصيدي؟", "k_lotcalc"], ["شنو يعني RSI", "k_rsi"], ["اشرحيلي الاوردر بلوك", "k_ob"], ["شنو الفرق بين الليمت والستوب", ""], ["شنو سعر الذهب", ""], ["وين الدعم", ""], ["ربحت 35 بيب شكد يطلع", ""], ["شنو رأي المدارس؟", ""], ["ليش السبريد يكبر", ""]]) assert.equal(z.known(q), a, q); }
const bf = { asset: "XAU", facts: { "الخلاصة الفنية": "يميل للنزول" } }, T = w.T;
assert.equal(T.voiceBad("الذهب يميل للصعود هسه.", bf, "", "XAU"), "against"); assert.equal(T.voiceBad("الفضة تميل، والميل للصعود.", bf, "", "XAG"), ""); assert.equal(T.voiceBad("يميل للنزول، وإذا سكّر فوگ يصعد.", bf, "", "XAU"), ""); assert.equal(T.voiceBad("شنو هلأ", bf, "", ""), "dialect");
assert.equal(T.voiceSaid("المقاومة اللي لازم تنتبهين عليها حالياً، والتخمين موزين. لا تشترين"), "المقاومة اللي لازم تنتبه عليها هسه، والتخمين موزين. لا تشتري");
assert.equal(T.voiceClean("راح يصعد أم راح يحب؟"), "راح يصعد أم راح يهبط؟"); assert.equal(T.sayText("3,636.67 و 2% و 50$"), "3636.67 و 2 بالمية و 50 دولار");
const hb = { asset: "XAU", facts: { "الأسعار": "الذهب 3636.67 (+0.73%)، الفضة 42.6 (-1.20%)", "آخر الأيام": "الأربعاء نزل -0.2%، البارحة الجمعة صعد +0.34% وسكّر 3636.67" } };
assert.match(T.voiceHint("ليش الذهب نزل البارحة", hb), /صعد \+0.34/); assert.equal(T.voiceHint("ليش الذهب صعد البارحة", hb), ""); assert.match(T.voiceHint("ليش الفضة صعدت", hb), /-1.20/); assert.equal(T.voiceHint("ليش؟", hb), ""); assert.equal(T.voiceHint("وين الدعم", hb), "");
assert.match(T.voiceHint("أدخل شراء هسه؟", { ...hb, closed: true }), /مغلق/); assert.equal(T.voiceHint("أشتري بيتكوين هسه؟", { ...hb, closed: true }), "");
{ const b = { asset: "XAU", facts: {} }; T.voiceTrades(b, [{ src: "s", sym: "XAUUSD", d: 1, st: "open", en: 3630, sl: 3618, tp: 3660, at: 1 }, { src: "h", sym: "EURUSD", d: -1, st: "done", res: "win", en: 1.07, sl: 1.08, tp: 1.05, et: 5 }], 10);
  assert.match(b.facts["صفقات التطبيق المفتوحة"], /شراء الذهب \(المدارس\) دخول 3630.00 وقف 3618.00/); assert.match(b.facts["آخر صفقات التطبيق المنتهية"], /بيع اليورو.*وصلت الهدف/); assert.match(T.voiceHint("شنو الصفقات المفتوحة هسه", b), /3630/);
  const e = { asset: "XAU", facts: {} }; T.voiceTrades(e, []); assert.match(e.facts["صفقات التطبيق المفتوحة"], /ماكو/);
  assert.match(T.voiceHint("شنو اخبار اليوم", { asset: "XAU", facts: { "أجندة الأخبار 1": "باچر JPY CPI | الاثنين 13:30 USD GDP (قوي)" } }), /USD GDP/); assert.equal(T.voiceHint("شنو أخبارچ", { asset: "XAU", facts: {} }), "");
  assert.match(T.voiceCalc("شريت ذهب من 3630 وصار 3645 بلوت 0.1 شكد ربحت؟", "XAU").line, /150 بيب.*150\$ ربح/); assert.match(T.voiceCalc("بعت من 3630 وصار 3645 بلوت 0.1", "XAU").line, /150\$ خسارة/); assert.equal(T.voiceCalc("السعر يوصل 3700 لو 3600؟", "XAU").line, ""); }
assert.match(T.voiceCalc("وقفي 50 بيب شكد أحط لوت", "XAU", { balance: 1000, risk: 2 }).line, /0.04 لوت.*من قبل/); assert.equal(T.voiceCalc("وقفي 50 بيب شكد أحط لوت", "XAU").line, "");
assert.equal(T.voiceBad("إذا انكسر الدعم 3584، الذهب راح يميل للصعود.", bf, "اذا انكسر الدعم شنو يصير", "XAU"), ""); assert.equal(T.voiceBad("إذا سكّر فوگ يميل للصعود. هسه يميل للنزول.", bf, "شنو رأيج", "XAU"), ""); assert.equal(T.voiceBad("لو تسألني، زين. الذهب يميل للصعود.", bf, "شنو رأيج", "XAU"), "against");
assert.equal(T.voiceSaid("لا حبيبي، نكدر نكول جان صاعد والدخول نظيف ومضمون."), "لا، نگدر نگول چان صاعد والدخول نظيف.");
console.log("voice: ok,", used.size, "sentences used");
