// App storage in the Durable Object (no daily write limit on the free plan); the old KV is read
// only for keys the Durable Object has never stored, so existing accounts keep working.
export function shimKV(env) {
  if (!env.SUBS || !env.AUTH_KV || env.AUTH_KV.__shim) return;
  const kv = env.AUTH_KV, stub = env.SUBS.get(env.SUBS.idFromName("app"));
  const call = async (p, b) => { const r = await stub.fetch("https://subs" + p, { method: "POST", body: JSON.stringify(b) }); if (!r.ok) throw new Error("do " + r.status); return r.json(); };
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
      try { await call("/aput", { k, v: String(v), exp }); } catch (e) { await kv.put(k, v, opt); }
    },
    async delete(k) { try { await call("/adel", { k }); } catch (e) { await kv.delete(k); } },
    list: o => kv.list(o)
  };
}
