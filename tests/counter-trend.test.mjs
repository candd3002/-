// Gold 1h schools: a setup with price and slope of the 50 average both on the other side is not traded; other frames are untouched.
import assert from "assert"; import fs from "fs"; import { createRequire } from "module";
const A = createRequire(import.meta.url)("../pages-site/analysis.js");
const r = (dir, price, up) => ({ signal: { dir }, price, ema50: 100, emaRising: up });
assert.equal(A.counterTrend("XAU", "1h", r("LONG", 99, false)), true);
assert.equal(A.counterTrend("XAU", "1H", r("SHORT", 101, true)), true, "the app writes 1H");
assert.equal(A.counterTrend("XAU", "1h", r("LONG", 99, true)), false);
assert.equal(A.counterTrend("XAU", "1h", r("LONG", 101, false)), false);
assert.equal(A.counterTrend("XAU", "1h", r("SHORT", 99, false)), false);
assert.equal(A.counterTrend("XAU", "15m", r("LONG", 99, false)), false);
assert.equal(A.counterTrend("BTC", "1h", r("LONG", 99, false)), false);
assert.equal(A.counterTrend("XAU", "1h", { ready: false }), false);
for (const f of ["worker/monitor-body.js", "worker/monitor.js", "pages-site/radar.js"]) assert.ok(/counterTrend\(/.test(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8")), f);
console.log("counter-trend tests passed");
