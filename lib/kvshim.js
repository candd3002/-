// App storage in the Durable Object (no daily write limit on the free plan); the old KV is read
// only for keys the Durable Object has never stored, so existing accounts keep working.
export function shimKV(env) {
  if (!env.SUBS || !env.AUTH_KV || env.AUTH_KV.__shim) return;
  const kv = env.AUTH_KV, SUBS = env.SUBS;
  // a new stub on every call: a stub belongs to the request that made it, and env lives on across requests
  const call = async (p, b) => { const body = JSON.stringify(b); const r = await SUBS.get(SUBS.idFromName("app")).fetch("https://subs" + p, { method: "POST", body }); if (!r.ok) throw new Error("do " + r.status + " " + (await r.text().catch(() => "")).slice(0, 60) + " size " + body.length); return r.json(); };
  env.AUTH_KV = {
    __shim: true,
    async get(k, opt) {
      let v;
      try { const r = await call("/aget", { k }); v = r.miss ? await kv.get(k) : r.v; } catch (e) { v = await kv.get(k); }
      const type = typeof opt === "string" ? opt : opt && opt.type;
      return v != null && type === "json" ? JSON.parse(v) : v;
    },
    async put(k, v, opt) {
      const exp = opt && opt.expirationTtl ? Date.now() + opt.expirationTtl * 1000 : opt && opt.expiration ? opt.expiration * 1000 : 0;
      // the Durable Object is tried 3 times before the old KV (whose free plan stops writes after about 1000 a day)
      let de = null;
      for (let i = 0; i < 3; i++) { try { await call("/aput", { k, v: String(v), exp }); return; } catch (e) { de = e; await new Promise(r => setTimeout(r, 150 * (i + 1))); } }
      try { await kv.put(k, v, opt); } catch (e) { throw new Error("store: " + String(de && de.message || de).slice(0, 80) + " / kv: " + String(e && e.message || e).slice(0, 60)); }
    },
    async delete(k) { try { await call("/adel", { k }); } catch (e) { await kv.delete(k); } },
    list: o => kv.list(o)
  };
}
