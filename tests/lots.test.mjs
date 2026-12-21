// Run with: node tests/lots.test.mjs — lot per symbol from the broker's tick value, and the daily worst case.
import assert from "assert";
import { lossPerLot, lotsForLoss, worstDayLoss } from "../lib/metaapi.js";

const GOLD = { tickSize: 0.01, contractSize: 100, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100 }, GOLDPX = { lossTickValue: 1 };
const EUR = { tickSize: 0.00001, contractSize: 100000, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100 }, EURPX = { lossTickValue: 1 };
const DJ = { tickSize: 0.1, contractSize: 1, volumeStep: 0.1, minVolume: 0.1, maxVolume: 100 }, DJPX = { lossTickValue: 0.1 };
const JPY = { tickSize: 0.001, contractSize: 100000, volumeStep: 0.01, minVolume: 0.01, profitCurrency: "JPY" };
// same 22$ (95% of 23$): every market gets its own lot
assert.strictEqual(lossPerLot(GOLD, GOLDPX, 2650, 2648), 200);          // gold, 2$ stop: 200$ a lot
assert.strictEqual(lotsForLoss(GOLD, 200, 21.85), 0.1);                 // -> 0.10 lot = 20$
assert.strictEqual(lotsForLoss(GOLD, lossPerLot(GOLD, GOLDPX, 2650, 2640), 21.85), 0.02);   // 10$ stop -> 0.02
assert.ok(Math.abs(lossPerLot(EUR, EURPX, 1.08, 1.079) - 100) < 1e-6); // euro, 10 pips: 100$ a lot
assert.strictEqual(lotsForLoss(EUR, 100, 21.85), 0.21);                 // -> 0.21 lot, not the gold lot
assert.ok(Math.abs(lossPerLot(DJ, DJPX, 44000, 43900) - 100) < 1e-6);  // US30, 100 points: 100$ a lot
assert.strictEqual(lotsForLoss(DJ, 100, 21.85), 0.2);
// without a tick value: contract size only for USD-quoted symbols, otherwise unknown -> nothing opened
assert.strictEqual(lossPerLot({ contractSize: 100 }, {}, 2650, 2645), 500);
assert.strictEqual(lossPerLot(JPY, {}, 150, 149), null);
// never rounded up: the smallest lot over the amount -> 0 (skipped)
assert.strictEqual(lotsForLoss(GOLD, 3000, 23), 0);
// daily worst case on the real account: loss so far + each open trade and waiting order down to its stop
globalThis.fetch = async u => { u = String(u); const J = x => new Response(JSON.stringify(x));
  if (u.endsWith("/positions")) return J([{ symbol: "XAUUSD", volume: 0.05, openPrice: 2650, currentPrice: 2652, stopLoss: 2645 }]);   // 7$ x 5 = 35$
  if (u.endsWith("/orders")) return J([{ symbol: "EURUSD", volume: 0.1, openPrice: 1.08, stopLoss: 1.079 }]);                          // 10$
  if (u.includes("XAUUSD/specification")) return J(GOLD); if (u.includes("XAUUSD/current-price")) return J(GOLDPX);
  if (u.includes("EURUSD/specification")) return J(EUR); if (u.includes("EURUSD/current-price")) return J(EURPX);
  throw new Error(u); };
const env = { METAAPI_TOKEN: "x" }, B = { maId: "m", region: "r" };
const w = await worstDayLoss(env, B, 1000, 980, {});
assert.ok(Math.abs(w - (20 + 35 + 10)) < 1e-6, "20$ lost + 35$ + 10$ = " + w);
// a trade with no stop makes the worst case unknown -> no new entries
globalThis.fetch = async u => new Response(JSON.stringify(String(u).endsWith("/positions") ? [{ symbol: "XAUUSD", volume: 1, openPrice: 2650 }] : []));
assert.strictEqual(await worstDayLoss(env, B, 1000, 1000, {}), Infinity);
console.log("lots tests passed");
// raising the daily max loss counts only from tomorrow; lowering it counts at once
{ const { dayLimit, setDayLimit } = await import("../lib/ea-auto.js"); const t = Date.parse("2026-12-22T10:00:00Z");
  let au = { dayUsd: 70 }; au = Object.assign({ dayUsd: 150 }, setDayLimit(au, 150, t));
  assert.strictEqual(dayLimit(au, t), 70, "raised today: still 70 today"); assert.strictEqual(dayLimit(au, t + 864e5), 150, "150 from tomorrow");
  au = Object.assign({ dayUsd: 50 }, setDayLimit(au, 50, t)); assert.strictEqual(dayLimit(au, t), 50, "lowered: at once");
  au = Object.assign({ dayUsd: 200 }, setDayLimit(au, 200, t)); assert.strictEqual(dayLimit(au, t), 50, "raise again: still the lowest of today");
  console.log("day limit rule ok"); }
// a filled trade without its stop or target on the broker: set again, and closed at once if that fails
{ const { ensureStops } = await import("../lib/cloud-trade.js"); const T = [];
  let modOk = false;
  globalThis.fetch = async (u, o) => { u = String(u); const J = x => new Response(JSON.stringify(x));
    if (u.endsWith("/positions")) return J([{ id: "p9", clientId: "BS_x1", stopLoss: 0, takeProfit: 2700 }]);
    if (u.endsWith("/trade")) { const b = JSON.parse(o.body); T.push(b.actionType); return J(b.actionType === "POSITION_MODIFY" && !modOk ? { stringCode: "TRADE_RETCODE_INVALID_STOPS", numericCode: 10016 } : { stringCode: "TRADE_RETCODE_DONE", numericCode: 10009 }); }
    throw new Error(u); };
  assert.strictEqual(await ensureStops({ METAAPI_TOKEN: "x" }, { maId: "m" }, "BS_x1", 2645, 2700), 1);
  assert.deepStrictEqual(T, ["POSITION_MODIFY", "POSITION_CLOSE_ID"], "stop could not be set -> closed");
  T.length = 0; modOk = true;
  assert.strictEqual(await ensureStops({ METAAPI_TOKEN: "x" }, { maId: "m" }, "BS_x1", 2645, 2700), 0);
  assert.deepStrictEqual(T, ["POSITION_MODIFY"], "stop set again -> kept");
  console.log("stops guard ok"); }
{ const { lossPerLot, lotsForLoss } = await import("../lib/metaapi.js");
  const g = { tickSize: 0.01, contractSize: 100, profitCurrency: "USD", volumeStep: 0.01, minVolume: 0.01 };
  const per = lossPerLot(g, { lossTickValue: 0.055 }, 3619.19, 3625.26);
  if (lotsForLoss(g, per, 23 * 0.95) !== 0.03) throw new Error("bad broker tick value must not raise the gold lot: " + lotsForLoss(g, per, 21.85));
  console.log("gold lot safe with bad tick value"); }
{ const { lossPerLot, lotsForLoss } = await import("../lib/metaapi.js");
  const g = { symbol: "XAUUSD", tickSize: 0.01, contractSize: 1, volumeStep: 0.01, minVolume: 0.01 };
  const l = lotsForLoss(g, lossPerLot(g, { lossTickValue: 0.055 }, 3616.44, 3625.26), 21.85);
  if (l !== 0.02) throw new Error("gold with a wrong contract size and tick value: " + l);
  console.log("gold floor contract ok"); }
