// Pages the gate serves after sign-in: onboarding (link a trading account) and the paywall
// (free trial over). Same look as the sign-in page (lib/ui-theme.js).
import { head, HERO, ICONS, tile, esc } from "./ui-theme.js";
import { TRIAL_DAYS, PROVIDERS } from "./account.js";

export function onboardPage(name, st) {
  const days = st.daysLeft == null ? TRIAL_DAYS : st.daysLeft;
  const pct = 100;
  const chips = Object.entries(PROVIDERS).map(([k, v], i) => `<button type="button" class="chip${i === 0 ? " on" : ""}" data-p="${k}">${esc(v)}</button>`).join("");
  return `<!doctype html><html lang="ar" dir="rtl"><head>${head("Baqer Sniper · ربط الحساب")}</head><body>${HERO}
<main class="wrap">
 <section id="st1" class="fade">
  <div class="logo">${ICONS.bolt}</div>
  <div class="brand">BAQER SNIPER</div>
  <h1>مرحباً ${esc(name)} 👋</h1>
  <p class="sub">تم تفعيل حسابك. اربط حساب التداول لتبدأ.</p>
  <div class="card" style="text-align:center">
   <span class="badge gls">${ICONS.crown} ${st.plan === "free" ? "دخول مجاني من المحلل" : "اشتراكك مفعّل"}</span>
   <div style="color:var(--mu);font-size:14px;margin-top:10px">${st.plan === "free" ? "استمتع بكل المزايا" : "4.99 € شهرياً · تقدر تلغي في أي وقت"}</div>
  </div>
  <div class="card" style="padding:8px 18px">
   <div class="feat">${tile("bolt",34,18)}الروبوت السريع بلا حدود</div>
   <div class="feat">${tile("layers",34,18)}تحليل المدارس الخمس</div>
   <div class="feat">${tile("clock",34,18)}كل أنماط التداول</div>
  </div>
  <button class="gbtn" style="margin-top:22px" id="next">التالي: اربط حسابك</button>
 </section>

 <section id="st2" hidden class="fade">
  <h1 style="margin-top:20px">اربط حساب التداول</h1>
  <p class="sub">اختر الحساب الذي سيتداول عليه الروبوت. يمكنك تغييره لاحقاً من حسابي.</p>
  <button class="opt on" data-m="demo">${tile("wallet",46,24)}<span style="flex:1"><b>حساب تجريبي</b><span>رصيد افتراضي $10,000 · يعمل فوراً بدون مخاطرة</span></span></button>
  <button class="opt" data-m="real">${tile("globe",46,24)}<span style="flex:1"><b>حساب حقيقي</b><span>MetaTrader 5 / 4 · Binance · OANDA</span></span></button>
  <form class="card" id="realForm" hidden novalidate>
   <label>المنصة / الوسيط</label><div class="chips" id="prov">${chips}</div>
   <div id="loginBox"><label for="login">رقم الحساب (Login)</label><input id="login" dir="ltr" inputmode="text" autocomplete="off" maxlength="40"></div><div id="oaBox" hidden><label for="oatok">مفتاح API من OANDA (Token)</label><input id="oatok" type="password" dir="ltr" autocomplete="off" maxlength="120"><p class="note">مجاني وبدون كمبيوتر: من حسابك في OANDA اختر Manage API Access ثم Generate. رقم الحساب بالشكل 001-001-1234567-001.</p></div><div id="keyBox" hidden><label for="apik">API Key</label><input id="apik" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false"><label for="apis">Secret Key</label><input id="apis" type="password" dir="ltr" autocomplete="new-password" autocapitalize="off" spellcheck="false"><p class="note">مفتاح بصلاحية تداول فقط والسحب مغلق. نتحقق من ذلك مع Binance قبل الحفظ، ويُحفظ مشفّراً.</p></div>
   <div id="srvBox"><label for="server">السيرفر (Server)</label><input id="server" dir="ltr" autocomplete="off" maxlength="60" placeholder="مثال: Tickmill-Live"><label for="pass">كلمة مرور التداول (Password)</label><input id="pass" type="password" dir="ltr" autocomplete="new-password" maxlength="64"></div>
   <p class="note">${ICONS.shield} MetaTrader: اكتب الرقم والسيرفر وكلمة مرور التداول فيتصل مباشرة بدون كمبيوتر؛ كلمة المرور تُرسل مرة واحدة لخدمة الربط ولا تُحفظ عندنا. Binance يُربط بمفتاح تداول فقط.</p>
  </form>
  <button class="gbtn" style="margin-top:20px" id="save">ربط والمتابعة</button>
  <p class="msg" id="msg" role="status"></p>
 </section>
</main>
<script>
(function(){
 var $=function(id){return document.getElementById(id)}, mode="demo", prov="mt5";
 $("next").onclick=function(){$("st1").hidden=true;$("st2").hidden=false;scrollTo(0,0)};
 document.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){mode=b.getAttribute("data-m");document.querySelectorAll(".opt").forEach(function(x){x.classList.toggle("on",x===b)});$("realForm").hidden=mode!=="real"}});
 $("prov").onclick=function(e){var c=e.target.closest(".chip");if(!c)return;prov=c.getAttribute("data-p");document.querySelectorAll(".chip").forEach(function(x){x.classList.toggle("on",x===c)});$("srvBox").hidden=!(prov==="mt4"||prov==="mt5");$("keyBox").hidden=prov!=="binance";$("loginBox").hidden=prov==="binance";$("oaBox").hidden=prov!=="oanda"};
 var E={bad_login:"رقم الحساب غير صحيح.",bad_server:"اكتب اسم السيرفر كما يظهر في MetaTrader.",bad_provider:"اختر المنصة.",no_kv:"الخادم غير مهيأ لحفظ الحسابات بعد.",bad_key:"المفتاح أو السر غير صحيح.",key_rejected:"رفضت Binance المفتاح.",withdraw_enabled:"المفتاح يسمح بالسحب. أنشئ مفتاحاً بصلاحية تداول فقط.",no_trade_permission:"فعّل صلاحية التداول للمفتاح.",binance_blocked:"Binance رفضت الاتصال، حاول لاحقاً.",binance_error:"خطأ من Binance.",signed_out:"انتهت الجلسة، سجّل الدخول من جديد.",bad_credentials:"رقم الحساب أو كلمة المرور غير صحيحة.",bad_password:"كلمة المرور غير صحيحة.",cloud_off:"الربط المباشر غير مفعّل بعد.",metaapi_error:"خدمة الربط رفضت الطلب.",metaapi_slow:"الوسيط تأخر، حاول مرة أخرى.",oanda_error:"تعذّر الاتصال بـ OANDA."};
 $("save").onclick=function(){
  var body=mode==="demo"?{mode:"demo"}:prov==="binance"?{mode:"real",provider:"binance",apiKey:$("apik").value.trim(),apiSecret:$("apis").value.trim()}:{mode:"real",provider:prov,login:$("login").value.trim(),server:$("server").value.trim()};
  var pw=$("pass")?$("pass").value:""; if(pw&&body.mode==="real"&&(prov==="mt5"||prov==="mt4")){body.password=pw;$("pass").value="";var tx="";var a=crypto.getRandomValues(new Uint8Array(16));for(var i=0;i<16;i++)tx+=("0"+a[i].toString(16)).slice(-2);body.tx=tx}
  if(prov==="oanda"&&body.mode==="real"){body.token=$("oatok").value.trim();$("oatok").value=""}
  var t0=Date.now();
  $("save").disabled=true;$("msg").className="msg";$("msg").textContent="جارٍ الربط...";
  (function send(){ fetch("/api/account/broker",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(body)})
   .then(function(r){return r.json().then(function(j){j._ok=r.ok;return j})})
   .then(function(j){if(j._ok&&j.pending&&Date.now()-t0<180000){$("msg").textContent="الوسيط يتحقق من حسابك… "+Math.round((Date.now()-t0)/1000)+" ث";setTimeout(send,3000);return}
    body.password="";
    if(!j._ok||j.pending){$("save").disabled=false;$("msg").className="msg err";$("msg").textContent=(E[j.error]||"تعذّر الربط، حاول مرة أخرى.")+(j.detail?" ("+String(j.detail).replace(/[<>&]/g,"")+")":"");return}
    $("msg").className="msg ok";$("msg").textContent=mode==="demo"?"تم ربط الحساب التجريبي ✓":"تم حفظ حسابك الحقيقي ✓";setTimeout(function(){location.replace("/")},900)})
   .catch(function(){body.password="";$("save").disabled=false;$("msg").className="msg err";$("msg").textContent="تعذّر الاتصال، تحقق من الإنترنت."}); })();
 };
})();
</script></body></html>`;
}

export function paywallPage(name, cfg, email) {
  const contact = cfg && /^https?:\/\//i.test(cfg.channel || "") ? cfg.channel : "";
  const plan = (id, title, price, feats, best) => `<button class="opt${best ? " on" : ""}" data-plan="${id}" style="flex-direction:column;align-items:stretch;gap:10px">
   <span class="row" style="justify-content:space-between"><b style="font-size:18px;${best ? "background:var(--G);-webkit-background-clip:text;color:transparent" : ""}">${title}</b><span class="n" style="font-size:22px;font-weight:700">${price}<span style="font-size:12px;color:var(--mu)">/شهرياً</span></span></span>
   ${feats.map(f => `<span class="row" style="gap:8px;color:var(--tx);font-size:13.5px"><span style="color:var(--gold)">${ICONS.check}</span>${f}</span>`).join("")}</button>`;
  return `<!doctype html><html lang="ar" dir="rtl"><head>${head("Baqer Sniper · الاشتراك")}</head><body>${HERO}
<main class="wrap fade">
 <button id="back" aria-label="رجوع" style="position:absolute;top:calc(14px + env(safe-area-inset-top));right:16px;width:44px;height:44px;border-radius:14px;border:1px solid rgba(212,175,55,.35);background:rgba(255,255,255,.05);color:#f6e3a1;font-size:22px;display:grid;place-items:center;cursor:pointer">→</button>
 <div class="logo">${ICONS.crown}</div>
 <h1>اشترك لتبدأ</h1>
 <p class="sub">أهلاً ${esc(name)}. اشترك لتستخدم مؤشر باقر والروبوت والتحليل.</p>
 ${email ? `<p class="note" style="text-align:center;margin-top:-6px">الحساب: <b dir="ltr">${esc(email)}</b> · <a href="#" id="chg" style="color:var(--gold)">تغيير الاسم أو الإيميل</a></p>` : ""}
 ${plan("pro", "Pro", "4.99 €", ["مؤشر باقر وإشعاراته", "الروبوت السريع بلا حدود", "تحليل المدارس الخمس", "إلغاء في أي وقت"], true)}
 <button class="gbtn" id="pay" style="margin-top:20px">اشترك الآن · 4.99 € شهرياً</button>
 <p class="note" id="payMsg" style="text-align:center">الدفع آمن عبر Stripe بالبطاقة أو Apple Pay${contact ? ` · <a href="${esc(contact)}" target="_blank" rel="noopener" style="color:var(--gold)">تواصل معنا</a>` : ""}</p>
 <p class="note" style="text-align:center">بعد الاشتراك يُفعَّل حسابك فوراً بنفس البريد.</p>
 <button class="lbtn" id="out">تسجيل الخروج</button>
</main>
<script>function bk(e){if(e)e.preventDefault();fetch("/api/auth/logout",{method:"POST",credentials:"same-origin"}).finally(function(){location.replace("/")})}
document.getElementById("out").onclick=bk;document.getElementById("back").onclick=bk;var cg=document.getElementById("chg");if(cg)cg.onclick=bk;
document.getElementById("pay").onclick=function(){var b=this,m=document.getElementById("payMsg");b.disabled=true;b.textContent="جارٍ فتح صفحة الدفع…";
fetch("/api/account/checkout",{method:"POST",credentials:"same-origin"}).then(function(r){return r.json()}).then(function(j){if(j.url){location.href=j.url;return}
b.disabled=false;b.textContent="اشترك الآن · 4.99 € شهرياً";m.textContent=j.error==="payments_off"?"الدفع غير مفعّل بعد · تواصل مع المحلل":"تعذّر فتح الدفع"+(j.detail?" · Stripe: "+j.detail:" · حاول مرة أخرى")}).catch(function(){b.disabled=false;b.textContent="اشترك الآن · 4.99 € شهرياً";m.textContent="تحقق من الإنترنت وحاول مرة أخرى"})};</script>
</body></html>`;
}
