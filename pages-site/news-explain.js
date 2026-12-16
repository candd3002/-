/* Plain-language news explainer: what the release is, what it moves, and what a higher or lower result
   usually means for the dollar and gold. Shared by the app (agenda) and the alert worker (notifications). */
(function (root) {
  // [pattern, Arabic name, what it is, effect of a HIGHER result on the country's currency: 1 stronger, -1 weaker, 0 depends on tone]
  const T = [
    [/adp/i, "وظائف القطاع الخاص (ADP)", "تقدير لوظائف الشركات الخاصة قبل تقرير الوظائف الرسمي.", 1],
    [/non.?farm|nfp/i, "الوظائف الأمريكية الجديدة", "كم وظيفة جديدة انخلقت بأمريكا خلال الشهر. أقوى خبر بالشهر للذهب.", 1],
    [/unemployment claims|jobless claims|initial claims/i, "طلبات إعانة البطالة", "كم شخص طلب إعانة بطالة هذا الأسبوع. الرقم العالي يعني سوق عمل ضعيف.", -1],
    [/unemployment rate/i, "نسبة البطالة", "نسبة الناس اللي ما عندهم شغل. ارتفاعها يعني اقتصاد أضعف.", -1],
    [/jolts|job openings/i, "الوظائف الشاغرة", "عدد الوظائف المعروضة وما انملت بعد.", 1],
    [/employment change/i, "التغير في عدد الوظائف", "كم وظيفة زادت أو نقصت خلال الفترة.", 1],
    [/earnings|wage/i, "متوسط الأجور", "كم زادت رواتب الناس. الزيادة الكبيرة ترفع التضخم.", 1],
    [/core pce|pce price/i, "تضخم الإنفاق الشخصي (PCE)", "مقياس التضخم اللي يعتمد عليه البنك الفيدرالي أكثر شي.", 1],
    [/core cpi|cpi|consumer price|inflation rate|hicp/i, "التضخم (أسعار المستهلك)", "كم ارتفعت أسعار السلع والخدمات على الناس. التضخم العالي يخلي البنك يرفع الفائدة.", 1],
    [/ppi|producer price/i, "أسعار المنتجين", "كم ارتفعت تكاليف الشركات. غالباً تسبق التضخم.", 1],
    [/fomc minutes|meeting minutes|mpc minutes/i, "محضر اجتماع البنك المركزي", "تفاصيل نقاش أعضاء البنك بالاجتماع الماضي حول الفائدة.", 0],
    [/federal funds rate|interest rate decision|rate decision|cash rate|bank rate|refinancing rate|deposit facility|official bank rate|policy rate/i, "قرار الفائدة", "البنك المركزي يقرر سعر الفائدة. رفعها يقوّي العملة، وتخفيضها يضعّفها.", 1],
    [/fomc statement|monetary policy statement|press conference|policy report/i, "بيان البنك المركزي", "كلام البنك عن الاقتصاد وخطته القادمة للفائدة.", 0],
    [/speaks|speech|testif|chair|governor|president/i, "خطاب مسؤول في البنك المركزي", "كلمة لمسؤول كبير. إذا لمّح لرفع الفائدة العملة تقوى، وإذا لمّح لتخفيضها تضعف.", 0],
    [/gdp/i, "النمو الاقتصادي (GDP)", "حجم الاقتصاد وسرعة نموه.", 1],
    [/retail sales/i, "مبيعات التجزئة", "كم صرف الناس بالمحلات. يبيّن قوة الاستهلاك.", 1],
    [/manufacturing pmi|ism manufacturing/i, "نشاط المصانع (PMI)", "استطلاع لمدراء المصانع. فوق 50 يعني توسع، وتحت 50 انكماش.", 1],
    [/services pmi|ism services|non.?manufacturing/i, "نشاط الخدمات (PMI)", "استطلاع لشركات الخدمات. فوق 50 يعني توسع.", 1],
    [/pmi/i, "مؤشر النشاط (PMI)", "استطلاع لمدراء الشركات. فوق 50 يعني توسع.", 1],
    [/empire state|philly fed|philadelphia fed/i, "نشاط المصانع الإقليمي", "استطلاع لمصانع منطقة أمريكية.", 1],
    [/consumer confidence|consumer sentiment|sentiment|zew|ifo/i, "ثقة المستهلك والمستثمرين", "شكد الناس أو المستثمرين متفائلين بالاقتصاد.", 1],
    [/durable goods/i, "طلبيات السلع المعمرة", "طلبات شراء سلع تعيش طويلاً مثل السيارات والمكائن.", 1],
    [/industrial production/i, "الإنتاج الصناعي", "كم أنتجت المصانع والمناجم.", 1],
    [/housing|home sales|building permits|housing starts|pending home/i, "بيانات العقارات", "بيع وبناء البيوت. تأثيرها عادة صغير.", 1],
    [/trade balance|current account/i, "الميزان التجاري", "الفرق بين الصادرات والواردات.", 1],
    [/crude oil|oil inventories/i, "مخزونات النفط", "كم زاد أو نقص النفط المخزّن بأمريكا. يأثر على النفط أكثر من الذهب.", 0],
    [/loans|lending|money supply/i, "القروض والسيولة", "كم أقرضت البنوك. تبيّن نشاط الاقتصاد.", 1],
    [/summit|election|vote|budget/i, "حدث سياسي", "اجتماع أو حدث سياسي ممكن يحرّك الأسواق حسب النتائج.", 0]
  ];
  const CUR = { USD: "الدولار الأمريكي", EUR: "اليورو", GBP: "الجنيه الإسترليني", JPY: "الين الياباني", CNY: "الاقتصاد الصيني", CAD: "الدولار الكندي", AUD: "الدولار الأسترالي", NZD: "الدولار النيوزيلندي", CHF: "الفرنك السويسري" };
  const COUNTRY = { USD: "أمريكا", EUR: "منطقة اليورو", GBP: "بريطانيا", JPY: "اليابان", CNY: "الصين", CAD: "كندا", AUD: "أستراليا", NZD: "نيوزيلندا", CHF: "سويسرا", ALL: "عالمي" };
  function find(e) { const t = String(e && (e.title || e.n) || ""); for (const r of T) if (r[0].test(t)) return r; return null; }
  function num(v) { const x = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return isFinite(x) ? x : null; }
  // What the release moves
  function affects(cur) {
    if (cur === "USD") return "الذهب، الدولار، والمؤشرات الأمريكية (US30 · US500 · US100)";
    if (cur === "EUR") return "اليورو (EUR/USD)، والذهب بشكل أخف";
    if (cur === "GBP") return "الباوند (GBP/USD)";
    if (cur === "CNY") return "الذهب والمعادن (الصين أكبر مشتري للذهب)";
    if (cur === "ALL") return "كل الأسواق";
    return CUR[cur] || cur;
  }
  // What a result usually does: s = +1 the currency gets stronger, -1 weaker
  function impact(cur, s) {
    if (cur === "USD") return s > 0 ? "الدولار يقوى ← الذهب ينزل غالباً" : "الدولار يضعف ← الذهب يصعد غالباً";
    if (cur === "EUR") return s > 0 ? "اليورو يقوى ← EUR/USD يصعد، والذهب يصعد قليلاً" : "اليورو يضعف ← EUR/USD ينزل";
    if (cur === "GBP") return s > 0 ? "الباوند يقوى ← GBP/USD يصعد" : "الباوند يضعف ← GBP/USD ينزل";
    if (cur === "CNY") return s > 0 ? "اقتصاد الصين أقوى ← طلب أكثر على الذهب" : "اقتصاد الصين أضعف ← طلب أقل على الذهب";
    return s > 0 ? (CUR[cur] || cur) + " يقوى" : (CUR[cur] || cur) + " يضعف";
  }
  function explain(e) {
    const r = find(e), cur = e.cur || "", dir = r ? r[3] : 1;
    const o = { name: r ? r[1] : String(e.title || e.n || ""), what: r ? r[2] : "خبر اقتصادي عن " + (COUNTRY[cur] || cur) + ".", country: COUNTRY[cur] || cur, affects: affects(cur) };
    o.higher = dir ? "إذا طلع أعلى من المتوقع: " + impact(cur, dir) : "يتحرك السوق حسب نبرة الكلام: لهجة متشددة (فائدة أعلى) " + impact(cur, 1) + "، ولهجة لينة " + impact(cur, -1) + ".";
    o.lower = dir ? "إذا طلع أقل من المتوقع: " + impact(cur, -dir) : "";
    const a = num(e.actual), f = num(e.forecast != null && e.forecast !== "—" ? e.forecast : e.previous);
    if (a != null && f != null && dir) {
      if (a === f) o.result = "النتيجة مثل المتوقع ← تأثير محدود غالباً";
      else { const s = (a > f ? 1 : -1) * dir; o.result = "النتيجة " + (a > f ? "أعلى" : "أقل") + " من المتوقع ← " + impact(cur, s); }
    }
    return o;
  }
  const api = { explain: explain, affects: affects };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NEWSX = api;
})(typeof self !== "undefined" ? self : this);
