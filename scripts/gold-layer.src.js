/* ===== GOLD v3 LAYER: settings, language, app colour, motion, gold nav (built from the approved v3 design) ===== */
const GI = __GI__;
function gic(n, size, sw){ const d=GI[n]; if(!d) return ''; size=size||22; return `<svg class="gi" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${d[0]}" fill="currentColor" opacity=".26"/><path d="${d[1]}" stroke="currentColor" stroke-width="${sw||1.8}" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
const G = { lang: store.get('gLang','ar'), acc: store.get('gAcc','gold'), still: store.get('gStill',false),
  nt: Object.assign({entry:true, exit:true, school:true, daily:true, quiet:false, qs:0, qe:7}, store.get('gNt',{})) };
const GT = {
 ar:{settings:'الإعدادات', home:'الرئيسية', markets:'الأسواق', analysis:'التحليل', robot:'الروبوت', back:'رجوع',
  member:'عضو', owner:'المالك', guest:'زائر', profile:'حسابي والاشتراك',
  sAcc:'الحساب', mt5:'ربط حساب MT5', mt5s:'اختياري · تدخل الصفقات تلقائياً', mt5on:'متصل', mt5off:'غير مربوط', mt5wait:'مربوط · بانتظار الاتصال',
  risk:'إدارة المخاطرة', tools:'كل الأدوات', toolsS:'الروبوت، الماسح، الاستراتيجيات، السجل',
  sPref:'التفضيلات', notif:'الإشعارات', lang:'اللغة', theme:'المظهر', sound:'صوت التنبيه', clock:'نظام الوقت',
  sAna:'التحليل', schools:'المدارس في التحليل', tf:'إطار الدخول الافتراضي', minConf:'أقل ثقة لتنبيه الإشارة',
  sData:'البيانات والأمان', clearD:'مسح رسومات الشارت', reset:'إعادة الإعدادات الافتراضية', logout:'تسجيل الخروج',
  sHelp:'الدعم', about:'عن المحلل', academy:'المدارس والأطر', version:'الإصدار', disc:'التحليلات لأغراض تعليمية وليست نصيحة مالية. لا ربح مضمون.',
  on:'مفعّل', off:'متوقف', clear:'مسح', resetB:'إعادة',
  // notifications
  nPush:'إشعارات الهاتف', nPushS:'تصلك حتى والتطبيق مغلق', nTypes:'ماذا يصلك', nEntry:'الدخول في الصفقة', nExit:'الهدف والوقف', nSchool:'اتفاق المدارس', nDaily:'ملخص يومي',
  nQuiet:'ساعات الهدوء', nQuietS:'بدون صوت ولا تنبيه داخل التطبيق', nFrom:'من', nTo:'إلى', nTest:'أرسل إشعاراً تجريبياً', nTestS:'اضغط على الإشعار ليفتح لك الشارت مباشرة.',
  nUnsup:'على آيفون: أضف التطبيق للشاشة الرئيسية من زر المشاركة ثم افتحه من هناك', nDenied:'الإشعارات مرفوضة · فعّلها من إعدادات المتصفح',
  nOk:'تم تفعيل الإشعارات', nOkS:'تصلك الإشارات على الهاتف حتى والتطبيق مغلق', nFail:'تعذّر التفعيل · تحقق من الإنترنت', nTestT:'إشعار تجريبي · الذهب', nTestB:'اضغط هنا ليفتح الشارت',
  // language
  lNote:'يتغيّر التطبيق فوراً مع اتجاه الكتابة.', soon:'قريباً',
  // theme
  tAcc:'لون التطبيق', gold:'ذهبي كلاسيك', rose:'ذهب وردي', plat:'بلاتيني', tPrev:'معاينة', tBuy:'شراء معلّق', tMotion:'الحركات', tMotionS:'حركات ناعمة في كل الشاشات',
  // risk
  rBal:'رصيد الحساب ($)', rRisk:'المخاطرة لكل صفقة', rCalc:'حاسبة حجم اللوت · الذهب', rAmt:'المبلغ المعرّض', rStop:'مسافة الوقف ($)', rLot:'حجم اللوت', rNote:'مثال حسابي فقط: حجم اللوت = المبلغ المعرّض ÷ (مسافة الوقف × 100).',
  saved:'تم الحفظ', savedS:'الإعدادات محدّثة', cleared:'تم المسح', clearedS:'حُذفت كل الرسومات', resetT:'تمت الإعادة', resetS:'الإعدادات الافتراضية', outQ:'تسجيل الخروج من التطبيق؟'},
 en:{settings:'Settings', home:'Home', markets:'Markets', analysis:'Analysis', robot:'Robot', back:'Back',
  member:'Member', owner:'Owner', guest:'Guest', profile:'My account & plan',
  sAcc:'Account', mt5:'Link MT5 account', mt5s:'Optional · trades are placed automatically', mt5on:'Connected', mt5off:'Not linked', mt5wait:'Linked · waiting',
  risk:'Risk management', tools:'All tools', toolsS:'Robot, scanner, strategies, journal',
  sPref:'Preferences', notif:'Notifications', lang:'Language', theme:'Appearance', sound:'Alert sound', clock:'Time format',
  sAna:'Analysis', schools:'Schools in the analysis', tf:'Default entry timeframe', minConf:'Minimum confidence for alerts',
  sData:'Data & security', clearD:'Clear chart drawings', reset:'Restore default settings', logout:'Log out',
  sHelp:'Support', about:'About the analyst', academy:'Schools & frameworks', version:'Version', disc:'Analysis is for education, not financial advice. No guaranteed profit.',
  on:'On', off:'Off', clear:'Clear', resetB:'Reset',
  nPush:'Phone notifications', nPushS:'Arrive even when the app is closed', nTypes:'What you receive', nEntry:'Trade entry', nExit:'Target & stop', nSchool:'Schools agree', nDaily:'Daily summary',
  nQuiet:'Quiet hours', nQuietS:'No sound or in-app alert', nFrom:'From', nTo:'To', nTest:'Send a test notification', nTestS:'Tap the notification and it opens the chart directly.',
  nUnsup:'On iPhone: add the app to the Home Screen from Share, then open it from there', nDenied:'Notifications are blocked · allow them in browser settings',
  nOk:'Notifications on', nOkS:'Signals reach your phone even when the app is closed', nFail:'Could not turn on · check your connection', nTestT:'Test notification · Gold', nTestB:'Tap here to open the chart',
  lNote:'The whole app switches instantly, with text direction.', soon:'Soon',
  tAcc:'App colour', gold:'Classic gold', rose:'Rose gold', plat:'Platinum', tPrev:'Preview', tBuy:'Buy limit', tMotion:'Motion', tMotionS:'Smooth animations on every screen',
  rBal:'Account balance ($)', rRisk:'Risk per trade', rCalc:'Lot size calculator · Gold', rAmt:'Amount at risk', rStop:'Stop distance ($)', rLot:'Lot size', rNote:'Example only: lot = amount at risk ÷ (stop distance × 100).',
  saved:'Saved', savedS:'Settings updated', cleared:'Cleared', clearedS:'All drawings removed', resetT:'Restored', resetS:'Default settings', outQ:'Log out of the app?'}
};
const gL = k => (GT[G.lang]||GT.ar)[k] || GT.ar[k] || k;
/* Common words on the other screens, shown in English when English is chosen (exact text matches only). */
const GEN = {'الرئيسية':'Home','الأسواق':'Markets','التحليل':'Analysis','الإعدادات':'Settings','حسابي':'Account','الشارت':'Chart','المزيد':'More','التنبيهات':'Alerts','الصفقات':'Trades','صفقاتي':'My trades','السجل':'Journal','ربط الحساب':'Link account','الاستراتيجيات':'Strategies','عرض الكل':'View all','إجمالي الرصيد':'Total balance','تجريبي':'Demo','حقيقي':'Real','اليوم':'Today','شراء':'Buy','بيع':'Sell','دخول':'Entry','وقف':'Stop','هدف':'Target','الآن':'Now','الذهب':'Gold','الفضة':'Silver','خروج':'Log out','رجوع':'Back','حفظ':'Save','إلغاء':'Cancel','الروبوت السريع':'Fast robot','الماسح الذكي':'Smart scanner','المدارس والأطر':'Schools & frameworks','عن المحلل':'About the analyst','صفقات اليوم':"Today's trades",'المدى البعيد':'Long term','التداول اليومي':'Day trading','التداول الآلي':'Auto trading','لوحة التحكم':'Admin','مغلق':'Closed','مفتوح':'Open','انتظار':'Waiting','ربح':'Win','خسارة':'Loss'};
const ACCS = { gold:{a1:'#fff4c8',a2:'#d4af37',a3:'#9c7a2b',at:'#f6e3a1',rgb:'212,175,55',atr:'246,227,161'},
  rose:{a1:'#ffe6d9',a2:'#e5a07e',a3:'#9a5a3d',at:'#f6c9b2',rgb:'229,160,126',atr:'246,201,178'},
  plat:{a1:'#ffffff',a2:'#c9ced6',a3:'#6e7682',at:'#e6e9ee',rgb:'201,206,214',atr:'230,233,238'} };
function gSwap(s){ const A=ACCS[G.acc]; if(G.acc==='gold' || !s) return s;
  return s.replace(/#d4af37/gi,A.a2).replace(/#f6e3a1/gi,A.at).replace(/#9c7a2b/gi,A.a3).replace(/#fff4c8/gi,A.a1).replace(/#e8c766/gi,A.at).replace(/#c9a24a|#8a6a22/gi,A.a3)
    .replace(/rgba\(212,175,55,/g,'rgba('+A.rgb+',').replace(/rgba\(246,227,161,/g,'rgba('+A.atr+','); }
const GORIG = {}; Object.keys(C).forEach(k=>GORIG[k]=C[k]);
function gApplyAccent(){ const A=ACCS[G.acc]||ACCS.gold, R=document.documentElement;
  document.querySelectorAll('style').forEach(st=>{ if(st.dataset.gorig==null) st.dataset.gorig='1', st._g=st.textContent; st.textContent=gSwap(st._g); });
  ['gold','buy'].forEach(k=>C[k]=gSwap(GORIG[k]));
  R.style.setProperty('--a1',A.a1); R.style.setProperty('--a2',A.a2); R.style.setProperty('--a3',A.a3); R.style.setProperty('--at',A.at); R.style.setProperty('--argb',A.rgb);
  R.dataset.acc=G.acc; }
function gFix(root){ if(!root) return;
  if(G.acc!=='gold') root.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{ if(e.closest('[data-gkeep]')) return; ['style','fill','stroke','stop-color'].forEach(a=>{ const v=e.getAttribute(a); if(v){ const n=gSwap(v); if(n!==v) e.setAttribute(a,n); } }); });
  if(G.lang==='en'){ const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const t=n.nodeValue.trim(); if(t && GEN[t]) n.nodeValue=n.nodeValue.replace(t, GEN[t]); } } }
function gApplyLang(){ const R=document.documentElement; R.lang=G.lang; R.dir=G.lang==='ar'?'rtl':'ltr'; R.classList.toggle('g-en', G.lang!=='ar'); }
function gApplyMotion(){ document.documentElement.classList.toggle('still', !!G.still); }
function gSave(){ store.set('gLang',G.lang); store.set('gAcc',G.acc); store.set('gStill',G.still); store.set('gNt',G.nt); }

/* Bottom bar: Home · Markets · [Robot] · Analysis · Settings, with the new icons. */
TABS.forEach(t=>{ if(t.id==='account'||t.id==='more'){ t.id='prefs'; t.ik='gear'; } });
const GTAB = {home:['home','home'], markets:['markets','zig'], analysis:['analysis','chart'], prefs:['settings','gear']};
const G_SUBS = ['set-notif','set-lang','set-theme','set-risk'];
G_SUBS.forEach(id=>ROUTES.push({id, name:'', icon:'', hidden:true}));
navLinks = (function(prev){ return function(){ prev(); const bn=$('bnav'); if(!bn) return;
  bn.querySelectorAll('a[data-r]').forEach(a=>{ const m=GTAB[a.dataset.r]; if(!m) return; const sv=a.querySelector('svg'); const ic=document.createElement('span'); ic.className='gnav-i'; ic.innerHTML=gic(m[1],23,1.7); if(sv) sv.replaceWith(ic.firstChild); else a.prepend(ic.firstChild); const sp=a.querySelector('span'); if(sp) sp.textContent=gL(m[0]); });
  gMarkNav(); gFix(bn); }; })(navLinks);
function gMarkNav(){ const id=S.route; if(!G_SUBS.includes(id)) return; document.querySelectorAll('#bnav [data-r]').forEach(a=>{ a.dataset.r==='prefs'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); }); }
const GQA = {'#link':'mt5', '#strategies':'target', '#positions':'chart', '#trades':'bars'};
function gTiles(){ document.querySelectorAll('#view .rb-qa a').forEach(a=>{ const n=GQA[a.getAttribute('href')]; if(!n || a.querySelector('.gs-ic')) return; const t=document.createElement('span'); t.className='gs-ic gs-qt'; t.innerHTML=gic(n,22); if(a.children.length>1) a.children[0].replaceWith(t); else a.prepend(t); }); }
render = (function(prev){ return function(){ prev(); gTiles(); gMarkNav(); gFix($('view')); }; })(render);

/* In-app alerts follow the notification settings (types + quiet hours). */
function gQuiet(){ if(!G.nt.quiet) return false; const h=new Date().getHours(), s=+G.nt.qs, e=+G.nt.qe; return s<e ? (h>=s && h<e) : (h>=s || h<e); }
notifyUser = (function(prev){ return function(title, body, kind, tag){ const t=String(title||'')+' '+String(body||'');
  const isExit=/هدف|وقف|TP|SL|أغلق|إغلاق/.test(t), isSchool=/مدارس|المدارس/.test(t);
  if((isExit && !G.nt.exit) || (isSchool && !isExit && !G.nt.school) || (!isExit && !isSchool && !G.nt.entry) || gQuiet()){
    S.history.unshift({kind:kind||'', title, body, at:Date.now()}); S.history=S.history.slice(0,40); saveAlerts(); return; }
  return prev(title, body, kind, tag); }; })(notifyUser);

/* ---------- building blocks ---------- */
const gChev = ()=>`<svg class="gchev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>`;
const gSw = (on, attr, label)=>`<button class="switch" role="switch" aria-checked="${!!on}" ${attr} aria-label="${label}"></button>`;
function gRow(o){ const inner=`<span class="gs-ic">${gic(o.ic,21)}</span><span class="gs-t"><b>${o.t}</b>${o.s?`<small>${o.s}</small>`:''}</span>${o.end!=null?o.end:''}${o.href?`<span class="gs-v">${o.v||''}</span>${gChev()}`:''}`;
  return o.href ? `<a class="gs-row" href="${o.href}">${inner}</a>` : `<div class="gs-row${o.cls?' '+o.cls:''}">${inner}</div>`; }
const gSec = (lbl, rows)=>`<section class="gs-sec">${lbl?`<h2 class="gs-lbl">${lbl}</h2>`:''}<div class="gs-card">${rows.join('')}</div></section>`;
const gSub = (title)=>`<header class="gs-sub"><a href="#prefs" class="gs-back" aria-label="${gL('back')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a><h1 class="gs-title">${title}</h1></header>`;
function gPushOn(){ return !!(S.prefs.push && 'Notification' in window && Notification.permission==='granted'); }
function gMtState(){ try{ if(mtLive()) return 'on'; if(isMT()) return 'wait'; }catch(e){} return 'off'; }

/* ---------- settings ---------- */
VIEWS.prefs = function(){
  const P=S.prefs, me=S.session||{}, nm=me.name||gL('guest'), sc=[['ict','ICT + SMC'],['snr','الدعم والمقاومة|Support & resistance'],['pa','حركة السعر|Price action'],['wyc','وايكوف|Wyckoff'],['elw','إليوت وفيبوناتشي|Elliott & Fibonacci']];
  const tn = s=>{ const p=s.split('|'); return G.lang==='ar'||!p[1] ? p[0] : p[1]; };
  const mt=gMtState(), langName=G.lang==='ar'?'العربية':'English';
  return `<div class="gs">
  <header class="gs-head"><h1 class="gs-title">${gL('settings')}</h1><span class="gs-crest">${gic('gear',22)}</span></header>
  <a class="gs-prof" href="#account"><span class="gs-av">${(nm||'?').trim().charAt(0).toUpperCase()}</span><span class="gs-t"><b>${nm}</b><small class="ltr">${me.email||''}</small></span><span class="gs-badge">${S.isOwner?gL('owner'):gL('member')}</span>${gChev()}</a>
  ${gSec(gL('sAcc'),[
    gRow({ic:'mt5', t:gL('mt5'), s:gL('mt5s'), href:'#link', v:`<i class="gs-dot ${mt}"></i>${mt==='on'?gL('mt5on'):mt==='wait'?gL('mt5wait'):gL('mt5off')}`}),
    gRow({ic:'shield', t:gL('risk'), s:(G.lang==='ar'?'المخاطرة ':'Risk ')+P.risk+'% · $'+Number(P.balance).toLocaleString('en-US'), href:'#set-risk'}),
    gRow({ic:'user', t:gL('profile'), href:'#account'}),
    gRow({ic:'spark', t:gL('tools'), s:gL('toolsS'), href:'#more'})])}
  ${gSec(gL('sPref'),[
    gRow({ic:'bell', t:gL('notif'), href:'#set-notif', v:gPushOn()?gL('on'):gL('off')}),
    gRow({ic:'globe', t:gL('lang'), href:'#set-lang', v:langName}),
    gRow({ic:'palette', t:gL('theme'), href:'#set-theme', v:gL(G.acc)}),
    gRow({ic:'sound', t:gL('sound'), end:gSw(P.sound,'data-gflag="sound"',gL('sound'))}),
    gRow({ic:'clock', t:gL('clock'), end:`<div class="seg gs-seg"><button data-clock="12" aria-pressed="${P.clock===12}">12h</button><button data-clock="24" aria-pressed="${P.clock===24}">24h</button></div>`})])}
  ${gSec(gL('sAna'),[
    ...sc.map(([k,n])=>gRow({ic:'temple', t:tn(n), end:gSw(P.schools[k],'data-school="'+k+'"',tn(n))})),
    gRow({ic:'chart', t:gL('tf'), end:`<select id="p-tf" class="gs-sel">${Object.keys(TFS).map(t=>`<option ${t===P.tf?'selected':''}>${t}</option>`).join('')}</select>`}),
    gRow({ic:'gauge', t:gL('minConf'), end:`<span class="gs-num"><input id="p-min" type="number" min="50" max="95" inputmode="numeric" value="${P.minConf}">%</span>`})])}
  ${gSec(gL('sData'),[
    gRow({ic:'eye', t:gL('clearD'), end:`<button class="btn ghost sm" id="p-cleard">${gL('clear')}</button>`}),
    gRow({ic:'wave', t:gL('reset'), end:`<button class="btn ghost sm" id="p-reset">${gL('resetB')}</button>`})])}
  ${gSec(gL('sHelp'),[
    gRow({ic:'info', t:gL('about'), href:'#about'}),
    gRow({ic:'cap', t:gL('academy'), href:'#schools'}),
    gRow({ic:'star', t:gL('version'), end:'<span class="gs-v num">v3.0</span>'})])}
  <button class="gs-out" id="gOut">${gic('logout',20)}<span>${gL('logout')}</span></button>
  <p class="note gs-disc">${gL('disc')}</p></div>`;
};
AFTER.prefs = function(){
  const v=$('view'), save=()=>store.set('prefs',S.prefs);
  v.querySelectorAll('[data-school]').forEach(b=>b.onclick=()=>{ const k=b.dataset.school; S.prefs.schools[k]=!S.prefs.schools[k]; save(); b.setAttribute('aria-checked',String(S.prefs.schools[k])); });
  v.querySelectorAll('[data-gflag]').forEach(b=>b.onclick=()=>{ const k=b.dataset.gflag; S.prefs[k]=!S.prefs[k]; save(); b.setAttribute('aria-checked',String(S.prefs[k])); if(k==='sound' && S.prefs.sound) beep(); });
  v.querySelectorAll('[data-clock]').forEach(b=>b.onclick=()=>{ S.prefs.clock=+b.dataset.clock; save(); render(); });
  $('p-tf').onchange=e=>{ S.prefs.tf=e.target.value; S.tf=e.target.value; save(); toast(gL('saved'),gL('savedS')); };
  $('p-min').onchange=e=>{ const n=parseFloat(e.target.value); if(isFinite(n)){ S.prefs.minConf=Math.max(50,Math.min(95,n)); save(); toast(gL('saved'),gL('savedS')); } };
  $('p-cleard').onclick=()=>{ try{ Object.keys(localStorage).filter(k=>k.startsWith('mrpro-draw-')).forEach(k=>localStorage.removeItem(k)); }catch(e){} S._d=null; toast(gL('cleared'),gL('clearedS')); };
  $('p-reset').onclick=()=>{ S.prefs={balance:10000,risk:1,tf:'15m',minConf:65,clock:12,sound:true,push:S.prefs.push,schools:{ict:true,snr:true,pa:true,wyc:true,elw:true}}; save(); render(); toast(gL('resetT'),gL('resetS')); };
  $('gOut').onclick=()=>{ if(confirm(gL('outQ'))) logout(); };
};

/* ---------- notifications ---------- */
async function gPushToggle(want){
  if(want){
    if(!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)){ island(gL('nPush'), gL('nUnsup'), 'sell'); return false; }
    let r=Notification.permission; if(r!=='granted'){ try{ r=await Notification.requestPermission(); }catch(e){} }
    if(r!=='granted'){ island(gL('nPush'), gL('nDenied'), 'sell'); return false; }
    if(await enablePush()){ S.prefs.push=true; store.set('prefs',S.prefs); island(gL('nOk'), gL('nOkS'), 'buy'); return true; }
    island(gL('nPush'), gL('nFail'), 'sell'); return false;
  }
  S.prefs.push=false; store.set('prefs',S.prefs); disablePush(); return false;
}
VIEWS['set-notif'] = function(){ const N=G.nt, on=gPushOn(), hrs=[...Array(24)].map((_,h)=>h);
  const opt=sel=>hrs.map(h=>`<option value="${h}" ${h===+sel?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('');
  return `<div class="gs">${gSub(gL('notif'))}
  ${gSec('',[gRow({ic:'phone', t:gL('nPush'), s:gL('nPushS'), end:gSw(on,'id="gPush"',gL('nPush'))})])}
  <div class="gs-dim${on?'':' off'}">
  ${gSec(gL('nTypes'),[
    gRow({ic:'target', t:gL('nEntry'), end:gSw(N.entry,'data-gnt="entry"',gL('nEntry'))}),
    gRow({ic:'check', t:gL('nExit'), end:gSw(N.exit,'data-gnt="exit"',gL('nExit'))}),
    gRow({ic:'temple', t:gL('nSchool'), end:gSw(N.school,'data-gnt="school"',gL('nSchool'))}),
    gRow({ic:'calendar', t:gL('nDaily'), end:gSw(N.daily,'data-gnt="daily"',gL('nDaily'))})])}
  ${gSec('',[gRow({ic:'moon', t:gL('nQuiet'), s:gL('nQuietS'), end:gSw(N.quiet,'data-gnt="quiet"',gL('nQuiet'))}),
    N.quiet?`<div class="gs-row gs-hours"><label>${gL('nFrom')}<select class="gs-sel" id="gQs">${opt(N.qs)}</select></label><label>${gL('nTo')}<select class="gs-sel" id="gQe">${opt(N.qe)}</select></label></div>`:''])}
  </div>
  <button class="btn gs-cta" id="gTest">${gic('send',20)}<span>${gL('nTest')}</span></button>
  <p class="note gs-disc">${gL('nTestS')}</p></div>`; };
AFTER['set-notif'] = function(){ const v=$('view');
  $('gPush').onclick=async e=>{ const b=e.currentTarget; const want=b.getAttribute('aria-checked')!=='true'; b.setAttribute('aria-checked',String(want)); await gPushToggle(want); render(); };
  v.querySelectorAll('[data-gnt]').forEach(b=>b.onclick=()=>{ const k=b.dataset.gnt; G.nt[k]=!G.nt[k]; gSave(); if(k==='quiet') render(); else b.setAttribute('aria-checked',String(G.nt[k])); });
  const qs=$('gQs'), qe=$('gQe'); if(qs) qs.onchange=()=>{ G.nt.qs=+qs.value; gSave(); }; if(qe) qe.onchange=()=>{ G.nt.qe=+qe.value; gSave(); };
  $('gTest').onclick=async()=>{
    // A real phone notification (from the service worker). Tapping it opens the chart.
    try{ if('Notification' in window && Notification.permission!=='granted') await Notification.requestPermission();
      if('Notification' in window && Notification.permission==='granted' && 'serviceWorker' in navigator){ const reg=await navigator.serviceWorker.register('sw.js'); await reg.showNotification(gL('nTestT'), {body:gL('nTestB'), tag:'baqer-test', icon:'assets/apple-touch-icon.png', badge:'icon.svg', data:{url:'/#analysis'}}); return; }
    }catch(e){}
    island(gL('nTestT'), gL('nUnsup'), 'sell'); };
};

/* ---------- language ---------- */
VIEWS['set-lang'] = function(){ const Ls=[['ar','العربية','Arabic','ع',1],['en','English','English','EN',1],['fr','Français','French','FR',0],['tr','Türkçe','Turkish','TR',0]];
  return `<div class="gs">${gSub(gL('lang'))}<section class="gs-sec"><div class="gs-card">${Ls.map(([k,n,e,c,ok])=>`<button class="gs-row gs-lang${G.lang===k?' sel':''}${ok?'':' soon'}" ${ok?`data-glang="${k}"`:'disabled'}><span class="gs-ic gs-code">${c}</span><span class="gs-t"><b>${n}</b><small>${ok?e:gL('soon')}</small></span><span class="gs-radio" aria-hidden="true"></span></button>`).join('')}</div></section><p class="note gs-disc">${gL('lNote')}</p></div>`; };
AFTER['set-lang'] = function(){ $('view').querySelectorAll('[data-glang]').forEach(b=>b.onclick=()=>{ G.lang=b.dataset.glang; gSave(); gApplyLang(); navLinks(); render(); }); };

/* ---------- appearance ---------- */
VIEWS['set-theme'] = function(){ const A=ACCS[G.acc];
  return `<div class="gs">${gSub(gL('theme'))}<h2 class="gs-lbl">${gL('tAcc')}</h2>
  <div class="gs-accs">${['gold','rose','plat'].map(k=>`<button class="gs-acc${G.acc===k?' sel':''}" data-gkeep data-gacc="${k}" style="--c1:${ACCS[k].a1};--c2:${ACCS[k].a2};--c3:${ACCS[k].a3}"><span class="gs-orb"></span><b>${gL(k)}</b><span class="gs-radio" aria-hidden="true"></span></button>`).join('')}</div>
  <section class="gs-sec"><div class="gs-card gs-prev"><small class="mut">${gL('tPrev')}</small><div class="gs-prow"><span class="gs-coin">Au</span><b class="num gs-pp">${(last('XAU')||3781.57).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</b></div><span class="btn gs-cta">${gL('tBuy')}</span></div></section>
  ${gSec('',[gRow({ic:'spark', t:gL('tMotion'), s:gL('tMotionS'), end:gSw(!G.still,'id="gMotion"',gL('tMotion'))})])}</div>`; };
AFTER['set-theme'] = function(){ const v=$('view');
  v.querySelectorAll('[data-gacc]').forEach(b=>b.onclick=()=>{ G.acc=b.dataset.gacc; gSave(); gApplyAccent(); navLinks(); render(); });
  $('gMotion').onclick=e=>{ G.still=!G.still; gSave(); gApplyMotion(); e.currentTarget.setAttribute('aria-checked',String(!G.still)); };
};

/* ---------- risk ---------- */
VIEWS['set-risk'] = function(){ const P=S.prefs, amt=P.balance*P.risk/100, stop=+(store.get('gStop',6.6)), lot=stop>0?amt/(stop*100):0;
  return `<div class="gs">${gSub(gL('risk'))}
  <section class="gs-sec"><div class="gs-card gs-pad">
    <label class="gs-field">${gL('rBal')}<input id="gBal" type="number" inputmode="decimal" value="${P.balance}"></label>
    <h3 class="gs-h3">${gL('rRisk')}</h3><div class="gs-chips">${[0.5,1,2,3].map(r=>`<button data-grk="${r}" aria-pressed="${+P.risk===r}">${r}%</button>`).join('')}</div>
  </div></section>
  <section class="gs-sec"><div class="gs-card gs-pad gs-calc"><h3 class="gs-h3">${gic('gauge',20)} ${gL('rCalc')}</h3>
    <div class="gs-grid"><div><small>${gL('rAmt')}</small><b class="num">$${amt.toLocaleString('en-US',{maximumFractionDigits:2})}</b></div>
    <div><small>${gL('rStop')}</small><input id="gStop" class="num" type="number" step="0.1" inputmode="decimal" value="${stop}"></div>
    <div class="gs-hl"><small>${gL('rLot')}</small><b class="num">${lot.toFixed(2)}</b></div></div>
    <p class="note">${gL('rNote')}</p></div></section></div>`; };
AFTER['set-risk'] = function(){ const v=$('view'), save=()=>store.set('prefs',S.prefs);
  $('gBal').onchange=e=>{ const n=parseFloat(e.target.value); if(isFinite(n)&&n>0){ S.prefs.balance=n; save(); render(); toast(gL('saved'),gL('savedS')); } };
  v.querySelectorAll('[data-grk]').forEach(b=>b.onclick=()=>{ S.prefs.risk=+b.dataset.grk; save(); render(); });
  $('gStop').onchange=e=>{ const n=parseFloat(e.target.value); if(isFinite(n)&&n>0){ store.set('gStop',n); render(); } };
};

gApplyLang(); gApplyAccent(); gApplyMotion();
/* ===== END GOLD v3 LAYER ===== */
