// Gold test trade: the app sends one small gold trade to the linked MT5 account, through the same lot code as
// auto-trading, so the customer can check the lot before real trades. Shown on the account link page.
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER}=app; if(!VIEWS.link) return;
  const T = window.__mtTest = window.__mtTest || { busy:false, msg:'' };
  const card = ()=>`<div class="rb-card" id="mtTestCard"><h3>صفقة تجريبية على الذهب</h3>
    <p class="rb-note">يرسل التطبيق صفقة شراء ذهب واحدة لحسابك في MT5، بنفس طريقة التداول التلقائي: الوقف والهدف 5$ عن السعر، والمخاطرة نفس مخاطرة التداول التلقائي عندك. تتأكد منها من اللوت قبل الصفقات الحقيقية.</p>
    <button class="btn" id="mtTestBtn" ${T.busy?'disabled':''} style="width:100%;margin-top:8px">${T.busy?'جاري الإرسال…':'أرسل صفقة تجريبية'}</button>
    ${T.msg?`<p class="rb-note" style="margin-top:8px;white-space:pre-line">${T.msg}</p>`:''}</div>`;
  const ERR={no_mt_account:'لا يوجد حساب MT5 مربوط', ea_offline:'الـ EA غير متصل الآن', no_price:'تعذّر جلب سعر الذهب', min_lot_risk:'أصغر لوت (0.01) يخاطر أكثر من مبلغك، فلم تُفتح الصفقة', no_symbol:'الذهب غير متاح عند الوسيط', trade_rejected:'الوسيط رفض الصفقة', day_limit:'وصلت حد الخسارة اليومي', signed_out:'سجّل الدخول أولاً', no_broker_price:'الوسيط لم يرسل سعر الذهب الآن (الحساب غير متصل أو السوق مغلق)، جرّب بعد دقيقة', levels_passed:'سعر الوسيط تحرّك عن سعر الإرسال، جرّب مرة ثانية', no_tick_value:'الوسيط لم يعطِ قيمة الذهب، لم تُفتح الصفقة'};
  VIEWS.link = (function(prev){ return function(){ const h=prev.apply(this, arguments), M=window.__rx&&window.__rx.MT; return M&&M.st&&M.st.connected ? h+card() : h; }; })(VIEWS.link);   // only with a connected MT5 account
  AFTER.link = (function(prev){ return function(){ if(prev) prev.apply(this, arguments); const b=document.getElementById('mtTestBtn'); if(!b) return;
    b.onclick = async ()=>{ if(T.busy) return;
      if(!confirm('سيفتح التطبيق صفقة شراء ذهب حقيقية على حسابك في MT5 (الوقف والهدف 5$). متابعة؟')) return;
      T.busy=true; T.msg=''; app.render();
      try{ const r=await fetch('/api/trade/ea',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({test:'XAU'})}); const j=await r.json();
        if(!r.ok){ const D={TRADE_RETCODE_MARKET_CLOSED:'السوق مغلق عند الوسيط', TRADE_RETCODE_CLIENT_DISABLES_AT:'التداول الآلي مقفل بالحساب', TRADE_RETCODE_TRADE_DISABLED:'التداول على الذهب مقفل بهذا الحساب', TRADE_RETCODE_INVALID_STOPS:'الوسيط رفض مكان الوقف أو الهدف', TRADE_RETCODE_INVALID_VOLUME:'الوسيط رفض اللوت', TRADE_RETCODE_NO_MONEY:'الرصيد لا يكفي', TRADE_RETCODE_INVALID_FILL:'نوع التنفيذ غير مقبول عند الوسيط', TRADE_RETCODE_INVALID:'طلب غير مقبول عند الوسيط'};
          T.msg='❌ '+(ERR[j.error]||j.error||'خطأ')+(j.minRisk?` (أقل مخاطرة ممكنة: ${j.minRisk}$)`:'')+(j.detail?`\n${D[j.detail]||''}\n${j.detail}${j.code?' ('+j.code+')':''}`:'')+(j.volume?`\nاللوت: ${j.volume} · ${j.sym||''} @${j.price||''}`:''); }
        else if(j.queued) T.msg=`✅ أُرسلت للـ EA. المخاطرة المطلوبة: ${j.riskAsked}$\nالـ EA يحسب اللوت بنفسه؛ شوف اللوت في MT5 والتقرير هنا خلال ثوانٍ.`;
        else T.msg=`✅ فُتحت الصفقة\nاللوت: ${j.volume}\nالسعر: ${j.price}\nالمخاطرة المطلوبة: ${j.riskAsked}$ · المخاطرة الحقيقية: ${j.riskUsd}$`;
      }catch(e){ T.msg='❌ خطأ في الاتصال'; }
      T.busy=false; app.render(); };
  }; })(AFTER.link);
});
