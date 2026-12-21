/* مۆمىن service worker: shows the adhan notification sent by the server at each prayer time */
importScripts("deco.js");
const PN={fajr:"بامدات",dhuhr:"پېشىن",asr:"ئەسىر",maghrib:"شام",isha:"خۇپتەن"};
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>e.waitUntil((async()=>{
  let name="",key="";
  try{const c=await caches.open("momin-set"),r=await c.match("/loc");if(r){const l=await r.json(),now=Date.now(),P=prayTimes(new Date(),l.lat,l.lng);let b=null;
    for(const k in PN){const t=P[k];if(t){const d=Math.abs(now-t);if(!b||d<b[0])b=[d,k]}}if(b&&b[0]<20*60000){name=PN[b[1]];key=b[1]}}}catch(x){}
  await self.registration.showNotification(name?`${name} نامىزىنىڭ ۋاقتى كىردى`:"ناماز ۋاقتى كىردى",{body:"ئاللاھۇ ئەكبەر، ئاللاھۇ ئەكبەر — نامازغا كېلىڭلار.",icon:"icon-192.png",badge:"icon-192.png",tag:"adhan",renotify:true,requireInteraction:false,vibrate:[400,200,400,200,800],dir:"rtl",lang:"ug",silent:false,data:{k:key}});
})()));
self.addEventListener("notificationclick",e=>{const k=(e.notification.data&&e.notification.data.k)||"fajr";e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(ws=>{for(const w of ws)if("focus" in w){w.postMessage({adhan:k});return w.focus()}return clients.openWindow("./?adhan="+k+"#home")}))});
