// Sign-in page served by the gate (functions/_middleware.js) to anyone without a verified session.
// Self-contained: inline styles and script, Arabic first with an English switch.
import { head, HERO, ICONS, tile, EMBLEM } from "./ui-theme.js";

export function loginPage() {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
${head("Baqer Sniper · تسجيل الدخول")}
</head>
<body>
${HERO}
<div class="grid-bg" aria-hidden="true"></div>
<button class="lang gls" id="lang" type="button">English</button>
<main class="wrap fade">
  ${EMBLEM}
  <div class="ttl">Baqer Sniper</div>
  <h1 data-t="title">أنشئ حسابك أو سجّل الدخول</h1>
  <p class="sub" data-t="sub">أدخل اسمك وبريدك، وسنرسل لك رمزاً من 6 أرقام لتأكيد الإيميل.</p>
  <div style="text-align:center;margin-top:14px"><span class="badge gls">${ICONS.crown}<span data-t="trial">اشتراك 4.99 € شهرياً · إلغاء في أي وقت</span></span></div>

  <form class="card" id="f1" autocomplete="on" novalidate>
    <label for="name" data-t="name">الاسم</label>
    <input id="name" name="name" autocomplete="name" maxlength="40" required>
    <label for="email" data-t="email">البريد الإلكتروني</label>
    <input id="email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" required>
    <button class="gbtn" id="b1" type="submit" data-t="send">أرسل الرمز</button>
    <p class="msg" id="m1" role="status"></p>
  </form>

  <form class="card fade" id="f2" hidden novalidate>
    <p class="sub" style="margin:0 0 14px"><span data-t="sentTo">أرسلنا الرمز إلى</span> <b id="to" class="n" style="color:var(--gold)"></b></p>
    <p style="margin:0 0 14px;padding:10px 12px;border-radius:12px;background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.25);font-size:13px;line-height:1.6;color:#e9dcc0">📩 <span data-t="spam">إذا لم يصلك الإيميل، تفقّد الرسائل المزعجة (Spam)، ممكن أن يكون هناك.</span></p>
    <label for="code" data-t="code">رمز التأكيد</label>
    <input id="code" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required>
    <button class="gbtn" id="b2" type="submit" data-t="verify">تأكيد ودخول</button>
    <button class="lbtn" id="again" type="button" data-t="again">تغيير البريد أو إعادة الإرسال</button>
    <p class="msg" id="m2" role="status"></p>
  </form>

  <div class="card fade" id="f3" hidden style="text-align:center">
    <div class="logo" style="width:60px;height:60px;border-radius:50%">${ICONS.check}</div>
    <div id="hi" style="font-size:24px;font-weight:800;margin-top:12px"></div>
    <p class="msg ok" data-t="opening">تم تأكيد الإيميل، جارٍ فتح التطبيق...</p>
  </div>

  <div class="card" id="perks" style="padding:8px 18px">
    <div class="feat">${tile("bolt",34,18)}<span data-t="p1">رادار يراقب المؤشرات والذهب كل دقيقة</span></div>
    <div class="feat">${tile("layers",34,18)}<span data-t="p2">تحليل المدارس الخمس في كل صفقة</span></div>
    <div class="feat">${tile("globe",34,18)}<span data-t="p3">اربط حسابك التجريبي أو الحقيقي</span></div>
  </div>
</main>
<script>
(function () {
  var T = {
    ar: { title: "أنشئ حسابك أو سجّل الدخول", sub: "أدخل اسمك وبريدك، وسنرسل لك رمزاً من 6 أرقام لتأكيد الإيميل.", trial: "اشتراك 4.99 € شهرياً · إلغاء في أي وقت", p1: "رادار يراقب المؤشرات والذهب كل دقيقة", p2: "تحليل المدارس الخمس في كل صفقة", p3: "اربط حسابك التجريبي أو الحقيقي", name: "الاسم", email: "البريد الإلكتروني",
      send: "أرسل الرمز", sentTo: "أرسلنا الرمز إلى", code: "رمز التأكيد", verify: "تأكيد ودخول", again: "تغيير البريد أو إعادة الإرسال",
      opening: "تم تأكيد الإيميل، جارٍ فتح التطبيق...", foot: "تحليل تعليمي، ليس نصيحة مالية.", hello: "مرحبا ", sending: "جارٍ الإرسال...", checking: "جارٍ التحقق...",
      e_bad_email: "البريد غير صحيح.", e_bad_name: "اكتب اسمك.", e_not_allowed: "هذا البريد غير مسموح له بالدخول.", e_too_many: "محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة.",
      e_mail_failed: "تعذّر إرسال الإيميل الآن.", e_mail_not_configured: "مفتاح الإيميل غير موجود على الخادم (BREVO_API_KEY).", e_mail_key: "مفتاح Brevo مرفوض: تأكد من نسخه كاملاً وأن صلاحيته تسمح بالإرسال.", e_mail_ip: "Brevo يحظر عنوان الخادم: عطّل Authorized IPs.", e_mail_account: "حساب Brevo غير مفعّل للإرسال بعد.", e_mail_sender: "إيميل المرسل غير مؤكد في Brevo (MAIL_FROM).", e_mail_quota: "انتهى حد الإرسال اليومي في Brevo.", e_setup: "الدخول غير مُعدّ بعد على الخادم.", e_expired: "انتهت صلاحية الرمز، اطلب رمزاً جديداً.", e_bad_code: "الرمز 6 أرقام.",
      e_wrong_code: "الرمز غير صحيح. المحاولات المتبقية: ", e_net: "تعذّر الاتصال، تحقق من الإنترنت.", check: "تحقق من صندوق الوارد والبريد غير المرغوب.", spam: "إذا لم يصلك الإيميل، تفقّد الرسائل المزعجة (Spam)، ممكن أن يكون هناك." },
    en: { title: "Create your account or sign in", sub: "Enter your name and email and we will send you a 6-digit code to verify it.", trial: "4.99 € / month · cancel anytime", p1: "Radar watching indices and gold every minute", p2: "Five-school analysis on every trade", p3: "Link your demo or real account", name: "Name", email: "Email",
      send: "Send code", sentTo: "We sent the code to", code: "Verification code", verify: "Verify and enter", again: "Change email or resend",
      opening: "Email verified, opening the app...", foot: "Educational analysis, not financial advice.", hello: "Welcome ", sending: "Sending...", checking: "Checking...",
      e_bad_email: "That email does not look right.", e_bad_name: "Please enter your name.", e_not_allowed: "This email is not allowed to sign in.", e_too_many: "Too many attempts. Wait a little and try again.",
      e_mail_failed: "The email could not be sent right now.", e_mail_not_configured: "No email key on the server (BREVO_API_KEY).", e_mail_key: "Brevo rejected the key: check it was copied fully and can send emails.", e_mail_ip: "Brevo is blocking the server address: turn off Authorized IPs.", e_mail_account: "The Brevo account is not activated for sending yet.", e_mail_sender: "The sender (MAIL_FROM) is not verified in Brevo.", e_mail_quota: "Brevo daily sending limit reached.", e_setup: "Sign-in is not set up on the server yet.", e_expired: "The code expired. Ask for a new one.", e_bad_code: "The code has 6 digits.",
      e_wrong_code: "Wrong code. Attempts left: ", e_net: "Connection failed. Check your internet.", check: "Check your inbox and spam folder.", spam: "If the email did not arrive, check your Spam folder, it may be there." }
  };
  var lang = "ar";
  try { lang = localStorage.getItem("baqerLang") === "\\"en\\"" ? "en" : "ar"; } catch (e) {}
  function t(k) { return T[lang][k] || k; }
  function $(id) { return document.getElementById(id); }
  function apply() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(function (e) { e.textContent = t(e.getAttribute("data-t")); });
    $("lang").textContent = lang === "ar" ? "English" : "العربية";
  }
  $("lang").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("baqerLang", JSON.stringify(lang)); } catch (e) {} apply(); });
  function say(id, text, cls) { var m = $(id); m.textContent = text || ""; m.className = "msg" + (cls ? " " + cls : ""); }
  function post(url, body) {
    return fetch(url, { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); });
  }
  function errText(j) { var k = "e_" + (j && j.error); return T[lang][k] ? t(k) + (j.error === "wrong_code" ? j.left : "") : t("e_net"); }
  try { var last = JSON.parse(localStorage.getItem("baqerUser") || "null"); if (last) { $("name").value = last.name || ""; $("email").value = last.email || ""; } } catch (e) {}
  $("f1").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = $("name").value.trim(), email = $("email").value.trim();
    if (!name) return say("m1", t("e_bad_name"), "err");
    if (!/^[^\\s@]+@[^\\s@]+\\.[a-z]{2,}$/i.test(email)) return say("m1", t("e_bad_email"), "err");
    $("b1").disabled = true; say("m1", t("sending"));
    post("/api/auth/start", { name: name, email: email }).then(function (j) {
      $("b1").disabled = false;
      if (!j._ok) return say("m1", errText(j), "err");
      say("m1", "");
      $("to").textContent = email; $("f1").hidden = true; $("perks").hidden = true; $("f2").hidden = false; say("m2", t("check"));
      setTimeout(function () { $("code").focus(); }, 50);
    }).catch(function () { $("b1").disabled = false; say("m1", t("e_net"), "err"); });
  });
  $("code").addEventListener("input", function () {
    this.value = this.value.replace(/\\D/g, "").slice(0, 6);
    if (this.value.length === 6) $("f2").requestSubmit ? $("f2").requestSubmit() : $("b2").click();
  });
  $("f2").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var code = $("code").value.replace(/\\D/g, "");
    if (code.length !== 6) return say("m2", t("e_bad_code"), "err");
    if ($("b2").disabled) return;
    $("b2").disabled = true; say("m2", t("checking"));
    post("/api/auth/verify", { code: code }).then(function (j) {
      $("b2").disabled = false;
      if (!j._ok) { $("code").value = ""; return say("m2", errText(j), "err"); }
      try { localStorage.setItem("baqerUser", JSON.stringify({ name: j.name, email: j.email, owner: !!j.owner, verified: true })); } catch (e) {}
      $("f2").hidden = true; $("perks").hidden = true; $("f3").hidden = false; $("hi").textContent = t("hello") + j.name;
      setTimeout(function () { location.replace("/"); }, 1200);
    }).catch(function () { $("b2").disabled = false; say("m2", t("e_net"), "err"); });
  });
  $("again").addEventListener("click", function () { $("f2").hidden = true; $("f1").hidden = false; $("perks").hidden = false; $("code").value = ""; say("m2", ""); });
  apply();
})();
</script>
</body>
</html>`;
}

export function setupPage() {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Baqer Sniper</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07080a;color:#f2f4f7;font-family:Tahoma,Arial,sans-serif;padding:16px;text-align:center}
b{color:#c8ff3d;letter-spacing:.3em;font-size:13px}p{color:#8a919e;line-height:1.8;max-width:420px}code{color:#e4ff9a}</style></head>
<body><div><b>BAQER SNIPER</b><h1>التطبيق مغلق مؤقتاً</h1><p>الدخول بتأكيد الإيميل يحتاج إعداداً على الخادم: أضف <code>AUTH_SECRET</code> و<code>RESEND_API_KEY</code> و<code>MAIL_FROM</code> في إعدادات Cloudflare Pages ثم أعد النشر.</p>
<p>Sign-in is not configured yet. Add AUTH_SECRET, RESEND_API_KEY and MAIL_FROM in Cloudflare Pages settings, then redeploy.</p></div></body></html>`;
}
