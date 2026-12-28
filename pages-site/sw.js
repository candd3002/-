// Service worker: shows the app's notifications when the server monitor sends a Web Push (page may be closed).
// The push carries no text; the messages are read from the monitor's feed (/latest = last 40 messages).
// - every message is shown once on this device (remembered in a cache);
// - messages older than 12 hours, or older than this device's subscription, are never shown;
// - a late push still shows the entry message before the target/stop messages (oldest first);
// - every push shows at least one notification (iPhone stops delivering pushes that show nothing).
importScripts("push-config.js");

var SHOWN = "baqer-shown";

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SHOWN).then(function (c) {
    return c.match("/since").then(function (r) { if (!r) return c.put("/since", new Response(String(Date.now()))); });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("push", function (e) {
  // A push that carries its own text (owner broadcast) is shown as is.
  var direct = null; try { direct = e.data && e.data.json(); } catch (err) {}
  if (direct && direct.title) {
    e.waitUntil(self.registration.showNotification(direct.title, { body: direct.body || "", tag: direct.id || "bc", icon: "assets/apple-touch-icon.png?v=4", badge: "assets/badge.png?v=4", data: { url: pageOf(direct), id: direct.id || "" } }));
    return;
  }
  e.waitUntil((async function () {
    var cache = await caches.open(SHOWN);
    var sinceR = await cache.match("/since"), since = sinceR ? +(await sinceR.text()) || 0 : 0;
    var items = [];
    try {
      var tr = await cache.match("/ftk"), tk = tr ? ((await tr.json()).tk || "") : "";
      var r = await fetch(self.PUSH_WORKER + "/latest?tk=" + encodeURIComponent(tk), { cache: "no-store" });
      items = (await r.json()).items || [];
    } catch (err) {}
    var now = Date.now(), shown = 0;
    var fresh = items.filter(function (it) { var at = it.at || now; return it && it.id && at >= since - 60000 && now - at <= 12 * 3600e3; })
      .sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
    for (var i = 0; i < fresh.length && shown < 8; i++) {
      var it = fresh[i], key = "/shown/" + encodeURIComponent(it.id);
      if (await cache.match(key)) continue;
      await cache.put(key, new Response("1"));
      await self.registration.showNotification(it.title, { body: it.body, tag: it.id, icon: "assets/apple-touch-icon.png?v=4", badge: "assets/badge.png?v=4", data: { url: pageOf(it), id: it.id } });
      shown++;
    }
    if (!shown) {
      // Nothing new (already shown, or the feed could not be read): one quiet summary, replaced each time.
      await self.registration.showNotification("Baqer Sniper", { body: "تحديث جديد في التطبيق", tag: "baqer-update", renotify: false, icon: "assets/apple-touch-icon.png?v=4", data: { url: "/#alerts", id: "" } });
    }
  })());
});

// The page a message is about. Messages without a link of their own are matched by the start of their id.
function pageOf(it) {
  if (it.url && it.url !== "/") return it.url;
  var id = String(it.id || "");
  return /^(brief|holiday|soon5?|after)\|/.test(id) ? "/#agenda" : /^(new|fill|tp|exit)\|/.test(id) ? "/#analysis" : /^hm\|/.test(id) ? "/#hamoody" : /^m9\|/.test(id) ? "/#m9" : "/#alerts";
}

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  // Tell the app which message was tapped. The open app is told directly; the note in the cache covers an app
  // that was closed or asleep (iPhone may drop the link and open the app on its last page).
  var d = e.notification.data || {}, go = { type: "goto", url: d.url || "/#alerts", id: d.id || "", at: Date.now() };
  e.waitUntil((async function () {
    try { var c = await caches.open(SHOWN); await c.put("/goto", new Response(JSON.stringify(go))); } catch (err) {}
    var list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      if (!("focus" in list[i])) continue;
      list[i].postMessage(go);
      try { await list[i].focus(); return; } catch (err) {}
    }
    return self.clients.openWindow(go.url);
  })());
});
