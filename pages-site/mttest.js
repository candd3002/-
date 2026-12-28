/* ===== التداول التلقائي · MT5 =====
   Own page (#mt5) in the same glass design as تداول استثمار: on/off switch, the lot every trade opens with
   (or by the dollar risk), the daily loss limit, a gold test trade and the last broker reports.
   Everything is saved on the server (account autoEa) and read back from it, so the page always shows what runs. */
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER,ROUTES,S,render}=app;
const T = window.__mtTest = window.__mtTest || { busy:false, save:false, msg:'', amsg:'', st:null, at:0 };
const LOTS=[0.01,0.02,0.03,0.05,0.1,0.2,0.3,0.5,1], DAYS=[20,30,50,70,100,150,200,300,500];
const e=v=>String(v==null?'':v).replace(/[<>&"]/g,'');
const f2=v=>v==null||isNaN(v)?'—':(+v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const I={
 power:'<svg viewBox="0 0 24 24"><path d="M12 3v8"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0"/></svg>',
 layers:'<svg viewBox="0 0 24 24"><path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4M4 16.5l8 4 8-4"/></svg>',
 shield:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
 flask:'<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg>',
 list:'<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
 link:'<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 bot:'<svg viewBox="0 0 64 64" width="44" height="44"><defs><linearGradient id="mtl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a1,#ffe7a3)"/><stop offset=".5" style="stop-color:var(--a2,#f0b941)"/><stop offset="1" style="stop-color:var(--a3,#b9771b)"/></linearGradient></defs><rect x="12" y="20" width="40" height="30" rx="10" fill="url(#mtl)"/><path d="M32 8v8" style="stroke:var(--a2,#f0c75e)" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="7" r="3" style="fill:var(--a2,#f0c75e)"/><circle cx="24" cy="34" r="4" fill="#1a1306"/><circle cx="40" cy="34" r="4" fill="#1a1306"/><path d="M25 43h14" stroke="#1a1306" stroke-width="3" stroke-linecap="round"/></svg>'
};
const ERR={no_mt_account:'لا يوجد حساب MT5 مربوط', ea_offline:'الـ EA غير متصل الآن', no_price:'تعذّر جلب سعر الذهب', no_broker_price:'الوسيط لم يرسل سعر الذهب الآن، جرّب بعد دقيقة',
  min_lot_risk:'أصغر لوت يخاطر أكثر من مبلغك، فلم تُفتح الصفقة', no_symbol:'الذهب غير متاح عند الوسيط', trade_rejected:'الوسيط رفض الصفقة', day_limit:'وصلت حد الخسارة اليومي',
  signed_out:'سجّل الدخول أولاً', levels_passed:'السعر تحرّك عن الوقف أو الهدف، جرّب مرة ثانية', no_tick_value:'الوسيط لم يعطِ قيمة الذهب', server_error:'خطأ في السيرفر', bad_request:'طلب غير صحيح'};
const RC={TRADE_RETCODE_MARKET_CLOSED:'السوق مغلق عند الوسيط', TRADE_RETCODE_CLIENT_DISABLES_AT:'التداول الآلي مقفل بالحساب', TRADE_RETCODE_TRADE_DISABLED:'التداول على الذهب مقفل بهذا الحساب',
  TRADE_RETCODE_INVALID_STOPS:'الوسيط رفض مكان الوقف أو الهدف', TRADE_RETCODE_INVALID_VOLUME:'الوسيط رفض اللوت', TRADE_RETCODE_NO_MONEY:'الرصيد لا يكفي', TRADE_RETCODE_INVALID_FILL:'نوع التنفيذ غير مقبول عند الوسيط'};
// a broker report in plain Arabic: which trade, and why it did not open
const PAIR={XAU:'الذهب',XAG:'الفضة',BTC:'البيتكوين',EUR:'اليورو',GBP:'الباوند',US30:'الداو',DJ:'الداو',US500:'إس آند بي',SPX:'إس آند بي',USTEC:'الناسداك',US100:'الناسداك',NAS:'الناسداك'};
const WHY=[[/broker link down|It seems like you are try|not connected/i,m=>'اتصال حسابك بالوسيط انقطع لحظة'],[/day limit (\d+)\$ > ([\d.]+)\$/,m=>`خسارتها الممكنة توصلك ${m[1]}$ باليوم، وحدك ${m[2]}$`],[/min lot risk (\d+)\$ > ([\d.]+)\$/,m=>`أصغر لوت يخاطر ${m[1]}$، ومبلغك ${m[2]}$`],[/day_budget/,()=>'ما بقى مجال بحد الخسارة اليومي'],[/daily_lock/,()=>'وصلت حد الخسارة اليومي'],[/: late/,()=>'وصلت للحساب متأخرة، فما انفتحت'],
  [/no price from broker/,()=>'الوسيط ما أعطى سعر وقتها'],[/symbol not offered/,()=>'الوسيط ما عنده هذا الزوج'],[/price already past/,()=>'السعر عبر الوقف أو الهدف قبل الفتح'],[/no tick value/,()=>'الوسيط ما أعطى قيمة الحركة'],[/no stop on broker/,()=>'الوسيط ما قبل الوقف، فانسدت للأمان'],[/no stop\/target/,()=>'الصفقة بدون وقف أو هدف'],[/smallest lot over/,()=>'أصغر لوت يخاطر أكثر من المسموح']];
const repTx=r=>{ const s=String(r.msg||''), k=Object.keys(PAIR).find(x=>s.toUpperCase().includes(x)), side=/BUY/.test(s)?'شراء ':/SELL/.test(s)?'بيع ':''; if(!k) return ''; const n=side+PAIR[k];
  const lim=/LIMIT|BUYL|SELLL/.test(s), at=(s.match(/@([\d.]+)/)||[])[1];
  if(r.ok) return /auto cancel/i.test(s)?`انلغى أمر ${PAIR[k]} المعلّق: السعر ما وصل للدخول`:/close/i.test(s)?'انسدت صفقة '+PAIR[k]:/auto stop/.test(s)?'تحرك وقف '+PAIR[k]:side?(lim?`أمر معلّق: ${n}${at?' عند '+at:''}`:'انفتحت صفقة '+n):''; const w=WHY.map(([re,f])=>{ const m=s.match(re); return m&&f(m); }).find(Boolean)||RC[(s.match(/TRADE_RETCODE_\w+/)||[])[0]]; const re=/retrying/.test(s)?'، والتطبيق يعيد المحاولة':/gave up/.test(s)?'، وما نجحت الإعادة':'';
  if(/^(CLOSE|CANCEL|MOD)/.test(s)){ const d={C:'ما انسدت صفقة ',N:'ما انلغى أمر ',M:'ما تحرك وقف '}[s[0]==='M'?'M':s[1]==='A'?'N':'C']; return d+PAIR[k]+': '+(w||'الوسيط رفض الطلب')+(re||''); }
  return w?`${lim?'ما وصل أمر':'ما انفتحت صفقة'} ${n}: ${w}${re}`:re?`ما انفتحت صفقة ${n}: الوسيط رفض الطلب`:''; };
const repAt=t=>{ const d=new Date(t), h=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}); return d.toDateString()===new Date().toDateString()?h:d.getDate()+'/'+(d.getMonth()+1)+' '+h; };
const mt=()=>window.__rx&&window.__rx.MT;
const ST=()=>T.st||(mt()&&mt().st)||null;
async function call(body){ const r=await fetch('/api/trade/ea',body?{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{credentials:'same-origin',cache:'no-store'});
  const tx=await r.text(); let j; try{ j=JSON.parse(tx); }catch(x){ j={error:'HTTP '+r.status}; } if(!r.ok) throw j; return j; }
async function load(){ try{ const j=await call(); T.st=j; T.at=Date.now(); if(mt()) mt().st=j; }catch(x){ T.st=T.st||{error:x&&x.error}; } if(S.route==='mt5') render(); }
const errTx=j=>(ERR[j&&j.error]||(j&&j.error)||'خطأ')+(j&&j.detail?' · '+(RC[j.detail]||j.detail):'');
async function saveAuto(ch){ const st=ST(); if(!st) return; const A=Object.assign({}, st.autoEa||{}, ch);
  T.save=true; T.amsg=''; render();
  try{ const j=await call({autoEa:{on:!!A.on, risk:A.risk||1, dayUsd:A.dayUsd||70, riskUsd:A.riskUsd||0, lot:+A.lot||0}});
    st.autoEa=j.autoEa; T.amsg='ok'; await load(); }
  catch(j){ T.amsg='❌ لم يُحفظ: '+errTx(j); }
  T.save=false; render(); }
async function testTrade(){ if(T.busy) return; const A=(ST()&&ST().autoEa)||{}, lot=+A.lot||0;
  if(!confirm(`سيفتح التطبيق صفقة شراء ذهب حقيقية على حسابك (${lot?lot+' لوت':'حسب المخاطرة'}، الوقف والهدف 5$). متابعة؟`)) return;
  T.busy=true; T.msg=''; render();
  try{ const j=await call({test:'XAU'});
    T.msg=j.queued?`<b class="ok">أُرسلت للـ EA</b><span>شوف اللوت في MT5 والتقرير تحت خلال ثوانٍ.</span>`
      :`<b class="ok">فُتحت الصفقة</b><div class="mt-kv"><div><small>اللوت</small><b class="num">${e(j.volume)}</b></div><div><small>السعر</small><b class="num">${f2(j.price)}</b></div><div><small>الخسارة عند الوقف</small><b class="num">${f2(j.riskUsd)}$</b></div></div>`; }
  catch(j){ T.msg=`<b class="no">لم تُفتح</b><span>${e(errTx(j))}${j&&j.volume?` · اللوت ${e(j.volume)}`:''}</span>`; }
  T.busy=false; load(); render(); }

VIEWS.mt5=function(){ const st=ST();
  const head=(sub,live)=>`<div class="ax-g ax-hero mt-hero"><div class="ax-ht"><span class="ax-logo">${I.bot}</span><div class="ax-tt"><b>التداول التلقائي</b><small>${live?'<i class="ax-live"></i>':'<i class="mt-off"></i>'}${sub}</small></div>`;
  if(!st) return `<section class="ax"><span class="ax-bl a"></span><span class="ax-bl b"></span>${head('MT5',false)}</div><div class="ax-load"><i></i><i></i><i></i></div></div></section>`;
  if(!st.connected) return `<section class="ax"><span class="ax-bl a"></span><span class="ax-bl b"></span>${head('MT5 · غير متصل',false)}</div><p class="mt-p">${st.error==='no_mt_account'||st.error?'اربط حساب MT5 أولاً.':'الحساب يتصل الآن، انتظر دقيقة.'}</p><a class="mt-btn" href="#link">${I.link}<span>ربط الحساب</span></a></div></section>`;
  const A=st.autoEa||{}, on=!!A.on, lot=+A.lot||0, hb=st.hb||{}, day=A.today||A.dayUsd||70;
  const lossAt5 = lot ? Math.round(lot*100*5) : null;
  const reps=(st.reports||[]).slice(0,20).map(r=>{ const t=repTx(r); return `<div class="mt-rep ${r.ok?'ok':'no'}"><i></i><span class="${t?'ar':''}" dir="${t?'rtl':'ltr'}">${e(t||r.msg)}</span><small class="num">${repAt(r.t)}</small></div>`; }).join('');
  return `<section class="ax"><span class="ax-bl a"></span><span class="ax-bl b"></span><span class="ax-bl c"></span>
   ${head((st.demo?'DEMO':'REAL')+' · '+(st.cloud?'ربط سحابي':'EA'),true)}
     <div class="ax-px"><b class="num">${f2(hb.eq!=null?hb.eq:hb.bal)}</b><small class="b" dir="ltr">${e(hb.cur||'USD')} · equity</small></div></div>
     <div class="mt-kv mt-hk"><div><small>الرصيد</small><b class="num">${f2(hb.bal)}</b></div><div><small>صفقات مفتوحة</small><b class="num">${hb.pos!=null?hb.pos:'—'}</b></div><div><small>حد الخسارة اليومي</small><b class="num">${day}$</b></div></div></div>

   <div class="ax-g mt-sw ${on?'on':''}"><div class="mt-swi">${I.power}</div><div class="mt-swt"><b>${on?'التداول التلقائي يعمل':'التداول التلقائي متوقف'}</b><small>${on?'كل صفقات التطبيق تنفتح على حسابك':'لا تُفتح أي صفقة تلقائية'}</small></div>
     <button class="mt-tg ${on?'on':''}" data-mtauto="${on?0:1}" ${T.save?'disabled':''} aria-label="تشغيل/إيقاف"><i></i></button></div>

   <div class="ax-sec"><h4>${I.layers}<span>اللوت لكل صفقة</span></h4>
     <div class="ax-g mt-card"><div class="mt-lots">${LOTS.map(v=>`<button class="mt-lot num ${lot===v?'on':''}" data-mtlot="${v}" ${T.save?'disabled':''}>${v}</button>`).join('')}</div>
       <button class="mt-risk ${lot?'':'on'}" data-mtlot="0" ${T.save?'disabled':''}>حسب المخاطرة · ${A.riskUsd||23}$ لكل صفقة</button>
       <p class="mt-p">${lot?`كل الصفقات تنفتح على <b class="num">${lot}</b> لوت بالضبط. على الذهب وقف 5$ = خسارة حوالي <b class="num">${lossAt5}$</b>.`:'اللوت يُحسب لكل صفقة من مبلغ المخاطرة.'}</p></div></div>

   <div class="ax-sec"><h4>${I.shield}<span>حد الخسارة اليومي</span></h4>
     <div class="ax-g mt-card"><div class="mt-lots">${DAYS.map(v=>`<button class="mt-lot num ${(+A.dayUsd||70)===v?'on':''}" data-mtday="${v}" ${T.save?'disabled':''}>${v}$</button>`).join('')}</div>
       <p class="mt-p">إذا خسرت <b class="num">${day}$</b> باليوم يتوقف فتح الصفقات لباقي اليوم، وأي صفقة تخليك تعبره ما تنفتح.${(+A.dayUsd||70)>day?` الحد الجديد <b class="num">${A.dayUsd}$</b> يبدأ من باچر (الرفع ما يطبق نفس اليوم).`:''}</p></div></div>
   ${T.save?`<div class="mt-msg">⏳ جاري الحفظ…</div>`:T.amsg==='ok'?`<div class="mt-msg ok">✓ حُفظ على السيرفر</div>`:T.amsg?`<div class="mt-msg no">${e(T.amsg)}</div>`:''}

   <div class="ax-sec"><h4>${I.flask}<span>صفقة تجريبية على الذهب</span></h4>
     <div class="ax-g mt-card"><p class="mt-p">شراء ذهب واحد، الوقف والهدف 5$، وبنفس اللوت أو المخاطرة اللي فوق.</p>
       <button class="mt-btn" id="mtTestBtn" ${T.busy?'disabled':''}>${I.flask}<span>${T.busy?'جاري الإرسال…':'أرسل صفقة تجريبية'}</span></button>
       ${T.msg?`<div class="mt-res">${T.msg}</div>`:''}</div></div>

   ${reps?`<div class="ax-sec"><h4>${I.list}<span>الصفقات على حسابك</span></h4><div class="ax-g mt-card">${reps}</div></div>`:''}
   <p class="ax-note">التداول فيه مخاطرة، والنتائج السابقة ما تضمن الربح.</p></section>`; };
AFTER.mt5=function(){ const v=document.getElementById('view')||document;
  v.querySelectorAll('[data-mtauto]').forEach(x=>x.onclick=()=>{ const on=x.dataset.mtauto==='1'; if(on && !confirm('سيفتح التداول التلقائي صفقات حقيقية على حسابك في MT5. متابعة؟')) return; saveAuto({on}); });
  v.querySelectorAll('[data-mtlot]').forEach(x=>x.onclick=()=>{ const n=+x.dataset.mtlot; if(n>=0.2 && !confirm(`لوت ${n} على الذهب: كل 1$ حركة = ${Math.round(n*100)}$ ربح أو خسارة. متابعة؟`)) return; saveAuto({lot:n}); });
  v.querySelectorAll('[data-mtday]').forEach(x=>x.onclick=()=>{ const n=+x.dataset.mtday, A=(ST()&&ST().autoEa)||{}; saveAuto({dayUsd:n, riskUsd:Math.min(+A.riskUsd||23, n)}); });
  const b=document.getElementById('mtTestBtn'); if(b) b.onclick=testTrade;
  if(!T.st||Date.now()-T.at>15000) load(); };
setInterval(()=>{ if(!document.hidden&&S.route==='mt5') load(); },20000);
ROUTES.push({id:'mt5',name:'التداول التلقائي',icon:'',hidden:true});

// entry: a tile on the account page and on the home screen
const tile=`<a class="hm-tile" href="#mt5"><span class="hm-ic" style="display:grid;place-items:center;background:none">${I.bot.replace('width="44" height="44"','width="48" height="48"')}</span><span class="hm-tx"><b>التداول التلقائي</b><small>MT5 · تشغيل، لوت، صفقة تجريبية</small></span></a>`;
VIEWS.link=(function(prev){ return function(){ const h=prev.apply(this, arguments); return h+`<div style="margin-top:14px">${tile}</div>`; }; })(VIEWS.link);
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', tile+'<a class="hm-tile"') : h; }; })(VIEWS.home);

const css=document.createElement('style'); css.textContent=`
.mt-hero{padding-bottom:12px}.mt-off{width:7px;height:7px;border-radius:50%;background:#6b5d3e}
.mt-kv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}.mt-kv>div{padding:9px 8px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(var(--axr,240,199,94),.1);text-align:center}
.mt-kv small{display:block;font-size:10.5px;color:var(--mu)}.mt-kv b{display:block;margin-top:3px;font:800 14px Inter,Arial,sans-serif;color:var(--tx)}
.mt-sw{display:flex;align-items:center;gap:12px;padding:14px}.mt-swi{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.04);color:var(--mu);transition:.3s}
.mt-swi svg{width:24px;height:24px}.mt-sw.on .mt-swi{background:rgba(52,211,153,.14);color:var(--up);box-shadow:0 0 18px rgba(52,211,153,.25)}
.mt-swt{flex:1}.mt-swt b{display:block;font-size:15px;color:var(--tx)}.mt-swt small{font-size:11.5px;color:var(--mu)}
.mt-tg{position:relative;width:58px;height:32px;border-radius:20px;border:1px solid rgba(var(--axr,240,199,94),.25);background:#14100a;cursor:pointer;transition:.3s;flex:none}
.mt-tg i{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;background:#6b5d3e;transition:.3s}
.mt-tg.on{background:linear-gradient(90deg,#b9771b,#f0c75e)}.mt-tg.on i{right:29px;background:#fff8e1;box-shadow:0 2px 8px rgba(0,0,0,.4)}.mt-tg:disabled{opacity:.5}
.ax-sec h4{display:flex;align-items:center;gap:8px;margin:6px 6px 8px;font-size:14px;color:var(--tx)}.ax-sec h4 svg{width:18px;height:18px;color:var(--cy)}
.mt-card{padding:14px}.mt-row{display:flex;gap:10px;align-items:center}.mt-row svg{width:22px;height:22px;flex:none;color:var(--cy)}
.mt-lots{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.mt-lot{padding:11px 0;border-radius:13px;border:1px solid rgba(var(--axr,240,199,94),.16);background:rgba(0,0,0,.3);color:var(--tx);font:800 14px Inter,Arial,sans-serif;cursor:pointer;transition:.2s}
.mt-lot.on,.mt-risk.on{background:var(--ax-gold,linear-gradient(135deg,#ffe7a3,#f0b941 55%,#b9771b));color:#1a1306;border-color:transparent;box-shadow:0 6px 18px rgba(var(--axr,240,185,65),.35)}
.mt-risk{width:100%;margin-top:8px;padding:11px;border-radius:13px;border:1px solid rgba(var(--axr,240,199,94),.16);background:rgba(0,0,0,.3);color:var(--tx);font-weight:700;cursor:pointer}
.mt-p{margin:10px 2px 0;font-size:12.5px;line-height:1.8;color:#cdbf9a}.mt-row .mt-p{margin:0}.mt-p b{color:var(--cy)}
.mt-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;padding:14px;border:0;border-radius:16px;background:var(--ax-gold,linear-gradient(135deg,#ffe7a3,#f0b941 55%,#b9771b));color:#1a1306;font-weight:800;font-size:15px;cursor:pointer;text-decoration:none;box-shadow:0 8px 22px rgba(var(--axr,240,185,65),.3)}
.mt-btn svg{width:20px;height:20px}.mt-btn:disabled{opacity:.6}
.mt-res{margin-top:12px;padding:12px;border-radius:14px;background:rgba(0,0,0,.3);display:grid;gap:6px;font-size:12.5px;color:#cdbf9a}.mt-res .ok{color:var(--up)}.mt-res .no{color:var(--dn)}.mt-res .mt-kv{margin-top:4px}
.mt-msg{margin:0 6px;padding:10px 12px;border-radius:12px;font-size:12.5px;background:rgba(var(--axr,240,199,94),.08);color:#cdbf9a}.mt-msg.ok{color:var(--up);background:rgba(52,211,153,.1)}.mt-msg.no{color:var(--dn);background:rgba(251,113,133,.1)}
.mt-rep{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(var(--axr,240,199,94),.07);font-size:11.5px;color:#cdbf9a}.mt-rep:last-child{border:0}
.mt-rep i{width:7px;height:7px;border-radius:50%;flex:none;background:var(--up)}.mt-rep.no i{background:var(--dn)}.mt-rep span{flex:1;font-family:Inter,Arial,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mt-rep .ar{font-family:inherit;white-space:normal;line-height:1.7;text-align:right}.mt-rep small{color:var(--mu)}
`; document.head.appendChild(css);
});
