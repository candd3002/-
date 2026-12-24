/* ===== GOLD v3 LAYER: settings, language, app colour, motion, gold nav (built from the approved v3 design) ===== */
const GI = __GI__;
// the new design uses its own icon set (pro-icons.js): regular, and filled for the open tab
function gPi(n,size,fill){ const d=window.PI&&PI[n]; return d?`<svg class="gi${fill?' fl':''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d[fill?1:0]}</svg>`:''; }
function gic(n, size, sw){ if(gNoir()&&window.PI&&PI[n]) return gPi(n,size||22); const d=GI[n]; if(!d) return ''; size=size||22; return `<svg class="gi" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${d}</svg>`; }
const G = { lang: store.get('gLang','ar'), acc: store.get('gAcc','gold'), still: store.get('gStill',false),
  nt: Object.assign({entry:true, exit:true, school:true, daily:true, quiet:false, qs:0, qe:7}, store.get('gNt',{})) };
const GT = {
 ar:{settings:'الإعدادات', home:'الرئيسية', markets:'الأسواق', analysis:'التحليل', robot:'الروبوت', back:'رجوع',
  member:'عضو', owner:'المالك', guest:'زائر', profile:'حسابي والاشتراك',
  sAcc:'الحساب', mt5:'ربط حساب MT5', mt5s:'اختياري · تدخل الصفقات تلقائياً', mt5on:'متصل', mt5off:'غير مربوط', mt5wait:'مربوط · بانتظار الاتصال',
  risk:'إدارة المخاطرة', tools:'كل الأدوات', toolsS:'الماسح، الاستراتيجيات، السجل',
  sPref:'التفضيلات', notif:'الإشعارات', lang:'اللغة', theme:'المظهر', sound:'صوت التنبيه', clock:'نظام الوقت',
  sAna:'التحليل', schools:'المدارس في التحليل', tf:'إطار الدخول الافتراضي', minConf:'أقل ثقة لتنبيه الإشارة',
  sData:'البيانات والأمان', clearD:'مسح رسومات الشارت', reset:'إعادة الإعدادات الافتراضية', logout:'تسجيل الخروج',
  sHelp:'الدعم', about:'عن المحلل', academy:'المدارس والأطر', version:'الإصدار', disc:'التحليلات لأغراض تعليمية وليست نصيحة مالية. لا ربح مضمون.',
  on:'مفعّل', off:'متوقف', clear:'مسح', resetB:'إعادة',
  // notifications
  nPush:'إشعارات الهاتف', nPushS:'تصلك حتى والتطبيق مغلق', nTypes:'ماذا يصلك', nEntry:'الدخول في الصفقة', nExit:'الهدف والوقف', nSchool:'اتفاق المدارس', nDaily:'ملخص يومي',
  nQuiet:'ساعات الهدوء', nQuietS:'بدون صوت ولا تنبيه داخل التطبيق', nFrom:'من', nTo:'إلى', nTest:'فحص الإشعارات', nTestS:'يصل لهاتفك فقط نموذج من كل نوع: إشارة المؤشر، أمر معلّق، الهدف، الوقف، الأخبار.',
  nUnsup:'على آيفون: أضف التطبيق للشاشة الرئيسية من زر المشاركة ثم افتحه من هناك', nDenied:'الإشعارات مرفوضة · فعّلها من إعدادات المتصفح',
  nOk:'تم تفعيل الإشعارات', nOkS:'تصلك الإشارات على الهاتف حتى والتطبيق مغلق', nFail:'تعذّر التفعيل · تحقق من الإنترنت', nTestT:'فحص الإشعارات', nTestB:'اضغط هنا ليفتح الشارت',
  // language
  lNote:'يتغيّر التطبيق فوراً مع اتجاه الكتابة.', soon:'قريباً',
  // theme
  tAcc:'لون التطبيق', gold:'ذهبي كلاسيك', rose:'ذهب وردي', plat:'بلاتيني', orange:'برتقالي كوني', deepblue:'أزرق عميق', titanium:'تيتانيوم', sage:'أخضر مريمي', emerald:'زمردي', sapphire:'ياقوتي', pink:'وردي', violet:'بنفسجي', tPrev:'معاينة', tBuy:'شراء معلّق', tMotion:'الحركات', tMotionS:'حركات ناعمة في كل الشاشات',
  // risk
  rBal:'رصيد الحساب ($)', rRisk:'المخاطرة لكل صفقة', rCalc:'حاسبة حجم اللوت · الذهب', rAmt:'المبلغ المعرّض', rStop:'مسافة الوقف ($)', rLot:'حجم اللوت', rNote:'مثال حسابي فقط: حجم اللوت = المبلغ المعرّض ÷ (مسافة الوقف × 100).',
  saved:'تم الحفظ', savedS:'الإعدادات محدّثة', cleared:'تم المسح', clearedS:'حُذفت كل الرسومات', resetT:'تمت الإعادة', resetS:'الإعدادات الافتراضية', outQ:'تسجيل الخروج من التطبيق؟'},
 en:{settings:'Settings', home:'Home', markets:'Markets', analysis:'Analysis', robot:'Robot', back:'Back',
  member:'Member', owner:'Owner', guest:'Guest', profile:'My account & plan',
  sAcc:'Account', mt5:'Link MT5 account', mt5s:'Optional · trades are placed automatically', mt5on:'Connected', mt5off:'Not linked', mt5wait:'Linked · waiting',
  risk:'Risk management', tools:'All tools', toolsS:'Scanner, strategies, journal',
  sPref:'Preferences', notif:'Notifications', lang:'Language', theme:'Appearance', sound:'Alert sound', clock:'Time format',
  sAna:'Analysis', schools:'Schools in the analysis', tf:'Default entry timeframe', minConf:'Minimum confidence for alerts',
  sData:'Data & security', clearD:'Clear chart drawings', reset:'Restore default settings', logout:'Log out',
  sHelp:'Support', about:'About the analyst', academy:'Schools & frameworks', version:'Version', disc:'Analysis is for education, not financial advice. No guaranteed profit.',
  on:'On', off:'Off', clear:'Clear', resetB:'Reset',
  nPush:'Phone notifications', nPushS:'Arrive even when the app is closed', nTypes:'What you receive', nEntry:'Trade entry', nExit:'Target & stop', nSchool:'Schools agree', nDaily:'Daily summary',
  nQuiet:'Quiet hours', nQuietS:'No sound or in-app alert', nFrom:'From', nTo:'To', nTest:'Test all notifications', nTestS:'Only this phone gets one sample of each kind: indicator, pending order, target, stop, news.',
  nUnsup:'On iPhone: add the app to the Home Screen from Share, then open it from there', nDenied:'Notifications are blocked · allow them in browser settings',
  nOk:'Notifications on', nOkS:'Signals reach your phone even when the app is closed', nFail:'Could not turn on · check your connection', nTestT:'Test notification · Gold', nTestB:'Tap here to open the chart',
  lNote:'The whole app switches instantly, with text direction.', soon:'Soon',
  tAcc:'App colour', gold:'Classic gold', rose:'Rose gold', plat:'Platinum', orange:'Cosmic orange', deepblue:'Deep blue', titanium:'Titanium', sage:'Sage', emerald:'Emerald', sapphire:'Sapphire', pink:'Pink', violet:'Violet', tPrev:'Preview', tBuy:'Buy limit', tMotion:'Motion', tMotionS:'Smooth animations on every screen',
  rBal:'Account balance ($)', rRisk:'Risk per trade', rCalc:'Lot size calculator · Gold', rAmt:'Amount at risk', rStop:'Stop distance ($)', rLot:'Lot size', rNote:'Example only: lot = amount at risk ÷ (stop distance × 100).',
  saved:'Saved', savedS:'Settings updated', cleared:'Cleared', clearedS:'All drawings removed', resetT:'Restored', resetS:'Default settings', outQ:'Log out of the app?'}
};
const gL = k => (GT[G.lang]||GT.ar)[k] || GT.ar[k] || k;
/* Common words on the other screens, shown in English when English is chosen (exact text matches only). */
const GEN = {'الرئيسية':'Home','الأسواق':'Markets','التحليل':'Analysis','الإعدادات':'Settings','حسابي':'Account','الشارت':'Chart','المزيد':'More','التنبيهات':'Alerts','الصفقات':'Trades','صفقاتي':'My trades','السجل':'Journal','ربط الحساب':'Link account','الاستراتيجيات':'Strategies','عرض الكل':'View all','إجمالي الرصيد':'Total balance','تجريبي':'Demo','حقيقي':'Real','اليوم':'Today','شراء':'Buy','بيع':'Sell','دخول':'Entry','وقف':'Stop','هدف':'Target','الآن':'Now','الذهب':'Gold','الفضة':'Silver','خروج':'Log out','رجوع':'Back','حفظ':'Save','إلغاء':'Cancel','الروبوت السريع':'Fast robot','الماسح الذكي':'Smart scanner','المدارس والأطر':'Schools & frameworks','عن المحلل':'About the analyst','صفقات اليوم':"Today's trades",'المدى البعيد':'Long term','التداول اليومي':'Day trading','التداول الآلي':'Auto trading','لوحة التحكم':'Admin','مغلق':'Closed','مفتوح':'Open','انتظار':'Waiting','ربح':'Win','خسارة':'Loss'};
const ACCS = { gold:{a1:'#fff4c8',a2:'#d4af37',a3:'#9c7a2b',at:'#f6e3a1',rgb:'212,175,55',atr:'246,227,161'},
  rose:{a1:'#ffe6d9',a2:'#e5a07e',a3:'#9a5a3d',at:'#f6c9b2',rgb:'229,160,126',atr:'246,201,178'},
  plat:{a1:'#ffffff',a2:'#c9ced6',a3:'#6e7682',at:'#e6e9ee',rgb:'201,206,214',atr:'230,233,238'},
  orange:{a1:'#ffe4d1',a2:'#ff7a2f',a3:'#c2410c',at:'#ffc39b',rgb:'255,122,47',atr:'255,195,155'},
  deepblue:{a1:'#dbe5f7',a2:'#5b7cc0',a3:'#243b6b',at:'#b3c5ea',rgb:'91,124,192',atr:'179,197,234'},
  titanium:{a1:'#f6efe2',a2:'#c9b79a',a3:'#8a7a62',at:'#e6dac4',rgb:'201,183,154',atr:'230,218,196'},
  sage:{a1:'#e9f1e1',a2:'#9cb58a',a3:'#5f7a4f',at:'#cfe0c2',rgb:'156,181,138',atr:'207,224,194'},
  emerald:{a1:'#d9fbe8',a2:'#34d399',a3:'#0f8a5f',at:'#a7f3d0',rgb:'52,211,153',atr:'167,243,208'},
  sapphire:{a1:'#e0eaff',a2:'#5b8cff',a3:'#2346b8',at:'#b9cdff',rgb:'91,140,255',atr:'185,205,255'},
  pink:{a1:'#ffe3ed',a2:'#f08bb8',a3:'#8e2a57',at:'#fbc3d9',rgb:'240,139,184',atr:'251,195,217'},
  violet:{a1:'#efe6ff',a2:'#a78bfa',a3:'#5b3bb5',at:'#d6c8fe',rgb:'167,139,250',atr:'214,200,254'} };
// the colour picker of the settings page (theme-ax.js) uses this; the glass theme follows R.dataset.axp
try{ window.__gAcc = k=>{ if(!ACCS[k]) return; G.acc=k; gSave(); gApplyAccent(); navLinks(); render(); }; window.__gAccNow = ()=>G.acc; window.__gPaint = ()=>gApplyAccent(); }catch(e){}
// Noir design (html.nr, the default): the old khaki greys, ivory and brown blacks become neutrals that match the accent.
const gNoir = ()=>document.documentElement.classList.contains('nr');
const NEU=[[/#(?:cdbf9a|d9cfb3|e8dcc0|a99d80)\b/gi,'#d9bfcb'],[/#(?:a79f8c|9a8e72|8c826b|8a7f66|8a7f68|b3a78a|8f8469|6b5d3e|6b5a30)\b/gi,'#b597a4'],[/#f5efe0\b/gi,'#fdf1f5'],
  [/#(?:211b10|2b2416|3a3020|2a2418|1a150c)\b/gi,'#2c1822'],[/#(?:17130b|16120b|14100a|161106|1a1407)\b/gi,'#1c0f16'],[/#(?:0e0b06|0b0905|080604|070503|050403|030304|080706|17140d)\b/gi,'#0b0508'],
  [/#(?:1e1503|1a1306|2a1d05)\b/gi,'#2a0716'],[/#(?:f0c75e|e6c35c|ffe7a3)\b/gi,'#f6e3a1'],[/#(?:f0b941|ffc53d)\b/gi,'#d4af37'],[/#(?:b9771b|8a6a1e|8a6a1c|b8860b)\b/gi,'#9c7a2b'],[/#f7e39b\b/gi,'#fff4c8'],
  [/rgba\((?:28,22,13|32,25,13|30,23,12|20,16,10|14,11,6),/g,'rgba(38,20,29,'],[/rgba\((?:12,9,5|10,8,5|9,7,4|8,7,6|5,4,3),/g,'rgba(17,8,13,'],[/rgba\(240,199,94,|rgba\(240,185,65,/g,'rgba(212,175,55,'],[/rgba\(205,191,154,/g,'rgba(217,191,203,'],[/#fff8e1\b/gi,'#ffffff']];
function gSwap(s){ if(!s) return s; const nr=gNoir(), A=ACCS[G.acc]; if(nr) NEU.forEach(([a,b])=>{ s=s.replace(a,b); }); if(G.acc==='gold') return s;
  return s.replace(/#d4af37/gi,A.a2).replace(/#f6e3a1/gi,A.at).replace(/#9c7a2b/gi,A.a3).replace(/#fff4c8/gi,A.a1).replace(/#e8c766/gi,A.at).replace(/#c9a24a|#8a6a22/gi,A.a3)
    .replace(/rgba\(212,175,55,/g,'rgba('+A.rgb+',').replace(/rgba\(246,227,161,/g,'rgba('+A.atr+','); }
const GORIG = {}; Object.keys(C).forEach(k=>GORIG[k]=C[k]);
function gApplyAccent(){ const A=ACCS[G.acc]||ACCS.gold, R=document.documentElement;
  document.querySelectorAll('style').forEach(st=>{ if(st.dataset.gorig==null) st.dataset.gorig='1', st._g=st.textContent; st.textContent=gSwap(st._g); });
  ['gold','buy','ivory','muted','line','grid'].forEach(k=>C[k]=gSwap(GORIG[k]));
  if(gNoir()){ C.buy='#6fe0b2'; C.sell='#ff7f74'; } else C.sell=GORIG.sell;
  R.style.setProperty('--a1',A.a1); R.style.setProperty('--a2',A.a2); R.style.setProperty('--a3',A.a3); R.style.setProperty('--at',A.at); R.style.setProperty('--argb',A.rgb);
  R.dataset.acc=G.acc; R.dataset.axp=G.acc; }
const gCol=(()=>{ const m=new Map(); let k=''; return v=>{ const q=G.acc+gNoir(); if(q!==k){ m.clear(); k=q; } let r=m.get(v); if(r==null){ if(m.size>800) m.clear(); r=gSwap(v); m.set(v,r); } return r; }; })();   // canvas colours
function gFix(root){ if(!root) return;
  root.querySelectorAll('style').forEach(t=>{ const n=gSwap(t.textContent); if(n!==t.textContent) t.textContent=n; });
  if(G.acc!=='gold'||gNoir()) root.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{ if(e.closest('[data-gkeep]')) return; ['style','fill','stroke','stop-color'].forEach(a=>{ const v=e.getAttribute(a); if(v){ const n=gSwap(v); if(n!==v) e.setAttribute(a,n); } }); });
  if(G.lang==='en'){ const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const t=n.nodeValue.trim(); if(t && GEN[t]) n.nodeValue=n.nodeValue.replace(t, GEN[t]); } } }
function gApplyLang(){ const R=document.documentElement; R.lang=G.lang; R.dir=G.lang==='ar'?'rtl':'ltr'; R.classList.toggle('g-en', G.lang!=='ar'); }
function gApplyMotion(){ document.documentElement.classList.toggle('still', !!G.still); }
function gSave(){ store.set('gLang',G.lang); store.set('gAcc',G.acc); store.set('gStill',G.still); store.set('gNt',G.nt); }

/* Bottom bar: Home · Markets · [Robot] · Analysis · Settings, with the new icons. */
TABS.forEach(t=>{ if(t.id==='account'||t.id==='more'){ t.id='prefs'; t.ik='gear'; } });
const GTAB = {home:['home','home'], markets:['markets','zig'], analysis:['analysis','chart'], prefs:['settings','gear']};
const G_SUBS = ['set-notif','set-lang','set-theme','set-risk'];
G_SUBS.forEach(id=>ROUTES.push({id, name:'', icon:'', hidden:true}));
navLinks = (function(prev){ return function(){ prev(); const bn=$('bnav'); if(!bn) return; bn.innerHTML=gNavHtml(); gMarkNav(); }; })(navLinks);
function gMarkNav(){ const id=S.route, on=GNAV.some(n=>n[0]===id)?id:(id.startsWith('set-')?(gNoir()?'more':'prefs'):(GNAV_OF[id]||'')); document.querySelectorAll('#bnav [data-r]').forEach(a=>{ a.dataset.r===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); }); }
const GQA = {'#link':'mt5', '#strategies':'target', '#positions':'chart', '#trades':'bars'};
function gTiles(){ document.querySelectorAll('#view .rb-qa a').forEach(a=>{ const n=GQA[a.getAttribute('href')]; if(!n || a.querySelector('.gs-ic')) return; const t=document.createElement('span'); t.className='gs-ic gs-qt'; t.innerHTML=gic(n,22); if(a.children.length>1) a.children[0].replaceWith(t); else a.prepend(t); }); }


/* Disclaimer lines ("تحليل تعليمي / ليست نصيحة مالية / لا ربح مضمون") are not shown. */
const GDISC=/[^.·\n]*(تعليمي|نصيحة مالية|ليس ضماناً|ليست ضماناً|لا ربح مضمون|ليس نصيحة|ليست نصيحة)[^.·\n]*[.·]?/g;
function gNoDisc(root){ if(!root) return; const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hit=[]; let n; while((n=w.nextNode())){ if(GDISC.test(n.nodeValue)) hit.push(n); GDISC.lastIndex=0; }
  hit.forEach(t=>{ t.nodeValue=t.nodeValue.replace(GDISC,'').replace(/^\s*[·.]\s*|\s*[·]\s*$/g,''); let e=t.parentElement; while(e && e!==root && !e.textContent.trim() && !e.querySelector('img,svg,canvas,input,button')){ const p=e.parentElement; e.remove(); e=p; } }); }

/* Entry page (v3 design) instead of the old photo portal. Shown once per app session. */
splash = function(){ let seen=false; try{ seen=sessionStorage.getItem('mr-welcome2')==='1'; }catch(e){} if(seen) return; if(gNoir()&&window.__nrIntro) return window.__nrIntro();
  const ar=G.lang==='ar', w=document.createElement('div'); w.className='gintro'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Baqer Sniper');
  const dust=[...Array(22)].map((_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*53)%100}%;animation-delay:${(i%7)*.6}s;animation-duration:${6+(i%5)}s;width:${2+(i%3)}px;height:${2+(i%3)}px"></i>`).join('');
  const candles=[...Array(18)].map((_,i)=>{ const h=18+((i*29)%46), y=70-((i*17)%30)-i*1.6, up=(i*7)%3!==0; return `<rect x="${6+i*21.5}" y="${y}" width="9" height="${h}" rx="2" fill="${up?'var(--a2)':'#6b5a30'}" opacity="${up?.55:.4}" style="animation-delay:${(i*.06).toFixed(2)}s"/>`; }).join('');
  const F=ar?[['zap','إشارة لحظية','على هاتفك'],['temple','5 مدارس','في قرار واحد'],['mt5','دخول تلقائي','مع MT5']]:[['zap','Instant signal','on your phone'],['temple','5 schools','one decision'],['mt5','Auto entry','with MT5']];
  w.innerHTML=`<div class="gintro-bg" aria-hidden="true"><div class="gintro-grid"></div><div class="gintro-glow"></div><div class="gintro-dust">${dust}</div><svg class="gintro-candles" viewBox="0 0 400 130" preserveAspectRatio="none">${candles}<path d="M0 96 C60 80 90 104 140 84 S220 40 270 54 S350 30 400 22" fill="none" stroke="var(--at)" stroke-width="2" stroke-dasharray="600" class="gintro-line"/></svg></div>
   <div class="gintro-in">
   <div class="gintro-emb" aria-hidden="true"><span class="gintro-pulse"></span><span class="gintro-pulse p2"></span>
    <svg class="r1" viewBox="0 0 196 196"><circle cx="98" cy="98" r="92" fill="none" stroke="var(--a2)" stroke-width="1.5" stroke-dasharray="3 7"/><circle cx="98" cy="98" r="80" fill="none" stroke="var(--a2)" stroke-width="2.5" stroke-dasharray="120 40 30 40"/><circle cx="98" cy="6" r="4" fill="var(--a1)"/></svg>
    <svg class="r2" viewBox="0 0 196 196"><circle cx="98" cy="98" r="68" fill="none" stroke="var(--at)" stroke-opacity=".55" stroke-width="1" stroke-dasharray="1 9"/><circle cx="166" cy="98" r="3" fill="var(--at)"/></svg>
    <div class="gintro-coin"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2a1d05" stroke-width="1.6" stroke-linecap="round"><polyline points="4.5,16.9 9.2,12.2 12.5,14.8 19.5,7" stroke-width="2.3" stroke-linejoin="round"/><path d="M15.6 7H19.5V10.9" stroke-width="2.3" stroke-linejoin="round"/></svg><span class="gintro-shine"></span></div></div>
   <div class="gintro-t"><b>Baqer Sniper</b><span>${ar?'قنّاص الذهب · خمس مدارس في قرار واحد':'Gold sniper · five schools, one decision'}</span></div>
   <div class="gintro-f">${F.map((x,i)=>`<div style="animation-delay:${(.9+i*.12).toFixed(2)}s"><span>${gic(x[0],22)}</span><b>${x[1]}</b><small>${x[2]}</small></div>`).join('')}</div>
   <button class="btn gintro-go" id="gGo"><span>${ar?'ادخل إلى التطبيق':'Enter the app'}</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="gintro-arr"><path d="${ar?'M15 6l-6 6 6 6':'M9 6l6 6-6 6'}"/></svg></button>
   <div class="gintro-lang"><button data-gl="ar" aria-pressed="${ar}">العربية</button><button data-gl="en" aria-pressed="${!ar}">English</button></div></div>`;
  document.body.appendChild(w);
  w.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{ G.lang=b.dataset.gl; gSave(); gApplyLang(); navLinks(); if(S.route) render(); w.remove(); splash(); });
  $('gGo').onclick=()=>{ try{ sessionStorage.setItem('mr-welcome2','1'); }catch(e){} w.classList.add('out'); setTimeout(()=>w.remove(),700); };
};
/* Fit the app to the phone: everything scales with the screen width (phones only). */
function gZoom(){ const w=window.innerWidth, z= w<640 ? Math.max(1, Math.min(1.2, w/370)) : 1; document.documentElement.style.setProperty('--gz', z.toFixed(3)); }
gZoom(); window.addEventListener('resize', gZoom); window.addEventListener('orientationchange', ()=>setTimeout(gZoom,300));
/* No "loading prices" screen: the home layout shows at once, filling in as prices arrive. */
bootScreen = (function(prev){ return function(msg, err){ if(err) return prev(msg, err); const v=$('view'); if(!v) return;
  if(gNoir()){ if(!v.querySelector('.nboot')) v.innerHTML='<div class="screen"><section class="pg nboot" aria-busy="true"><div class="hero"><div class="hx"><i style="width:44px;height:44px;border-radius:14px"></i><i style="flex:1;height:44px;border-radius:14px"></i><i style="width:44px;height:44px;border-radius:14px"></i></div><div class="hp"><i style="width:130px;height:18px"></i><i style="width:220px;height:44px;margin-top:16px;border-radius:12px"></i><i style="width:150px;height:14px;margin-top:14px"></i></div><svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 80C40 60 60 120 110 110S180 150 220 130S290 60 330 90S380 80 400 70" fill="none" stroke="var(--a2)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div><p>'+(G.lang==='ar'?'نجهّز الأسعار الحية':'Loading live prices')+'</p></section></div>'; return; } const me=S.session||{}, nm=(me.name||'').replace(/[<>&"]/g,'');
  v.innerHTML=`<div class="screen"><section class="g3home g3skel"><header class="g3head"><div class="g3me"><span class="g3av"><img src="assets/me.jpg" alt=""></span><div><small>${new Date().getHours()<12?'صباح الخير':'مساء الخير'}</small><b>${nm||'&nbsp;'}</b></div></div><span class="g3bell">${gic('bell',24)}</span></header>
   <div class="ghero sk"></div><div class="g3qs">${['chart','temple','zap','mt5','news'].map(i=>`<span class="g3q"><span class="g3qi">${gic(i,28,1.7)}</span><span class="skl"></span></span>`).join('')}</div><div class="g3now sk" style="height:170px"></div><div class="g3row sk" style="height:78px"></div></section></div>`; }; })(bootScreen);
/* Keep-screen-on request: only when the robot screens are opened, not on every app start. */
awakeAsk = (function(prev){ return function(){ if(!['robot','auto'].includes(S.route)) return; try{ if(sessionStorage.getItem('gAwk')) return; sessionStorage.setItem('gAwk','1'); }catch(e){} prev(); }; })(awakeAsk);

/* ---------- home, v3 layout ---------- */
// Trading modes: gold tiles instead of purple/green.
MODES3.forEach((m,i)=>{ if(i){ m.bg='linear-gradient(145deg,rgba(212,175,55,.24),rgba(212,175,55,.06))'; m.fg='#f6e3a1'; } });
const GDAY = {ar:['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'], en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
function gWhen(t){ const d=new Date(t), h=d.getHours(), m=String(d.getMinutes()).padStart(2,'0'); const hh=S.prefs.clock===24?String(h).padStart(2,'0'):String(h%12||12);
  return (GDAY[G.lang]||GDAY.ar)[d.getDay()]+' '+hh+':'+m+(S.prefs.clock===24?'':(h<12?(G.lang==='ar'?' ص':' AM'):(G.lang==='ar'?' م':' PM'))); }
// Sniper trade "now" card (owner's Hamoody indicator, gold 5m): the newest signal, with where price is between stop and target.
const GST={pending:['بانتظار السعر','wait'], active:['مفتوحة الآن','open'], won:['ربحت ✓','win'], lost:['خسرت','loss'], expired:['انتهت دون دخول','exp']};
hsHtml = function(){ const g=HS.sig[HS.sig.length-1];
  if(!g) return `<div id="hsBox" class="g3now g3empty"><span class="gs-ic">${gic('target',22)}</span><span>${HS.at?'لا توجد صفقة الآن · يصلك إشعار عند أول إشارة':'جارٍ تحميل صفقات القنّاص…'}</span></div>`;
  const px=last('XAU')||g.en, k=Math.max(0,Math.min(1,(px-g.sl)/((g.tp-g.sl)||1))), dist=Math.abs(px-g.en);
  const txt = g.st==='pending' ? `السعر الآن ${px.toFixed(2)} · يبعد ${dist.toFixed(2)}$ عن الدخول` : g.st==='active' ? `الصفقة مفتوحة · الآن ${px.toFixed(2)} (${((px-g.en)*g.d>=0?'+':'')}${((px-g.en)*g.d).toFixed(2)}$)` : `${GST[g.st][0]} · ${gWhen(g.t)}`;
  return `<a id="hsBox" class="g3now${g.st==='pending'||g.st==='active'?' live':''}" href="#signals"><div class="g3now-top"><span class="gsn-pill ${g.d>0?'buy':'sell'}">${g.d>0?'شراء معلّق':'بيع معلّق'} · <span class="ltr">${g.d>0?'Buy':'Sell'} Limit</span></span><span class="gsn-st ${GST[g.st][1]}">${GST[g.st][0]}</span></div>
   <div class="g3lv"><div><small>الوقف</small><b class="num dn2">${g.sl.toFixed(2)}</b></div><div class="mid"><small>الدخول</small><b class="num gold">${g.en.toFixed(2)}</b></div><div><small>الهدف</small><b class="num up2">${g.tp.toFixed(2)}</b></div></div>
   <div class="g3bar"><i class="c"></i><i class="m" style="left:${(k*100).toFixed(1)}%"></i></div><span class="g3txt">${txt}</span></a>`; };
// Gold price card at the top of home (live).
function gHero(){ const a=ASSETS.XAU?'XAU':S.asset, px=last(a); if(!px) return '';
  let ch=0, r={lo:px,hi:px}; try{ ch=change24(a); r=range24(a); }catch(e){}
  // new hero (design v2): moving light mesh, smooth glowing chart with a live end point, day range bar, chips
  let line='', area='', ex=0, ey=0; const W=340, H=92;
  try{ const s=series(a,'1H').c.slice(-48).map(d=>d.c); if(s.length>2){ const lo=Math.min(...s), hi=Math.max(...s), P=s.map((v,k)=>[k/(s.length-1)*W, H-6-(v-lo)/(hi-lo||1)*(H-16)]);
    line='M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L'); area=line+` L${W} ${H} L0 ${H} Z`; [ex,ey]=P[P.length-1]; } }catch(e){}
  const pct=r.hi>r.lo?Math.max(2,Math.min(98,(px-r.lo)/(r.hi-r.lo)*100)):50;
  let sess='—'; try{ const q=sessNow(); sess=q.kill?q.kill.n:(q.open&&q.open.length?q.open.map(x=>x.n).join(' + '):'هادئة'); }catch(e){}
  return `<a class="nh" href="#analysis"><span class="nh-mesh" aria-hidden="true"><i></i><i></i><i></i></span><span class="nh-grain" aria-hidden="true"></span>
   <div class="nh-top"><span class="gs-coin nh-coin">Au</span><div class="nh-t"><b>الذهب</b><small class="ltr">XAU / USD · SPOT</small></div><span class="nh-live"><i></i>LIVE</span></div>
   <div class="nh-px"><b class="num ltr" id="gHeroPx">${fp(a,px)}</b><span class="num ltr nh-pill ${ch>=0?'up':'dn'}" id="gHeroCh">${ch>=0?'▲':'▼'} ${Math.abs(ch).toFixed(2)}%</span></div>
   ${line?`<svg class="nh-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" data-gkeep><defs><linearGradient id="nhA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient><linearGradient id="nhL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="l1"/><stop offset=".6" class="l2"/><stop offset="1" class="l3"/></linearGradient></defs>
     <path class="nh-area" d="${area}"/><path class="nh-line" d="${line}"/><circle class="nh-pulse" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4"/><circle class="nh-dot" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4"/></svg>`:''}
   <div class="nh-rng"><div><small>أدنى اليوم</small><b class="num">${fp(a,r.lo)}</b></div><div class="nh-bar"><span style="--p:${pct.toFixed(1)}%"></span><i style="--p:${pct.toFixed(1)}%"></i></div><div><small>أعلى اليوم</small><b class="num">${fp(a,r.hi)}</b></div></div>
   <div class="nh-chips"><span><em class="nh-ic">◷</em>${sess}</span><span class="ltr">48H · H1</span><span class="nh-go">التحليل ‹</span></div></a>`; }
setInterval(()=>{ if(S.route!=='home' || document.hidden) return; const e=$('gHeroPx'); if(!e) return; const a=ASSETS.XAU?'XAU':S.asset, px=last(a); if(!px) return; const t=fp(a,px); if(e.textContent!==t){ const up=parseFloat(t.replace(/,/g,''))>=parseFloat(e.textContent.replace(/,/g,'')); e.textContent=t; e.classList.remove('nh-up','nh-dn'); void e.offsetWidth; e.classList.add(up?'nh-up':'nh-dn'); }
  try{ const ch=change24(a), c=$('gHeroCh'); if(c){ c.textContent=(ch>=0?'▲ ':'▼ ')+Math.abs(ch).toFixed(2)+'%'; c.className='num ltr nh-pill '+(ch>=0?'up':'dn'); } }catch(err){} }, 1500);
function gHome(){}
function gUnread(){ const seen=store.get('gSeenAt',0); return (S.history||[]).filter(h=>h.at>seen).length; }
function gSchoolsRow(){ const A=S.analysis['XAU|'+S.tf]||S.analysis['XAU|1H']; const n=enabledIds().length;
  let pct=0, sub='جارٍ التحليل…'; if(A){ pct=Math.round(A.conf||0); const ag=A.agree!=null?A.agree:0; sub=(A.wait?'لا توجد صفقة مؤكدة الآن':((A.sell?'بيع':'شراء')+' مؤكد'))+' · '+ag+' من '+n+' مدارس'; }
  const off=(169.6*(1-pct/100)).toFixed(1);
  return `<a class="g3row" href="#schools"><svg width="54" height="54" viewBox="0 0 64 64" aria-hidden="true" class="gsn-ring"><circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="6"/><circle cx="32" cy="32" r="27" fill="none" stroke="#d4af37" stroke-width="6" stroke-linecap="round" stroke-dasharray="169.6" stroke-dashoffset="${off}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" fill="#f6e3a1" font-size="15" font-weight="700" font-family="Inter">${pct}%</text></svg><span class="gs-t"><b>اتفاق المدارس على الذهب</b><small>${sub}</small></span>${gChev()}</a>`; }
function gMtRow(){ const st=gMtState(); const t=st==='on'?'حساب MT5 متصل':st==='wait'?'حساب MT5 مربوط':'اربط حساب MT5', d=st==='on'?'الصفقات تدخل تلقائياً عند كل إشارة':st==='wait'?'بانتظار اتصال الحساب':'اختياري · لتدخل الصفقات تلقائياً';
  return `<a class="g3row" href="#link"><span class="gs-ic g3big">${gic('mt5',24)}</span><span class="gs-t"><b>${t}</b><small>${d}</small></span><i class="gs-dot ${st}"></i></a>`; }
VIEWS.home = function(){ const me=S.session||{}, nm=(me.name||'باقر').replace(/[<>&"]/g,''), hr=new Date().getHours(), un=gUnread();
  const qt=(href,ic,lab,i)=>`<a class="g3q" href="${href}" style="animation-delay:${(.3+i*.08).toFixed(2)}s"><span class="g3qi">${gic(ic,28,1.7)}</span><span>${lab}</span></a>`;
  return `<section class="g3home">
  <header class="g3head"><div class="g3me"><span class="g3av"><img src="assets/me.jpg" alt=""></span><div><small>${hr<12?'صباح الخير':'مساء الخير'}</small><b>${nm}</b></div></div>
    <a class="g3bell" href="#alerts" aria-label="التنبيهات">${gic('bell',24)}${un?`<span class="g3badge num">${un>9?'9+':un}</span>`:''}</a></header>
  ${gHero()}
  <div class="g3qs">${qt('#analysis','chart','الشارت',0)}${qt('#schools','temple','المدارس',1)}${qt('#robot','zap','الروبوت',2)}${qt('#link','mt5','حساب MT5',3)}${qt('#agenda','news','الأخبار',4)}</div>
  <div class="g3sec"><h2>الصفقة الآن</h2><a href="#signals">عرض الكل ${gChev()}</a></div>
  ${hsHtml()}
  ${gSchoolsRow()}
  ${gMtRow()}
</section>`; };
AFTER.home = function(){ try{ ofConnect(); }catch(e){} };
// Live marker on the "now" card
setInterval(()=>{ if(S.route!=='home'||document.hidden) return; const b=$('hsBox'); if(b && HS.sig.length){ const n=document.createElement('div'); n.innerHTML=hsHtml(); const fresh=n.firstElementChild; const m=fresh.querySelector('.g3bar .m'), t=fresh.querySelector('.g3txt'); const om=b.querySelector('.g3bar .m'), ot=b.querySelector('.g3txt'); if(m&&om) om.style.left=m.style.left; if(t&&ot) ot.textContent=t.textContent; } }, 2000);

/* ---------- trades page (sniper signals) ---------- */
ROUTES.push({id:'signals', name:'الصفقات', icon:''});
S.gFilt = 'all';
VIEWS.signals = function(){ const all=HS.sig.slice().reverse(), F={all:()=>true, live:g=>g.st==='pending'||g.st==='active', won:g=>g.st==='won', lost:g=>g.st==='lost'||g.st==='expired'};
  const L5=all.filter(F[S.gFilt]||F.all), done=all.filter(g=>g.st==='won'||g.st==='lost'), w=done.filter(g=>g.st==='won').length;
  const chip=(k,t)=>`<button data-gf="${k}" aria-pressed="${S.gFilt===k}">${t}</button>`;
  return `<section class="g3home"><header class="gs-head"><h1 class="gs-title">الصفقات</h1><span class="gs-crest still1">${gic("target",22)}</span></header>
  <div class="g3stats"><div><small>صفقات مكتملة</small><b class="num">${done.length}</b></div><div><small>رابحة</small><b class="num up2">${w}</b></div><div><small>نسبة الربح</small><b class="num gold">${done.length?Math.round(w/done.length*100):0}%</b></div></div>
  <div class="gs-chips g3f">${chip('all','الكل')}${chip('live','النشطة')}${chip('won','الرابحة')}${chip('lost','المغلقة')}</div>
  ${L5.length?L5.map((g,i)=>`<a class="g3tr" href="#analysis" style="animation-delay:${Math.min(i,8)*.05}s"><div class="g3tr-top"><span class="gsn-d ${g.d>0?'buy':'sell'}">${g.d>0?'شراء':'بيع'}</span><b class="num">${g.en.toFixed(2)}</b><small>${gWhen(g.t)}</small><span class="gsn-st ${GST[g.st][1]}">${GST[g.st][0]}</span></div><div class="g3tr-lv"><span>الوقف <b class="num dn2">${g.sl.toFixed(2)}</b></span><span>الهدف <b class="num up2">${g.tp.toFixed(2)}</b></span></div></a>`).join(''):`<div class="g3now g3empty"><span>${HS.at?'لا توجد صفقات هنا في آخر 3 أيام':'جارٍ التحميل…'}</span></div>`}</section>`; };
AFTER.signals = function(){ $('view').querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{ S.gFilt=b.dataset.gf; render(); }); };
AFTER.alerts = (function(prev){ return function(){ if(prev) prev(); store.set('gSeenAt', Date.now()); }; })(AFTER.alerts);

/* Bottom bar = the v3 design: Home · Trades · Chart · Schools · Settings */
const GNAV=gNoir()? [['home','home','الرئيسية','Home'],['markets','markets','الأسواق','Markets'],['analysis','candles','الشارت','Chart'],['signals','aim','الصفقات','Trades'],['more','apps','الأدوات','Tools']] : [['home','home','الرئيسية','Home'],['signals','target','الصفقات','Trades'],['analysis','chart','الشارت','Chart'],['schools','temple','المدارس','Schools'],['prefs','gear','الإعدادات','Settings']];
const GNAV_OF=gNoir()? {trades:'signals', positions:'signals', alerts:'home', m9:'signals', hamoody:'signals', robot:'signals', invest:'more', agenda:'markets', scanner:'markets', daily:'markets', chart:'analysis', schools:'analysis', strategies:'more', mt5:'more', link:'more', account:'more', prefs:'more', about:'more', admin:'more'} : {set_:'prefs', trades:'signals', positions:'signals', alerts:'home', m9:'signals', hamoody:'signals', robot:'signals', invest:'home', markets:'home', agenda:'home', scanner:'home', daily:'home', chart:'analysis', strategies:'schools', mt5:'prefs', link:'prefs', account:'prefs', more:'prefs', about:'prefs', admin:'prefs'};
function gNavHtml(){ return `<div class="pill g3pill">${GNAV.map(([id,ic,ar,en])=>`<a href="#${id}" data-r="${id}">${gNoir()&&window.PI?`<em class="dkic">${gPi(ic,26)}${gPi(ic,26,1)}</em>`:gic(ic,23,1.7)}<span>${G.lang==='ar'?ar:en}</span></a>`).join('')}</div>`; }
/* No blinking: a page is redrawn only when its content changed, and entry animations play only when a page is opened. */
let gLastR=null, gLastH=null, gCalmT=0;
render = (function(prev){ return function(){ const v=$('view'), same=S.route===gLastR;
  if(same && v){ let h=null; try{ h=(VIEWS[S.route]||VIEWS.home)(); }catch(e){}
    if(h!=null && h===gLastH){ const n=S.alerts.filter(a=>a.on).length, bd=$('alertBadge'); if(bd){ bd.textContent=n; bd.hidden=!n; } return; } }
  prev(); try{ gLastH=(VIEWS[S.route]||VIEWS.home)(); }catch(e){ gLastH=null; }
  if(v){ if(!same){ v.classList.remove('g-calm'); clearTimeout(gCalmT); gCalmT=setTimeout(()=>v.classList.add('g-calm'),1600); } else v.classList.add('g-calm'); }
  gLastR=S.route; gHome(); gTiles(); gMarkNav(); gNoDisc(v); gFix(v); if(!same && (S.route==='robot'||S.route==='auto')) setTimeout(()=>awakeAsk(),800); }; })(render);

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
</div>`;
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
    // Real Web Push through the server, to THIS phone only: one sample of every alert kind. Re-registers the phone first.
    const say=(t,b,k)=>{ island(t,b,k); const p=document.querySelector('.gs-disc'); if(p) p.textContent=t+' · '+b; };
    say('جارٍ الفحص…','نسجّل هاتفك في الخادم ثم نرسل','buy');
    const send=async()=>{ const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription(); if(!sub) return {e:'no-sub'};
      const r=await fetch(PUSH_WORKER+'/test-me',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sub)}); return await r.json(); };
    try{
      const reg0=await enablePush(), err0=gPushErr;
      let j=await send();
      if(!j.sent&&reg0){ gPushRenew=true; if(await enablePush()) j=await send(); }
      if(j.sent) say('أُرسلت '+j.sent+' إشعارات فحص', reg0?'تصلك خلال ثوانٍ. إن لم تصل: أغلق التطبيق وانتظر دقيقة':'وصل الفحص · '+err0,'buy');
      else if(j.e==='no-sub') say('الإشعارات غير مفعّلة', err0||'فعّلها ثم جرّب','sell');
      else say('الخادم لم يستطع الإرسال', 'رمز: '+(j.error||j.e||'')+' '+((j.codes||[]).join(','))+' · احذف التطبيق من الشاشة الرئيسية وأضفه مجدداً ثم فعّل الإشعارات','sell');
    }catch(e){ say('تعذّر الفحص', String(e&&e.message||e).slice(0,80),'sell'); }
  };
};

/* ---------- language ---------- */
VIEWS['set-lang'] = function(){ const Ls=[['ar','العربية','Arabic','ع',1],['en','English','English','EN',1],['fr','Français','French','FR',0],['tr','Türkçe','Turkish','TR',0]];
  return `<div class="gs">${gSub(gL('lang'))}<section class="gs-sec"><div class="gs-card">${Ls.map(([k,n,e,c,ok])=>`<button class="gs-row gs-lang${G.lang===k?' sel':''}${ok?'':' soon'}" ${ok?`data-glang="${k}"`:'disabled'}><span class="gs-ic gs-code">${c}</span><span class="gs-t"><b>${n}</b><small>${ok?e:gL('soon')}</small></span><span class="gs-radio" aria-hidden="true"></span></button>`).join('')}</div></section><p class="note gs-disc">${gL('lNote')}</p></div>`; };
AFTER['set-lang'] = function(){ $('view').querySelectorAll('[data-glang]').forEach(b=>b.onclick=()=>{ G.lang=b.dataset.glang; gSave(); gApplyLang(); navLinks(); render(); }); };

/* ---------- appearance ---------- */
VIEWS['set-theme'] = function(){ const A=ACCS[G.acc];
  return `<div class="gs">${gSub(gL('theme'))}<h2 class="gs-lbl">${gL('tAcc')}</h2>
  <div class="gs-accs">${Object.keys(ACCS).map(k=>`<button class="gs-acc${G.acc===k?' sel':''}" data-gkeep data-gacc="${k}" style="--c1:${ACCS[k].a1};--c2:${ACCS[k].a2};--c3:${ACCS[k].a3}"><span class="gs-orb"></span><b>${gL(k)}</b><span class="gs-radio" aria-hidden="true"></span></button>`).join('')}</div>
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

/* ===== Hamoody v2: improved signals (backtested 1 year XAU 5m) + drawn on the chart ===== */
hsSignals = function(B){ const P={zone:30,tr:0.3,sw:5,body:2,avg:20,cool:10,mv:1,slm:1.75,buf:0.1,rr:0.75,wait:8};
  let hao=null,a=0,last=-1e9,lzH=null,lzL=null,e50=0,e200=0; const out=[], k50=2/51, k200=2/201;
  B.forEach((b,i)=>{ const hc=(b.o+b.h+b.l+b.c)/4; hao= i?(hao+B[i-1].hc)/2:(b.o+b.c)/2; b.hc=hc; b.ho=hao;
    const tr= i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a= i<14?(a*i+tr)/(i+1):(a*13+tr)/14; b.atr=a;
    e50= i?b.c*k50+e50*(1-k50):b.c; e200= i?b.c*k200+e200*(1-k200):b.c; b.e50=e50; b.e200=e200; });
  for(let i=Math.max(P.zone+P.avg+2,200);i<B.length;i++){ const b=B[i],p=B[i-1]; let sb=0; for(let j=1;j<=P.avg;j++) sb+=Math.abs(B[i-j].hc-B[i-j].ho);
    const avgB=sb/P.avg, body=Math.abs(b.hc-b.ho);
    const up=(b.hc>b.ho&&p.hc<p.ho&&b.ho<=p.hc&&b.hc>=p.ho)||(b.hc>b.ho&&avgB>0&&body>=avgB*P.body), dn=(b.hc<b.ho&&p.hc>p.ho&&b.ho>=p.hc&&b.hc<=p.ho)||(b.hc<b.ho&&avgB>0&&body>=avgB*P.body);
    let zH=-1e9,zL=1e9; for(let j=1;j<=P.zone;j++){ zH=Math.max(zH,B[i-j].h); zL=Math.min(zL,B[i-j].l); }
    const rng=zH-zL, ok=rng>0&&Math.abs(B[i-1].hc-B[i-P.zone].hc)/rng<=P.tr&&rng/b.atr<=P.sw;
    let d=0; if(ok&&up&&b.c>zH) d=1; else if(ok&&dn&&b.c<zL) d=-1;
    if(!d||i-last<P.cool||!(lzH===null||b.c>lzH+b.atr*P.mv||b.c<lzL-b.atr*P.mv)) continue;
    last=i; lzH=zH; lzL=zL;
    if(d>0? !(b.e50>b.e200) : !(b.e50<b.e200)) continue;
    const en=(b.c+b.o)/2, dist=rng*P.slm+b.atr*P.buf, g={t:b.t+300000, bt:b.t, zt:B[i-P.zone].t, zH, zL, d, en, sl:en-d*dist, tp:en+d*dist*P.rr, st:'pending'};
    for(let k=i+1;k<B.length;k++){ const x=B[k];
      if(g.st==='pending'){ if(d>0?x.l<=en:x.h>=en){ g.st='active'; g.ft=x.t; } else if(k-i>=P.wait){ g.st='expired'; break; } else continue; }
      if(d>0){ if(x.l<=g.sl){g.st='lost';break;} if(x.h>=g.tp){g.st='won';break;} } else { if(x.h>=g.sl){g.st='lost';break;} if(x.l<=g.tp){g.st='won';break;} } }
    out.push(g); }
  { const n=B.length-1; if(n>P.zone+2){ let zH=-1e9,zL=1e9; for(let j=0;j<P.zone;j++){ zH=Math.max(zH,B[n-j].h); zL=Math.min(zL,B[n-j].l); } const rng=zH-zL, b=B[n];
    out.zone={zt:B[n-P.zone+1].t, t:b.t, zH, zL, ok: rng>0 && Math.abs(b.hc-B[n-P.zone+1].hc)/rng<=P.tr && rng/b.atr<=P.sw, bias: b.e50>b.e200?1:b.e50<b.e200?-1:0}; } }
  return out; };
if(S.ch.show.hs==null) S.ch.show.hs=true;
function hsIdx(c,t){ let lo=0,hi=c.length-1; if(!c.length||t<c[0].t) return -1; while(lo<hi){ const m=(lo+hi+1)>>1; if(c[m].t<=t) lo=m; else hi=m-1; } return lo; }
function hsOverlay(){ if(S.asset!=='XAU'||!S.ch.show.hs||!HS.sig.length||!cv||!W) return; const s=series(S.asset,S.tf); if(!s||!s.c.length) return; const c=s.c;
  ctx.save(); ctx.beginPath(); ctx.rect(0,L.y0-20,L.x1,L.y1-L.y0+20); ctx.clip();
  const sig=HS.sig.slice(-40), lastG=sig[sig.length-1];
  if(S.tf==='15m'||S.tf==='5m') hmZoneDraw(ctx,HS.sig.zone,X,Y,t=>hsIdx(c,t),L.x1);
  sig.forEach(g=>{ const i=hsIdx(c,g.bt); if(i<0||i<L.i0-60||i>L.i1+1) return; const x=X(i), buy=g.d>0, col=buy?C.buy:C.sell;
    { const za=hsIdx(c,g.zt), xa=X(Math.max(0,za)), y1=Y(g.zH), y2=Y(g.zL); ctx.fillStyle=buy?'rgba(125,220,138,.16)':'rgba(255,107,107,.16)'; ctx.fillRect(xa,y1,x-xa,y2-y1); ctx.strokeStyle=buy?'rgba(125,220,138,.55)':'rgba(255,107,107,.55)'; ctx.lineWidth=1; ctx.strokeRect(xa,y1,x-xa,y2-y1); }
    const live=g.st==='pending'||g.st==='active', xe= live? L.x1 : Math.min(L.x1, x+S.ch.bw*10);
    [[g.tp,C.buy,[]],[g.en,C.gold,[5,3]],[g.sl,C.sell,[]]].forEach(([p,cl,ds])=>{ const y=Math.round(Y(p))+.5; ctx.strokeStyle=cl; ctx.globalAlpha=live?.95:.45; ctx.lineWidth=1.2; ctx.setLineDash(ds); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(xe,y); ctx.stroke(); });
    ctx.setLineDash([]); ctx.globalAlpha=1;
    const flag=(p,txt,bg)=>{ const y=Y(p), fx=Math.min(xe,L.x1)-34; ctx.fillStyle=bg; ctx.beginPath(); ctx.moveTo(fx,y-8); ctx.lineTo(fx+28,y-8); ctx.lineTo(fx+28,y+8); ctx.lineTo(fx,y+8); ctx.lineTo(fx-6,y); ctx.closePath(); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='700 9px "Inter"'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,fx+13,y); };
    if(live||g===lastG||g.st!=='expired'){ flag(g.tp,'TP','#2f6bff'); flag(g.sl,'SL','#e5484d'); }
    const d=c[i], ty= buy? Y(d.l)+10 : Y(d.h)-10, sz=Math.max(5,Math.min(8,S.ch.bw*.6));
    ctx.fillStyle=col; ctx.shadowColor=col; ctx.shadowBlur=8; ctx.beginPath(); if(buy){ ctx.moveTo(x,ty-sz); ctx.lineTo(x-sz,ty+sz); ctx.lineTo(x+sz,ty+sz); } else { ctx.moveTo(x,ty+sz); ctx.lineTo(x-sz,ty-sz); ctx.lineTo(x+sz,ty-sz); } ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
    const mk={won:'+2R',lost:'−1R',expired:'—'}[g.st]; ctx.font='600 10px "Inter"'; ctx.textAlign='center'; ctx.textBaseline=buy?'top':'bottom'; ctx.fillStyle='#f5efe0'; ctx.fillText(buy?'B':'S', x, buy? ty+sz+2 : ty-sz-2); if(mk){ ctx.fillStyle=g.st==='won'?C.buy:g.st==='lost'?C.sell:'#999'; ctx.fillText(mk, x, buy? ty+sz+14 : ty-sz-14); } });
  ctx.restore();
  if(lastG&&(lastG.st==='pending'||lastG.st==='active')){ tag(lastG.tp,C.buy,'#06140e','H-TP'); tag(lastG.en,C.gold,'#1e1503','H-IN'); tag(lastG.sl,C.sell,'#fff','H-SL'); } }
chartDraw = (function(prev){ return function(){ prev(); try{ hsOverlay(); const lv=$('view')&&$('view').querySelector('[data-show="lv"]');
  if(lv&&!$('view').querySelector('[data-show="hs"]')){ const b=document.createElement('button'); b.className='tog'; b.dataset.show='hs'; b.setAttribute('aria-pressed',String(S.ch.show.hs)); b.innerHTML='<i style="color:#d4af37"></i>مؤشر Hamoody';
    b.onclick=()=>{ S.ch.show.hs=!S.ch.show.hs; b.setAttribute('aria-pressed',String(S.ch.show.hs)); chartDraw(); }; lv.after(b); } }catch(e){} }; })(chartDraw);

/* ===== Heikin Ashi candles on the chart (toggle, saved) ===== */
S.ch.show.ha = store.get('gHA', true);
const HAC = new WeakMap();
function haOf(c){ const k=c.length+'|'+(c.length?c[c.length-1].c+'|'+c[c.length-1].h+'|'+c[c.length-1].l:''); const m=HAC.get(c); if(m&&m.k===k) return m.v;
  const v=[]; let po=0, pc=0; c.forEach((d,i)=>{ const hc=(d.o+d.h+d.l+d.c)/4, ho= i?(po+pc)/2:(d.o+d.c)/2; v.push(Object.assign({},d,{o:ho,c:hc,h:Math.max(d.h,ho,hc),l:Math.min(d.l,ho,hc)})); po=ho; pc=hc; });
  HAC.set(c,{k,v}); return v; }
chartDraw = (function(prev){ return function(){ const s=S.ch.show.ha&&cv&&W?series(S.asset,S.tf):null; const real=s&&s.c;
  if(real&&real.length) s.c=haOf(real);
  try{ prev(); } finally { if(real) s.c=real; }
  try{ const lv=$('view')&&$('view').querySelector('[data-show="lv"]');
    if(lv&&!$('view').querySelector('[data-show="ha"]')){ const b=document.createElement('button'); b.className='tog'; b.dataset.show='ha'; b.setAttribute('aria-pressed',String(S.ch.show.ha)); b.innerHTML='<i style="color:#7ddc8a"></i>شموع هايكن آشي';
      b.onclick=()=>{ S.ch.show.ha=!S.ch.show.ha; store.set('gHA',S.ch.show.ha); b.setAttribute('aria-pressed',String(S.ch.show.ha)); chartDraw(); }; lv.after(b); } }catch(e){} }; })(chartDraw);

/* ===== "مؤشر باقر" page: own icon on home, live XAU 5m Heikin Ashi chart with the Hamoody indicator ===== */
ROUTES.push({id:'hamoody', name:'مؤشر باقر', icon:'', hidden:true});
const HMx={B:[], sig:[], at:0, bw:5, off:0, raf:0, drag:null};
async function hmLoad(){ try{ const r=await fetch('https://biquote.io/api/XAUUSD/ohlc?interval=5m&limit=1000',{cache:'no-store'}); if(!r.ok) return;
  const j=await r.json(); const B=((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t);
  const closed=B.filter(b=>!b.open); HMx.sig=hsSignals(closed.map(b=>Object.assign({},b))); HMx.B=B; HMx.at=Date.now(); const k=$('hmInfo'); if(k) k.innerHTML=hmInfo(); }catch(e){} }
function hmInfo(){ const S2=HMx.sig, done=S2.filter(g=>g.st==='won'||g.st==='lost'), w=done.filter(g=>g.st==='won').length, g=S2[S2.length-1];
  const ST={pending:'⏳ بانتظار السعر',active:'🟢 مفتوحة',won:'✅ ربحت',lost:'❌ خسرت',expired:'⌛ انتهت'};
  return `${g?`<div class="hm-last ${g.d>0?'buy':'sell'}"><b>${g.d>0?'شراء':'بيع'} · ${ST[hmLive(g,S.price&&S.price.XAU)]||''}</b><span class="num">دخول ${g.en.toFixed(2)} · وقف ${g.sl.toFixed(2)} · هدف ${g.tp.toFixed(2)}</span><small>${gWhen(g.t)}</small></div>`:''}`; }
function hmTile(){ const g=HMx.sig[HMx.sig.length-1]||HS.sig[HS.sig.length-1];
  return `<a class="hm-tile" href="#hamoody"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>H</i></span><span class="hm-tx"><b>مؤشر باقر</b><small>الصفقات على الشارت · ذهب 5 دقائق</small></span>${g?`<span class="hm-tag ${g.d>0?'buy':'sell'}">${g.d>0?'شراء':'بيع'}</span>`:''}<span class="hm-live"></span></a>`; }
VIEWS.hamoody = function(){ return `<section class="hm-page">
  <header class="hm-head"><span class="hm-ic big"><img src="assets/me.jpg" alt=""><i>H</i></span><div><b>مؤشر باقر</b><small><span class="hm-live"></span> مباشر · XAU/USD · 5 دقائق · هايكن آشي</small></div></header>
  <div class="hm-chart"><canvas id="hmCv"></canvas></div>
  <div id="hmInfo">${hmInfo()}</div>
  <button class="hm-push" id="hmPush">${gic('bell',20)} تفعيل إشعار عند كل فرصة</button>
</section>`; };
function hmBars(){ const B=HMx.B.slice(); if(!B.length) return B; const p=S.price&&S.price.XAU, now=Date.now();
  if(p&&isFinite(p)){ const L5=B[B.length-1], k=Math.floor(now/300000)*300000;
    if(k>L5.t) B.push({t:k,o:L5.c,h:Math.max(L5.c,p),l:Math.min(L5.c,p),c:p,open:true}); else B[B.length-1]=Object.assign({},L5,{c:p,h:Math.max(L5.h,p),l:Math.min(L5.l,p)}); }
  return haOf(B); }
function hmDraw(){ const cvs=$('hmCv'); if(!cvs) return; const dpr=window.devicePixelRatio||1, w=cvs.clientWidth, h=cvs.clientHeight; if(!w||!h) return;
  if(cvs.width!==Math.round(w*dpr)){ cvs.width=Math.round(w*dpr); cvs.height=Math.round(h*dpr); }
  const x=cvs.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h);
  const B=hmBars(); if(B.length<5){ x.fillStyle='#9a8e72'; x.font='13px "Noto Sans Arabic"'; x.textAlign='center'; x.fillText('جارٍ جلب الشموع…',w/2,h/2); return; }
  const ax=58, tH=20, pw=w-ax, n=Math.max(10,Math.floor(pw/HMx.bw)); HMx.off=Math.max(0,Math.min(B.length-10,HMx.off));
  const i1=B.length-1-Math.round(HMx.off)+3, i0=Math.max(0,i1-n+1); let lo=1e9,hi=-1e9;
  for(let i=i0;i<=Math.min(i1,B.length-1);i++){ lo=Math.min(lo,B[i].l); hi=Math.max(hi,B[i].h); }
  const vis=HMx.sig.filter(g=>g.bt>=B[i0].t||g.st==='active'||g.st==='pending'); const lg=HMx.sig[HMx.sig.length-1]; if(lg&&(lg.bt>=B[i0].t||lg.st==='active'||lg.st==='pending')){ lo=Math.min(lo,lg.sl,lg.tp); hi=Math.max(hi,lg.sl,lg.tp); }
  { const z=HMx.sig.zone; if(z&&z.ok){ lo=Math.min(lo,z.zL); hi=Math.max(hi,z.zH); } } const pad=(hi-lo)*.08||1; lo-=pad; hi+=pad;
  const XI=i=>pw-(i1-i)*HMx.bw-HMx.bw/2, YP=p=>8+(hi-p)/(hi-lo)*(h-tH-16);
  const step=niceStep((hi-lo)/6); x.font='10px "Inter"'; x.textBaseline='middle'; x.textAlign='left';
  for(let v=Math.ceil(lo/step)*step; v<=hi; v+=step){ const y=Math.round(YP(v))+.5; x.strokeStyle='rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(0,y); x.lineTo(pw,y); x.stroke(); x.fillStyle='#8c826b'; x.fillText(v.toFixed(step<1?2:0),pw+6,y); }
  x.textAlign='center'; const ev=Math.max(1,Math.ceil(70/HMx.bw)); for(let i=i0;i<=i1&&i<B.length;i++){ if(i%ev) continue; const d=new Date(B[i].t); x.fillStyle='#6f6754'; x.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),XI(i),h-tH/2); }
  const idx=t=>{ let a=0,b=B.length-1; if(t<B[0].t) return -1; while(a<b){ const m=(a+b+1)>>1; if(B[m].t<=t) a=m; else b=m-1; } return a; };
  x.save(); x.beginPath(); x.rect(0,0,pw,h-tH); x.clip();
  vis.forEach(g=>{ const i=idx(g.bt), za=Math.max(0,idx(g.zt)), buy=g.d>0; if(i<0) return; const xa=XI(za), xb=XI(i);
    x.fillStyle=buy?'rgba(125,220,138,.13)':'rgba(255,107,107,.13)'; x.fillRect(xa,YP(g.zH),xb-xa,YP(g.zL)-YP(g.zH)); x.strokeStyle=buy?'rgba(125,220,138,.5)':'rgba(255,107,107,.5)'; x.strokeRect(xa,YP(g.zH),xb-xa,YP(g.zL)-YP(g.zH)); });
  hmZoneDraw(x,HMx.sig.zone,XI,YP,idx,pw);
  const pLive=S.price&&S.price.XAU; vis.forEach(g=>{ g.stL=hmLive(g,pLive); });
  const bw=Math.max(1,Math.floor(HMx.bw*.64));
  for(let i=i0;i<=i1&&i<B.length;i++){ const d=B[i], cx=Math.round(XI(i)), up=d.c>=d.o, col=up?'#7ddc8a':'#ff6b6b'; x.strokeStyle=col; x.fillStyle=col; x.beginPath(); x.moveTo(cx+.5,YP(d.h)); x.lineTo(cx+.5,YP(d.l)); x.stroke(); const y1=YP(Math.max(d.o,d.c)), y2=YP(Math.min(d.o,d.c)); x.fillRect(cx-bw/2+.5,y1,bw,Math.max(1,y2-y1)); }
  vis.forEach(g=>{ const i=idx(g.bt); if(i<0) return; const cx=XI(i), buy=g.d>0, live=g.stL==='pending'||g.stL==='active', xe= live?pw:Math.min(pw,cx+HMx.bw*12);
    [[g.tp,'#7ddc8a',[]],[g.en,'#d4af37',[5,3]],[g.sl,'#ff6b6b',[]]].forEach(([p,c,ds])=>{ const y=Math.round(YP(p))+.5; x.globalAlpha=live?1:.5; x.strokeStyle=c; x.setLineDash(ds); x.lineWidth=1.2; x.beginPath(); x.moveTo(cx,y); x.lineTo(xe,y); x.stroke(); }); x.setLineDash([]); x.globalAlpha=1;
    const fl=(p,t,bg)=>{ const y=YP(p), fx=xe-34; x.fillStyle=bg; x.beginPath(); x.moveTo(fx,y-8); x.lineTo(fx+28,y-8); x.lineTo(fx+28,y+8); x.lineTo(fx,y+8); x.lineTo(fx-6,y); x.closePath(); x.fill(); x.fillStyle='#fff'; x.font='700 9px "Inter"'; x.textAlign='center'; x.fillText(t,fx+13,y); };
    if(g.stL!=='expired'){ fl(g.tp,'TP','#2f6bff'); fl(g.sl,'SL','#e5484d'); }
    const d=B[i], sz=6, ty= buy?YP(d.l)+12:YP(d.h)-12, col=buy?'#7ddc8a':'#ff6b6b'; x.fillStyle=col; x.beginPath(); if(buy){ x.moveTo(cx,ty-sz); x.lineTo(cx-sz,ty+sz); x.lineTo(cx+sz,ty+sz); } else { x.moveTo(cx,ty+sz); x.lineTo(cx-sz,ty-sz); x.lineTo(cx+sz,ty-sz); } x.closePath(); x.fill();
    const mk={won:'+2R',lost:'−1R'}[g.stL]; x.font='700 10px "Inter"'; x.textBaseline=buy?'top':'bottom'; x.fillStyle='#f5efe0'; x.fillText(buy?'B':'S',cx,buy?ty+sz+2:ty-sz-2); if(mk){ x.fillStyle=g.stL==='won'?'#7ddc8a':'#ff6b6b'; x.fillText(mk,cx,buy?ty+sz+14:ty-sz-14); } x.textBaseline='middle'; });
  x.restore();
  const lc=B[B.length-1], ly=YP(lc.c), lcol=lc.c>=lc.o?'#7ddc8a':'#ff6b6b'; const real=(S.price&&S.price.XAU)||HMx.B[HMx.B.length-1].c;
  x.strokeStyle=lcol; x.setLineDash([2,3]); x.beginPath(); x.moveTo(0,Math.round(YP(real))+.5); x.lineTo(pw,Math.round(YP(real))+.5); x.stroke(); x.setLineDash([]);
  const tg=(p,bg,fg,t)=>{ const y=YP(p); if(y<4||y>h-tH) return; x.fillStyle=bg; x.fillRect(pw+1,y-9,ax-2,18); x.fillStyle=fg; x.font='700 10px "Inter"'; x.textAlign='left'; x.fillText((t?t+' ':'')+p.toFixed(2),pw+4,y); };
  if(lg&&(lg.stL==='pending'||lg.stL==='active')){ tg(lg.tp,'#2f6bff','#fff','TP'); tg(lg.sl,'#e5484d','#fff','SL'); tg(lg.en,'#d4af37','#1e1503',''); }
  tg(real,lcol,'#050403',''); }
AFTER.hamoody = function(){ const cvs=$('hmCv'); if(!cvs) return; if(!HMx.B.length||Date.now()-HMx.at>60000) hmLoad();
  cancelAnimationFrame(HMx.raf); let lt=0; const loop=t=>{ if(S.route!=='hamoody'||!$('hmCv')) return; if(t-lt>250){ lt=t; hmDraw(); if((HMx.k=(HMx.k||0)+1)%20===0){ const k=$('hmInfo'); if(k) k.innerHTML=hmInfo(); } } HMx.raf=requestAnimationFrame(loop); }; HMx.raf=requestAnimationFrame(loop);
  const pts=new Map(); let pinch=null;
  cvs.onpointerdown=e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,e.clientX); if(pts.size===2){ const v=[...pts.values()]; pinch={d:Math.abs(v[0]-v[1])||1,bw:HMx.bw}; } else HMx.drag={x:e.clientX,off:HMx.off}; };
  cvs.onpointermove=e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,e.clientX); if(pinch&&pts.size===2){ const v=[...pts.values()]; HMx.bw=Math.max(3,Math.min(24,pinch.bw*(Math.abs(v[0]-v[1])||1)/pinch.d)); } else if(HMx.drag) HMx.off=HMx.drag.off+(e.clientX-HMx.drag.x)/HMx.bw; hmDraw(); };
  cvs.onpointerup=cvs.onpointercancel=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size) HMx.drag=null; };
  cvs.onwheel=e=>{ e.preventDefault(); HMx.bw=Math.max(3,Math.min(24,HMx.bw*(e.deltaY>0?.9:1.1))); hmDraw(); };
  $('hmPush').onclick=async e=>{ const b=e.currentTarget; b.disabled=true; let ok=false; try{ if('Notification' in window&&Notification.permission!=='granted') await Notification.requestPermission(); ok=await enablePush(); }catch(x){} b.disabled=false; b.textContent= ok?'✅ الإشعارات مفعّلة: يصلك تنبيه عند كل فرصة':'تعذّر التفعيل — '+(gPushErr||'حاول مرة أخرى'); }; };
setInterval(()=>{ if(!document.hidden&&(S.route==='hamoody'||S.route==='home')) hmLoad(); }, 30000);
VIEWS.home = (function(prev){ return function(){ return prev().replace('<div class="g3qs">', hmTile()+'<div class="g3qs">'); }; })(VIEWS.home);

/* ===== Push subscribe, robust for iPhone: wait for the active service worker, retry with a fresh subscription, say why it failed ===== */
let gPushErr='';
let gPushRenew=false; const b64uFromBuf=b=>{ let t=''; new Uint8Array(b).forEach(x=>t+=String.fromCharCode(x)); return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
enablePush = async function(){ gPushErr=''; let step='بدء';
  try{
    if(!window.PUSH_WORKER){ gPushErr='إعداد الإشعارات غير محمّل'; return false; }
    if(!('serviceWorker' in navigator)||!('PushManager' in window)){ gPushErr='افتح التطبيق من أيقونته على الشاشة الرئيسية (وليس من Safari)'; return false; }
    if(!('Notification' in window)||Notification.permission!=='granted'){ let r='default'; try{ r=await Notification.requestPermission(); }catch(e){} if(r!=='granted'){ gPushErr='الإذن مرفوض: الإعدادات ← الإشعارات ← Baqer Sniper ← سماح'; return false; } }
    step='تسجيل sw'; try{ await navigator.serviceWorker.register('sw.js'); }catch(e){ await new Promise(r=>setTimeout(r,1500)); await navigator.serviceWorker.register('sw.js'); }
    step='تجهيز sw';
    const reg=await Promise.race([navigator.serviceWorker.ready, new Promise((_,j)=>setTimeout(()=>j(new Error('sw')),15000))]);
    step='مفتاح الخادم'; let key; try{ key=(await (await fetch(PUSH_WORKER+'/vapid-public',{cache:'no-store'})).json()).key; }catch(e){ gPushErr='تعذّر الوصول لخادم الإشعارات'; return false; }
    let sub=await reg.pushManager.getSubscription();
    const opts={userVisibleOnly:true, applicationServerKey:b64uToU8(key)};
    // A subscription made with an older server key is rejected by Apple/Google: renew it.
    try{ const ok=sub&&sub.options&&sub.options.applicationServerKey; if(sub&&(gPushRenew||(ok&&b64uFromBuf(ok)!==key.replace(/=+$/,'')))){ gPushRenew=false; await sub.unsubscribe().catch(()=>{}); sub=null; } }catch(e){}
    step='اشتراك Apple'; if(!sub){ try{ sub=await reg.pushManager.subscribe(opts); }catch(e){ await new Promise(r=>setTimeout(r,1500)); const o=await reg.pushManager.getSubscription(); if(o) await o.unsubscribe().catch(()=>{}); sub=await reg.pushManager.subscribe(opts); } }
    step='تسجيل بالخادم';
    const r=await fetch(PUSH_WORKER+'/subscribe',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sub)});
    if(!r.ok){ store.set('pushPending',1); gPushErr= r.status===503?'خادم الإشعارات ممتلئ اليوم · سيُسجَّل هاتفك تلقائياً بعد منتصف الليل UTC':'الخادم رفض الاشتراك ('+r.status+')'; return false; }
    store.set('pushPending',0); store.set('pushRegAt',Date.now());
    S.prefs.push=true; store.set('prefs',S.prefs); return true;
  }catch(e){ gPushErr='خطأ ['+step+']: '+String(e&&(e.name&&e.name!=='TypeError'?e.name+' ':'')+(e&&e.message||e)).slice(0,90); return false; } };

/* ===== Live congestion zone + live trade status (price ticks between refreshes) ===== */
function hmLive(g,p){ if(!p||!(g.st==='pending'||g.st==='active')) return g.st; let st=g.st;
  if(st==='pending' && (g.d>0? p<=g.en : p>=g.en)) st='active';
  if(st==='active'){ if(g.d>0? p<=g.sl : p>=g.sl) return 'lost'; if(g.d>0? p>=g.tp : p<=g.tp) return 'won'; } return st; }
function hmZoneDraw(x,z,XI,YP,idx,pw){ if(!z||!z.ok) return; const xa=XI(Math.max(0,idx(z.zt))), y1=YP(z.zH), y2=YP(z.zL);
  x.save(); x.fillStyle='rgba(212,175,55,.10)'; x.fillRect(xa,y1,pw-xa,y2-y1); x.strokeStyle='rgba(212,175,55,.8)'; x.setLineDash([6,4]); x.lineWidth=1.2; x.strokeRect(xa,y1,pw-xa,y2-y1); x.setLineDash([]);
  x.fillStyle='#f6e3a1'; x.font='700 10px "Noto Sans Arabic"'; x.textAlign='left'; x.textBaseline='bottom'; x.fillText(z.forming?'نطاق آسيا يتكوّن الآن':'نطاق آسيا · انتظر الكسر (حتى 12:00 UTC)', xa+4, y1-3); x.restore(); }

/* ===== Owner panel: send a notification to every user; owner shortcut on home ===== */
VIEWS.admin = (function(prev){ return function(){ const h=prev(); if(!S.isOwner) return h;
  const sec=`<section class="card pad bc-card"><div class="sechead"><h2>📣 إرسال إشعار لكل المستخدمين</h2></div>
    <label class="field">العنوان<input id="bcT" maxlength="80" placeholder="مثال: فرصة ذهب الآن"></label>
    <label class="field" style="margin-top:10px">النص<textarea id="bcB" rows="3" maxlength="240" class="ta" placeholder="اكتب رسالتك للمتابعين"></textarea></label>
    <label class="field" style="margin-top:10px">عند الضغط يفتح<select id="bcU"><option value="/">الرئيسية</option><option value="/#hamoody">مؤشر باقر (الشارت)</option><option value="/#signals">الصفقات</option><option value="/#chart">الشارت</option></select></label>
    <button class="btn" id="bcSend" style="width:100%;margin-top:12px">إرسال الآن</button>
    <p class="note" id="bcMsg" style="margin-top:8px">يصل فوراً لكل من فعّل الإشعارات على هاتفه. من لم يفعّلها لن يصله.</p></section>`;
  const i=h.indexOf('</section>'); return i<0? h+sec : h.slice(0,i+10)+sec+h.slice(i+10); }; })(VIEWS.admin);
AFTER.admin = (function(prev){ return function(){ if(prev) prev(); const b=$('bcSend'); if(!b) return;
  b.onclick=async()=>{ const t=$('bcT').value.trim(), bd=$('bcB').value.trim(), m=$('bcMsg'); if(!t&&!bd){ m.textContent='اكتب العنوان أو النص'; return; }
    b.disabled=true; m.textContent='جارٍ الإرسال…';
    try{ const r=await fetch('/api/app/broadcast',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:t,body:bd,url:$('bcU').value})}); const j=await r.json().catch(()=>({}));
      if(r.ok&&j.ok){ m.textContent='✅ أُرسل إلى '+j.sent+' من '+j.total+' هاتف مشترك بالإشعارات'; $('bcT').value=''; $('bcB').value=''; } else m.textContent='تعذّر الإرسال ('+(j.error||r.status)+')'; }
    catch(e){ m.textContent='تعذّر الاتصال'; } b.disabled=false; }; }; })(AFTER.admin);
VIEWS.home = (function(prev){ return function(){ const h=prev(); return S.isOwner? h.replace('<div class="g3qs">', `<a class="hm-tile own" href="#admin"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>⚙</i></span><span class="hm-tx"><b>لوحة التحكم</b><small>إشعارات لكل المستخدمين · إشارات · الصيانة</small></span></a><div class="g3qs">`) : h; }; })(VIEWS.home);

/* ===== Remove the old robot / old plan from the chart page; the indicator replaces them ===== */
VIEWS.analysis = (function(prev){ return function(){ let h=prev();
  h=h.replace(/<div class="rb-card"><div class="rb-row"><b>صفقة (بيع|شراء)[\s\S]*?id="anOpen"[\s\S]*?<\/button><\/div>/,'');
  h=h.replace(/<button class="btn ghost" id="anRobot"[\s\S]*?<\/button>/,'');
  h=h.replace(/<p class="rb-note">[\s\S]*?<\/p>/,'');
  h=h.replace('<div class="rb-btns">', hmTile()+'<div class="rb-btns">');
  return h; }; })(VIEWS.analysis);
VIEWS.home = (function(prev){ return function(){ return prev().replace(/<a class="g3q" href="#robot"[\s\S]*?<\/a>/, m=>m.replace('#robot','#hamoody').replace(/<span class="g3qi">[\s\S]*?<\/span><span>[^<]*<\/span>/,`<span class="g3qi">${gic('chart',28,1.7)}</span><span>مؤشر باقر</span>`)); }; })(VIEWS.home);
S.ch.show.lv=false;

/* ===== Hamoody v3: Asia-session congestion box + London breakout, retest entry (best of the 1-year tests) ===== */
function asiaSignals(B){ const P={end:6,win:12,conf:0.2,eo:0.2,tp:2,wait:24,mb:288}; const out=[];
  let a=0,e50=0,e200=0; const k50=2/51,k200=2/201;
  B.forEach((b,i)=>{ const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a=i<14?(a*i+tr)/(i+1):(a*13+tr)/14; b.atr=a; e50=i?b.c*k50+e50*(1-k50):b.c; e200=i?b.c*k200+e200*(1-k200):b.c; b.e50=e50; b.e200=e200; });
  let day=null,hi=-1e9,lo=1e9,t0=0,done=false,busy=-1,zone=null;
  for(let i=0;i<B.length;i++){ const b=B[i], h=new Date(b.t).getUTCHours(), dk=Math.floor(b.t/864e5);
    if(dk!==day){ day=dk; hi=-1e9; lo=1e9; t0=b.t; done=false; }
    if(h<P.end){ hi=Math.max(hi,b.h); lo=Math.min(lo,b.l); zone={zt:t0,zH:hi,zL:lo,ok:true,forming:true}; continue; }
    zone= (hi>lo && !done && h<P.win)? {zt:t0,zH:hi,zL:lo,ok:true,forming:false} : (zone&&zone.zt===t0? Object.assign({},zone,{ok:false}) : null);
    if(i<200||done||h>=P.win||i<=busy||!(hi>lo)) continue;
    let d=0; if(b.c>hi+b.atr*P.conf) d=1; else if(b.c<lo-b.atr*P.conf) d=-1; if(!d) continue;
    if(d>0? !(b.e50>b.e200) : !(b.e50<b.e200)) continue; done=true;
    const edge=d>0?hi:lo, en=edge+d*b.atr*P.eo, sl=(hi+lo)/2, risk=Math.abs(en-sl), g={t:b.t+300000, bt:b.t, zt:t0, zH:hi, zL:lo, d, en, sl, tp:en+d*risk*P.tp, st:'pending'};
    let k=i+1; for(;k<B.length;k++){ const x=B[k];
      if(g.st==='pending'){ if(d>0?x.l<=en:x.h>=en){ g.st='active'; g.ft=x.t; if(d>0?x.l<=g.sl:x.h>=g.sl){ g.st='lost'; break; } continue; } else if(k-i>=P.wait){ g.st='expired'; break; } else continue; }
      if(d>0){ if(x.l<=g.sl){g.st='lost';break;} if(x.h>=g.tp){g.st='won';break;} } else { if(x.h>=g.sl){g.st='lost';break;} if(x.l<=g.tp){g.st='won';break;} }
      if(k-i>=P.mb){ g.st=(x.c-en)*d>0?'won':'lost'; g.timeout=true; g.ex=x.c; break; } }
    busy=k; out.push(g); zone=Object.assign({},zone,{ok:false}); }
  if(zone) out.zone=zone; return out; }
hsSignals = B=>{ const s=asiaSignals(B), o=[]; if(s.zone) o.zone=Object.assign({},s.zone,{ok:false}); return o; };   // Baqer gold off (owner, 2026-12-23): the box shows, no trades

/* ===== Indicator page v2: clean live chart for US30 / US500 / US100 / gold ===== */
const H2A={US30:{sym:'US30',name:'داو جونز',dec:1}, US500:{sym:'US500',name:'إس آند بي 500',dec:1}, US100:{sym:'USTEC',name:'ناسداك 100',dec:1}, XAU:{sym:'XAUUSD',name:'الذهب',dec:2}};
const H2={a:store.get('h2a','US500'), tf:store.get('h2tf','5m'), B:[], sig:[], at:0, bw:7, off:0, hv:null, ha:store.get('h2ha',true), raf:0, k:0};

/* US30 / US500 / US100: A = pre-market range (08:00-09:30 NY) breakout; B = opening range (09:30-10:00) breakout, limit retest of the edge; both only on the side of yesterday close */
const ETF = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit', hour12: false });
function idxSignals(B, dATR){ const SET=[{k:'A',rs:480,re:570,ts:570,te:585,conf:0.2,tp:4,lim:false,sl:'opp',bw:0.35},{k:'B',rs:570,re:600,ts:600,te:660,conf:0.5,tp:2,lim:true,sl:'mid',bw:0.3}], exitM=955, out=[]; let a=0;
  B.forEach((b,i)=>{ const p=Object.fromEntries(ETF.formatToParts(new Date(b.t)).map(x=>[x.type,x.value])); b.day=p.year+p.month+p.day; b.m=(+p.hour%24)*60+(+p.minute);
    const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a=i<14?(a*i+tr)/(i+1):(a*13+tr)/14; b.atr=a; });
  const days=[]; let cur=null; B.forEach((b,k)=>{ if(!cur||cur.day!==b.day){ cur={day:b.day,i0:k,i1:k}; days.push(cur); } cur.i1=k; });
  let prevClose=null, zone=null;
  days.forEach(D=>{ let rthClose=null, took=false; for(let k=D.i0;k<=D.i1;k++){ const b=B[k]; if(b.m>=570&&b.m<960) rthClose=b.c; } const last=B[D.i1];
    SET.forEach(P=>{ let hi=-1e12,lo=1e12,n=0,zt=0; for(let k=D.i0;k<=D.i1;k++){ const b=B[k]; if(b.m>=P.rs&&b.m<P.re){ if(!n) zt=b.t; hi=Math.max(hi,b.h); lo=Math.min(lo,b.l); n++; } }
      const wide = dATR>0 && (hi-lo)>dATR*P.bw;
      if(n>=2&&(P.k==='A'||last.m<P.te)) zone={zt,zH:hi,zL:lo,ok: last.m<P.te && !wide, forming: last.m<P.re};
      if(n<2||prevClose==null||wide||took) return;   // one trade a day: set B only when set A gave none
      let sH=false, sL=false;
      for(let k=D.i0;k<=D.i1;k++){ const b=B[k]; if(b.m<P.ts) continue; if(b.m>=P.te) break;
        let d=0; if(b.c>hi+b.atr*P.conf) d=1; else if(b.c<lo-b.atr*P.conf) d=-1;
        if(!d){ if(b.h>hi) sH=true; if(b.l<lo) sL=true; continue; }
        if(d>0?sL:sH) break;
        if(d>0? b.c<prevClose : b.c>prevClose) continue;
        const en=P.lim?(d>0?hi:lo):b.c, sl=P.sl==='mid'?(hi+lo)/2:(d>0?lo:hi), risk=Math.abs(en-sl); if(risk<=0) break;
        const g={t:b.t+300000, bt:b.t, zt, zH:hi, zL:lo, d, en, sl, tp:en+d*risk*P.tp, st:P.lim?'pending':'active', set:P.k}; if(!P.lim) g.ft=b.t;
        for(let j=k+1;j<=D.i1;j++){ const x=B[j]; if(x.m>=exitM){ if(g.st==='active'){ g.st=(x.o-en)*d>0?'won':'lost'; g.timeout=true; g.ex=x.o; } else g.st='expired'; break; }
          if(g.st==='pending'){ if(d>0?x.l<=en:x.h>=en){ g.st='active'; g.ft=x.t; if(d>0?x.l<=g.sl:x.h>=g.sl){ g.st='lost'; break; } continue; } if(j-k>=12){ g.st='expired'; break; } continue; }
          if(d>0){ if(x.l<=g.sl){g.st='lost';break;} if(x.h>=g.tp){g.st='won';break;} } else { if(x.h>=g.sl){g.st='lost';break;} if(x.l<=g.tp){g.st='won';break;} } }
        if(g.st!=='expired'){ out.push(g); took=true; } if(zone&&zone.zt===zt) zone=Object.assign({},zone,{ok:false}); break; } });
    if(rthClose!=null&&last.m>=955) prevClose=rthClose; else if(rthClose!=null&&D!==days[days.length-1]) prevClose=rthClose; });
  out.sort((x,y)=>x.t-y.t); if(zone) out.zone=zone; return out; }
/* US100 false break of the pre-market box (08:00-09:30 NY): price pokes out of one side, comes back in, and a candle closes past the previous candle -> trade the other way (only with yesterday's close side). Stop beyond the false-break extreme, target = other side of the box, closed 15:55. */
function fbSignals(B){ const out=[]; let a=0, prevClose=null;
  const X=B.map((b,i)=>{ const p=Object.fromEntries(ETF.formatToParts(new Date(b.t)).map(x=>[x.type,x.value])); const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a=i<14?(a*i+tr)/(i+1):(a*13+tr)/14;
    return {t:b.t,o:b.o,h:b.h,l:b.l,c:b.c,day:p.year+p.month+p.day,m:(+p.hour%24)*60+(+p.minute),atr:a}; });
  const days=[]; let cur=null; X.forEach((b,k)=>{ if(!cur||cur.day!==b.day){ cur={day:b.day,i0:k,i1:k}; days.push(cur); } cur.i1=k; });
  days.forEach(D=>{ let rthClose=null; for(let k=D.i0;k<=D.i1;k++){ if(X[k].m>=570&&X[k].m<960) rthClose=X[k].c; }
    let hi=-1e12,lo=1e12,n=0,zt=0; for(let k=D.i0;k<=D.i1;k++){ const b=X[k]; if(b.m>=480&&b.m<570){ if(!n) zt=b.t; hi=Math.max(hi,b.h); lo=Math.min(lo,b.l); n++; } }
    if(n>=2&&prevClose!=null){ let xh=-1e12,xl=1e12,sH=false,sL=false;
      for(let k=Math.max(D.i0,1);k<=D.i1;k++){ const b=X[k], pb=X[k-1]; if(b.m<570) continue; if(b.m>=690) break;
        xh=Math.max(xh,b.h); xl=Math.min(xl,b.l); if(b.h>hi) sH=true; if(b.l<lo) sL=true;
        const d= sH&&b.c<hi&&b.c<pb.l ? -1 : sL&&b.c>lo&&b.c>pb.h ? 1 : 0; if(!d) continue;
        if(d>0? b.c<prevClose : b.c>prevClose) continue;
        const en=b.c, sl=d<0? xh+b.atr*0.05 : xl-b.atr*0.05, risk=Math.abs(en-sl), tp=d<0?lo:hi; if(risk<=0||(tp-en)*d/risk<0.5) break;
        const g={t:b.t+300000, bt:b.t, ft:b.t, zt, zH:hi, zL:lo, d, en, sl, tp, st:'active', set:'F'};
        for(let j=k+1;j<=D.i1;j++){ const x=X[j]; if(x.m>=955){ g.st=(x.o-en)*d>0?'won':'lost'; g.timeout=true; g.ex=x.o; break; }
          if(d>0){ if(x.l<=sl){g.st='lost';break;} if(x.h>=tp){g.st='won';break;} } else { if(x.h>=sl){g.st='lost';break;} if(x.l<=tp){g.st='won';break;} } }
        out.push(g); break; } }
    const last=X[D.i1]; if(rthClose!=null&&(last.m>=955||D!==days[days.length-1])) prevClose=rthClose; });
  return out; }
function dailyATR(bars){ const D=bars.filter(b=>!b.open); let a=null; D.forEach((b,i)=>{ if(!i) return; const t=Math.max(b.h-b.l,Math.abs(b.h-D[i-1].c),Math.abs(b.l-D[i-1].c)); a=a==null?t:(a*13+t)/14; }); return a||0; }
H2.datr={};
H2.fn = (a,B)=> a==='XAU'? hsSignals(B) : a==='US30'? (s=>{ const o=[]; if(s.zone) o.zone=Object.assign({},s.zone,{ok:false}); return o; })(idxSignals(B, H2.datr[a]||0)) : a==='US100'? (s=>{ const o=s.concat(fbSignals(B)).sort((x,y)=>x.t-y.t); if(s.zone) o.zone=s.zone; return o; })(idxSignals(B, H2.datr[a]||0)) : idxSignals(B, H2.datr[a]||0);
async function h2Daily(a){ if(a==='XAU'||H2.datr[a+'_t']>Date.now()-36e5) return; try{ const r=await fetch('https://biquote.io/api/'+H2A[a].sym+'/ohlc?interval=1d&limit=40',{cache:'no-store'}); if(!r.ok) return; const j=await r.json();
  H2.datr[a]=dailyATR(((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>b.c>0).sort((x,y)=>x.t-y.t)); H2.datr[a+'_t']=Date.now(); }catch(e){} }
async function h2Load(full){ const A=H2A[H2.a]; try{ if(full) await h2Daily(H2.a); const r=await fetch('https://biquote.io/api/'+A.sym+'/ohlc?interval='+H2.tf+'&limit='+(full?1000:3),{cache:'no-store'}); if(!r.ok) return;
  const j=await r.json(), a0=H2.a, tf0=H2.tf; if(a0!==H2.a||tf0!==H2.tf) return;
  const nb=((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t);
  if(full||!H2.B.length){
    // The indicator's rules are made for 5-minute candles: signals always come from 5m bars, whatever timeframe the chart shows.
    let sb=nb; if(H2.tf!=='5m'){ sb=[]; try{ const r5=await fetch('https://biquote.io/api/'+A.sym+'/ohlc?interval=5m&limit=1000',{cache:'no-store'}); if(r5.ok){ const j5=await r5.json();
      sb=((j5&&j5.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t); } }catch(e){} }
    if(a0!==H2.a||tf0!==H2.tf) return;
    H2.B=nb; H2.sig=H2.fn(H2.a, sb.filter(b=>!b.open).map(b=>Object.assign({},b))); H2.at=Date.now(); }
  else { nb.forEach(b=>{ const i=H2.B.findIndex(x=>x.t===b.t); if(i>=0) H2.B[i]=b; else if(b.t>H2.B[H2.B.length-1].t){ H2.B.push(b); } }); }
  h2Quote(); }catch(e){} }
function h2Quote(){ const B=H2.B; if(!B.length) return; const A=H2A[H2.a], L0=B[B.length-1], ref=B.find(b=>b.t>=L0.t-864e5)||B[0], ch=(L0.c-ref.o)/ref.o*100;
  const px=$('h2Px'), cg=$('h2Chg'); if(px) px.textContent=L0.c.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec}); if(cg){ cg.textContent=(ch>=0?'+':'')+ch.toFixed(2)+'%'; cg.className='h2-chg '+(ch>=0?'up':'dn'); } }
function h2SigHtml(){ const g=H2.sig[H2.sig.length-1], A=H2A[H2.a], z=H2.sig.zone;
  const ST={pending:['بانتظار الدخول','wait'],active:['الصفقة مفتوحة','live'],won:['وصلت الهدف','won'],lost:['ضربت الوقف','lost'],expired:['انتهت دون دخول','off']};
  const zoneTxt= z&&z.ok? `<div class="h2-zone"><span></span>${z.forming?'منطقة التجميع تتكوّن الآن':'منطقة تجميع جاهزة · انتظر الكسر'}</div>` : '';
  if(H2.a==='US30') return `<div class="h2-card"><p class="h2-mu">المؤشر متوقف على US30 مؤقتاً: لم يكن رابحاً في الاختبار. استعمل US500 أو US100.</p></div>`;
  if(!g) return zoneTxt+`<div class="h2-card"><p class="h2-mu">لا توجد إشارة بعد على ${A.name}</p></div>`;
  const st=ST[g.st]||['',''], f=v=>v.toFixed(A.dec);
  return zoneTxt+`<div class="h2-card ${g.d>0?'buy':'sell'}"><div class="h2-ch"><span class="h2-dir">${g.d>0?'▲ شراء':'▼ بيع'}</span><span class="h2-st ${st[1]}">${st[0]}</span><small>${gWhen(g.t)}</small></div>
   <div class="h2-lv"><div><small>الدخول</small><b class="num">${f(g.en)}</b></div><div><small>الوقف</small><b class="num dn2">${f(g.sl)}</b></div><div><small>الهدف</small><b class="num up2">${f(g.tp)}</b></div></div></div>`; }
VIEWS.hamoody = function(){ const chip=(k)=>`<button data-h2a="${k}" class="${H2.a===k?'on':''}">${k==='XAU'?'الذهب':k}</button>`;
  return `<section class="h2p">
  <header class="h2-top"><div class="h2-id"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>H</i></span><div><b>مؤشر باقر</b><small><span class="hm-live"></span> مباشر</small></div></div>
    <button class="h2-bell" id="h2Push" aria-label="إشعارات">${gic('bell',22)}</button></header>
  <div class="h2-assets">${['US30','US500','US100','XAU'].map(chip).join('')}</div>
  <div class="h2-quote"><div><small>${H2A[H2.a].name} · ${H2.a==='XAU'?'XAU/USD':H2.a}</small><b class="num" id="h2Px">—</b></div><span class="h2-chg" id="h2Chg"></span>
    <div class="h2-tf">${['5m','15m'].map(t=>`<button data-h2tf="${t}" class="${H2.tf===t?'on':''}">${t}</button>`).join('')}<button id="h2Ha" class="${H2.ha?'on':''}">HA</button></div></div>
  <div class="h2-chart"><canvas id="h2Cv"></canvas><div class="h2-ohlc num" id="h2Ohlc"></div></div>
  <div id="h2Sig">${h2SigHtml()}</div>
  <p class="h2-msg" id="h2Msg"></p>
</section>`; };
function h2Draw(){ const cvs=$('h2Cv'); if(!cvs) return; const dpr=window.devicePixelRatio||1, w=cvs.clientWidth, h=cvs.clientHeight; if(!w||!h) return;
  if(cvs.width!==Math.round(w*dpr)||cvs.height!==Math.round(h*dpr)){ cvs.width=Math.round(w*dpr); cvs.height=Math.round(h*dpr); }
  const x=cvs.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h); const A=H2A[H2.a];
  const raw=H2.B; if(raw.length<5){ x.fillStyle='#8c826b'; x.font='13px "Noto Sans Arabic"'; x.textAlign='center'; x.fillText('جارٍ تحميل الشارت…',w/2,h/2); return; }
  const B=H2.ha?haOf(raw):raw, ax=62, tH=22, pw=w-ax, ph=h-tH, n=Math.max(12,Math.floor(pw/H2.bw)); H2.off=Math.max(-8,Math.min(B.length-12,H2.off));
  const i1=B.length-1-Math.round(H2.off)+4, i0=Math.max(0,i1-n+1); let lo=1e12,hi=-1e12;
  for(let i=i0;i<=Math.min(i1,B.length-1);i++){ lo=Math.min(lo,B[i].l); hi=Math.max(hi,B[i].h); }
  const idx=t=>{ let a=0,b=B.length-1; if(t<B[0].t) return -1; while(a<b){ const m=(a+b+1)>>1; if(B[m].t<=t) a=m; else b=m-1; } return a; };
  const vis=H2.sig.filter(g=>g.bt>=B[i0].t||g.st==='active'||g.st==='pending'), lg=H2.sig[H2.sig.length-1], z=H2.sig.zone;
  if(lg&&(lg.st==='active'||lg.st==='pending')){ lo=Math.min(lo,lg.sl,lg.tp); hi=Math.max(hi,lg.sl,lg.tp); } if(z&&z.ok){ lo=Math.min(lo,z.zL); hi=Math.max(hi,z.zH); }
  const pad=(hi-lo)*.07||1; lo-=pad; hi+=pad;
  const XI=i=>pw-(i1-i)*H2.bw-H2.bw/2, YP=p=>10+(hi-p)/(hi-lo)*(ph-20);
  // grid + axes
  const step=niceStep((hi-lo)/6); x.font='10.5px Inter, sans-serif'; x.textBaseline='middle'; x.textAlign='left';
  for(let v=Math.ceil(lo/step)*step; v<=hi; v+=step){ const y=Math.round(YP(v))+.5; x.strokeStyle='rgba(255,255,255,.045)'; x.beginPath(); x.moveTo(0,y); x.lineTo(pw,y); x.stroke(); x.fillStyle='#7d7563'; x.fillText(v.toFixed(step<1?2:0),pw+8,y); }
  x.textAlign='center'; const ev=Math.max(1,Math.ceil(80/H2.bw)); for(let i=i0;i<=i1&&i<B.length;i++){ if(i%ev) continue; const d=new Date(B[i].t), cx=XI(i); x.strokeStyle='rgba(255,255,255,.03)'; x.beginPath(); x.moveTo(cx,0); x.lineTo(cx,ph); x.stroke(); x.fillStyle='#6f6754'; x.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),cx,h-tH/2); }
  x.strokeStyle='rgba(212,175,55,.18)'; x.beginPath(); x.moveTo(pw+.5,0); x.lineTo(pw+.5,h); x.moveTo(0,ph+.5); x.lineTo(w,ph+.5); x.stroke();
  x.save(); x.beginPath(); x.rect(0,0,pw,ph); x.clip();
  x.fillStyle='rgba(212,175,55,.045)'; x.font='700 40px Inter, sans-serif'; x.textAlign='center'; x.fillText(H2.a==='XAU'?'XAU/USD':H2.a,pw/2,ph/2);
  // zones
  if(z&&z.ok){ const xa=XI(Math.max(0,idx(z.zt))), y1=YP(z.zH), y2=YP(z.zL); const gr=x.createLinearGradient(xa,0,pw,0); gr.addColorStop(0,'rgba(212,175,55,.16)'); gr.addColorStop(1,'rgba(212,175,55,.04)'); x.fillStyle=gr; x.fillRect(xa,y1,pw-xa,y2-y1); x.strokeStyle='rgba(212,175,55,.7)'; x.setLineDash([5,4]); x.strokeRect(xa+.5,y1+.5,pw-xa,y2-y1); x.setLineDash([]); }
  vis.forEach(g=>{ const i=idx(g.bt), za=Math.max(0,idx(g.zt)), buy=g.d>0; if(i<0) return; const xa=XI(za), xb=XI(i), y1=YP(g.zH), y2=YP(g.zL);
    x.fillStyle=buy?'rgba(52,199,123,.12)':'rgba(255,92,92,.12)'; x.fillRect(xa,y1,xb-xa,y2-y1); x.strokeStyle=buy?'rgba(52,199,123,.45)':'rgba(255,92,92,.45)'; x.strokeRect(xa+.5,y1+.5,xb-xa,y2-y1); });
  // candles
  const bw=Math.max(1,Math.floor(H2.bw*.66));
  for(let i=i0;i<=i1&&i<B.length;i++){ const d=B[i], cx=Math.round(XI(i)), up=d.c>=d.o, col=up?'#34c77b':'#ff5c5c'; x.strokeStyle=col; x.fillStyle=col; x.lineWidth=1; x.beginPath(); x.moveTo(cx+.5,YP(d.h)); x.lineTo(cx+.5,YP(d.l)); x.stroke(); const y1=YP(Math.max(d.o,d.c)), y2=YP(Math.min(d.o,d.c)); x.fillRect(cx-bw/2+.5,y1,bw,Math.max(1,y2-y1)); }
  // trades
  vis.forEach(g=>{ const i=idx(g.bt); if(i<0) return; const cx=XI(i), buy=g.d>0, live=g.st==='pending'||g.st==='active', xe= live?pw:Math.min(pw,cx+H2.bw*14);
    if(live||g.st==='won'||g.st==='lost'){ x.fillStyle='rgba(52,199,123,.07)'; x.fillRect(cx,Math.min(YP(g.en),YP(g.tp)),xe-cx,Math.abs(YP(g.tp)-YP(g.en))); x.fillStyle='rgba(255,92,92,.07)'; x.fillRect(cx,Math.min(YP(g.en),YP(g.sl)),xe-cx,Math.abs(YP(g.sl)-YP(g.en))); }
    [[g.tp,'#34c77b',[]],[g.en,'#d4af37',[5,3]],[g.sl,'#ff5c5c',[]]].forEach(([p,c,ds])=>{ const y=Math.round(YP(p))+.5; x.globalAlpha=live?1:.55; x.strokeStyle=c; x.setLineDash(ds); x.lineWidth=1.3; x.beginPath(); x.moveTo(cx,y); x.lineTo(xe,y); x.stroke(); }); x.setLineDash([]); x.globalAlpha=1;
    const d=B[i], ty= buy?YP(d.l)+14:YP(d.h)-14, col=buy?'#34c77b':'#ff5c5c'; x.fillStyle=col; x.beginPath(); x.arc(cx,ty,8,0,Math.PI*2); x.fill(); x.fillStyle='#071009'; x.font='800 10px Inter'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(buy?'B':'S',cx,ty+.5);
    if(g.st==='won'||g.st==='lost'){ x.fillStyle=g.st==='won'?'#34c77b':'#ff5c5c'; x.font='700 10px Inter'; x.fillText(g.st==='won'?'✓ TP':'✕ SL',cx,buy?ty+16:ty-16); } });
  x.restore();
  // last price + level tags
  const tg=(p,bg,fg,t)=>{ const y=YP(p); if(y<6||y>ph-4) return; x.fillStyle=bg; x.beginPath(); x.roundRect? x.roundRect(pw+2,y-9,ax-4,18,4) : x.rect(pw+2,y-9,ax-4,18); x.fill(); x.fillStyle=fg; x.font='700 10px Inter'; x.textAlign='center'; x.textBaseline='middle'; x.fillText((t?t+' ':'')+p.toFixed(A.dec),pw+ax/2,y+.5); };
  if(lg&&(lg.st==='pending'||lg.st==='active')){ tg(lg.tp,'#1f8f57','#fff','TP'); tg(lg.sl,'#c93c3c','#fff','SL'); tg(lg.en,'#d4af37','#1e1503',''); }
  const real=raw[raw.length-1], ly=Math.round(YP(real.c))+.5, lc=real.c>=real.o?'#34c77b':'#ff5c5c'; x.strokeStyle=lc; x.setLineDash([2,3]); x.beginPath(); x.moveTo(0,ly); x.lineTo(pw,ly); x.stroke(); x.setLineDash([]); tg(real.c,lc,'#06120a','');
  // crosshair
  const o=$('h2Ohlc'); if(H2.hv&&H2.hv.x<pw){ const hx=H2.hv.x, hy=H2.hv.y, ii=Math.max(i0,Math.min(Math.min(i1,B.length-1),Math.round(i1-(pw-hx-H2.bw/2)/H2.bw))), d=raw[ii];
    x.strokeStyle='rgba(245,239,224,.35)'; x.setLineDash([4,4]); x.beginPath(); x.moveTo(XI(ii)+.5,0); x.lineTo(XI(ii)+.5,ph); x.moveTo(0,hy+.5); x.lineTo(pw,hy+.5); x.stroke(); x.setLineDash([]); tg(hi-(hy-10)/(ph-20)*(hi-lo),'#3a3227','#f5efe0','');
    if(o&&d){ const dt=new Date(d.t); o.innerHTML=`<span>${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}</span> O <b>${d.o.toFixed(A.dec)}</b> H <b>${d.h.toFixed(A.dec)}</b> L <b>${d.l.toFixed(A.dec)}</b> C <b class="${d.c>=d.o?'up2':'dn2'}">${d.c.toFixed(A.dec)}</b>`; o.style.opacity=1; } }
  else if(o) o.style.opacity=0; }
AFTER.hamoody = function(){ const cvs=$('h2Cv'); if(!cvs) return; if(!H2.B.length||Date.now()-H2.at>60000) h2Load(true).then(()=>{ const s=$('h2Sig'); if(s) s.innerHTML=h2SigHtml(); }); else h2Quote();
  cancelAnimationFrame(H2.raf); let lt=0; const loop=t=>{ if(S.route!=='hamoody'||!$('h2Cv')) return; if(t-lt>200){ lt=t; h2Draw(); } H2.raf=requestAnimationFrame(loop); }; H2.raf=requestAnimationFrame(loop);
  const v=$('view'); v.querySelectorAll('[data-h2a]').forEach(b=>b.onclick=()=>{ H2.a=b.dataset.h2a; store.set('h2a',H2.a); H2.B=[]; H2.sig=[]; H2.off=0; render(); });
  v.querySelectorAll('[data-h2tf]').forEach(b=>b.onclick=()=>{ H2.tf=b.dataset.h2tf; store.set('h2tf',H2.tf); H2.B=[]; H2.sig=[]; H2.off=0; render(); });
  $('h2Ha').onclick=e=>{ H2.ha=!H2.ha; store.set('h2ha',H2.ha); e.currentTarget.classList.toggle('on',H2.ha); };
  const pts=new Map(); let pinch=null, drag=null, moved=false;
  const pos=e=>{ const r=cvs.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; };
  cvs.onpointerdown=e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,e.clientX); moved=false; if(pts.size===2){ const q=[...pts.values()]; pinch={d:Math.abs(q[0]-q[1])||1,bw:H2.bw}; H2.hv=null; } else drag={x:e.clientX,off:H2.off,t:Date.now()}; };
  cvs.onpointermove=e=>{ const p=pos(e); if(!pts.has(e.pointerId)){ if(e.pointerType==='mouse') H2.hv=p; return; } pts.set(e.pointerId,e.clientX);
    if(pinch&&pts.size===2){ const q=[...pts.values()]; H2.bw=Math.max(3,Math.min(26,pinch.bw*(Math.abs(q[0]-q[1])||1)/pinch.d)); }
    else if(drag){ if(Date.now()-drag.t>350&&!moved){ H2.hv=p; return; } if(H2.hv){ H2.hv=p; return; } if(Math.abs(e.clientX-drag.x)>4) moved=true; H2.off=drag.off+(e.clientX-drag.x)/H2.bw; } };
  cvs.onpointerup=cvs.onpointercancel=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size){ drag=null; if(e.pointerType!=='mouse') H2.hv=null; } };
  cvs.onpointerleave=()=>{ H2.hv=null; };
  cvs.onwheel=e=>{ e.preventDefault(); H2.bw=Math.max(3,Math.min(26,H2.bw*(e.deltaY>0?.9:1.1))); };
  $('h2Push').onclick=async()=>{ const m=$('h2Msg'); m.textContent='جارٍ تفعيل الإشعارات…'; const ok=await enablePush(); m.textContent= ok?'✅ الإشعارات مفعّلة: يصلك تنبيه عند كل فرصة':'تعذّر التفعيل — '+(gPushErr||'حاول مرة أخرى'); }; };
setInterval(()=>{ if(document.hidden||S.route!=='hamoody') return; H2.k++; h2Load(H2.k%6===0).then(()=>{ if(H2.k%6===0){ const s=$('h2Sig'); if(s) s.innerHTML=h2SigHtml(); } }); }, 10000);

/* ===== Assets: ETH and XRP removed, US30 / US500 / US100 added. Clean every list and saved choice. ===== */
(function(){ const ok=a=>!!ASSETS[a];
  const lists=[]; try{ lists.push(REAL_ASSETS, MT_ALL, OANDA_ALL, QK, V5.ok, VW.ok, SEC.ok, DT.a); }catch(e){}
  lists.forEach(L=>{ if(Array.isArray(L)) for(let i=L.length-1;i>=0;i--) if(!ok(L[i])) L.splice(i,1); });
  try{ ['ETH','XRP'].forEach(k=>{ delete OF_SYM[k]; }); }catch(e){}
  if(!ok(S.asset)) S.asset='XAU';
  try{ if(S.positions) S.positions=S.positions.filter(p=>ok(p.a)); }catch(e){}
  try{ if(RB&&RB.cfg&&!ok(RB.cfg.a)){ RB.cfg.a='XAU'; } }catch(e){}
  try{ S.favs=(S.favs||[]).filter(ok); if(!S.favs.length) S.favs=['XAU','US30','US100','EUR']; }catch(e){}
})();

/* Old schools' setups no longer notify (only the Baqer indicator, owner broadcasts and news do). */
signalAlertOn = function(){ return false; };

/* ===== Indicator page v3: compact animated chart, session timeline, signal card ===== */
const H3={ct:store.get('h3ct','candle'), lo:null, hi:null, t0:0, flash:0, lastPx:null};
H2.ha=store.get('h3ha',false); H2.bw=Math.max(5,Math.min(22,H2.bw||8));
const h3Ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
function h3NyOff(now){ const p=Object.fromEntries(ETF.formatToParts(new Date(now)).map(x=>[x.type,x.value])); return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute)-Math.floor(now/6e4)*6e4; }
function h3NyMin(now){ const p=Object.fromEntries(ETF.formatToParts(new Date(now)).map(x=>[x.type,x.value])); return (+p.hour%24)*60+(+p.minute); }
function h3Local(nyMin){ const now=Date.now(), off=h3NyOff(now), m=h3NyMin(now); const t=now-(m-nyMin)*6e4; const d=new Date(t); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function h3Utc(h){ const d=new Date(); d.setUTCHours(h,0,0,0); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function h3Session(){ const gold=H2.a==='XAU'; let st, now, a, b;
  if(gold){ const d=new Date(); now=d.getUTCHours()*60+d.getUTCMinutes(); a=0; b=1440; st=[['قبل التداول',0,360,h3Utc(0)],['وقت الإشارات',360,720,h3Utc(6)],['إدارة الصفقة',720,1440,h3Utc(12)]]; }
  else { now=h3NyMin(Date.now()); a=480; b=960; st=[['قبل الافتتاح',480,570,h3Local(480)],['وقت الإشارات',570,660,h3Local(570)],['إدارة الصفقة',660,960,h3Local(660)]]; }
  const pos=(now-a)/(b-a), inS=pos>=0&&pos<=1, cur=st.findIndex(s=>now>=s[1]&&now<s[2]);
  const seg=st.map((s,i)=>`<div class="h3-seg ${i===cur?'on':''} ${now>=s[2]?'done':''}" style="flex:${s[2]-s[1]}"><i></i><b>${s[0]}</b><small class="num">${s[3]}</small></div>`).join('');
  const note= inS? `<span class="h3-now-t">الآن: ${cur>=0?st[cur][0]:''}</span>` : `<span class="h3-now-t off">خارج وقت المؤشر · يبدأ ${st[0][3]}</span>`;
  return `<div class="h3-sess h3-in" style="--d:.12s"><div class="h3-sess-h"><b>جلسة اليوم</b>${note}</div><div class="h3-bar">${seg}${inS?`<span class="h3-mark" style="inset-inline-start:${(pos*100).toFixed(1)}%"></span>`:''}</div></div>`; }
h2SigHtml = function(){ const g=H2.sig[H2.sig.length-1], A=H2A[H2.a], z=H2.sig.zone, f=v=>v.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec});
  if(H2.a==='US30') return `<div class="h3-card off h3-in" style="--d:.18s"><div class="h3-empty"><span class="h3-ico">⏸</span><b>المؤشر متوقف على US30</b><p>لم يكن رابحاً في الاختبار. استعمل US500 أو US100.</p></div></div>`;
  const zt= z&&z.ok? `<div class="h3-zone"><span></span>${z.forming?'المؤشر يحضّر جلسة اليوم':'المؤشر جاهز · ننتظر الإشارة'}</div>`:'';
  const live=g&&(g.st==='active'||g.st==='pending');
  if(!g||(!live&&Date.now()-g.t>18*3600e3)) return `<div class="h3-card h3-in" style="--d:.18s">${zt}<div class="h3-empty"><span class="h3-radar"><i></i><i></i><i></i></span><b>ننتظر الفرصة القادمة</b><p>يصلك إشعار فور ظهور صفقة على ${A.name}</p></div></div>`;
  const ST={pending:['أمر معلّق','wait'],active:['الصفقة مفتوحة','live'],won:['وصلت الهدف ✓','won'],lost:['ضربت الوقف','lost'],expired:['انتهت دون دخول','off']}, s=ST[g.st]||['',''], buy=g.d>0;
  const px=H2.B.length?H2.B[H2.B.length-1].c:g.en, pct=Math.max(0,Math.min(1,(px-g.sl)/(g.tp-g.sl))), pe=Math.max(0,Math.min(1,(g.en-g.sl)/(g.tp-g.sl)));
  return `<div class="h3-card ${buy?'buy':'sell'} h3-in" style="--d:.18s">${zt}
   <div class="h3-sh"><span class="h3-dir">${buy?'▲':'▼'}</span><div><b>${buy?'شراء':'بيع'} ${H2.a==='XAU'?'الذهب':H2.a}</b><small>${gWhen(g.t)}</small></div><span class="h3-st ${s[1]}">${live?'<i></i>':''}${s[0]}</span></div>
   <div class="h3-lv"><div><small>الوقف</small><b class="num dn2">${f(g.sl)}</b></div><div class="en"><small>الدخول</small><b class="num">${f(g.en)}</b></div><div><small>الهدف</small><b class="num up2">${f(g.tp)}</b></div></div>
   ${live?`<div class="h3-prog"><div class="h3-track"><span class="h3-fill" style="width:${(pct*100).toFixed(1)}%"></span><em style="inset-inline-start:${(pe*100).toFixed(1)}%"></em><span class="h3-dot" style="inset-inline-start:${(pct*100).toFixed(1)}%"></span></div><div class="h3-pl"><small>الوقف</small><small>السعر الآن <b class="num">${f(px)}</b></small><small>الهدف</small></div></div>`:''}
  </div>`; };
h2Quote = function(){ const B=H2.B; if(!B.length) return; const A=H2A[H2.a], L0=B[B.length-1], ref=B.find(b=>b.t>=L0.t-864e5)||B[0], ch=(L0.c-ref.o)/ref.o*100;
  const px=$('h2Px'), cg=$('h2Chg'); if(px){ px.textContent=L0.c.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec});
    if(H3.lastPx!=null&&L0.c!==H3.lastPx){ px.classList.remove('fu','fd'); void px.offsetWidth; px.classList.add(L0.c>H3.lastPx?'fu':'fd'); } H3.lastPx=L0.c; }
  if(cg){ cg.textContent=(ch>=0?'▲ +':'▼ ')+ch.toFixed(2)+'%'; cg.className='h3-chg '+(ch>=0?'up':'dn'); } };
VIEWS.hamoody = function(){ const keys=['US500','US100','US30','XAU'], i=Math.max(0,keys.indexOf(H2.a));
  return `<section class="h3p">
  <header class="h3-top h3-in"><div class="h3-id"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>H</i></span><div><b>مؤشر باقر</b><small><span class="hm-live"></span> مباشر</small></div></div>
    <button class="h3-bell" id="h2Push" aria-label="إشعارات">${gic('bell',21)}</button></header>
  <div class="h3-seg-c h3-in" style="--d:.04s" id="h3Seg"><span class="h3-pill" id="h3Pill"></span>${keys.map(k=>`<button data-h2a="${k}" class="${H2.a===k?'on':''}">${k==='XAU'?'الذهب':k}${k==='US30'?'<i class="h3-pz"></i>':''}</button>`).join('')}</div>
  <div class="h3-quote h3-in" style="--d:.08s"><div><small>${H2A[H2.a].name}</small><b class="num" id="h2Px">—</b></div><span class="h3-chg" id="h2Chg"></span></div>
  <div class="h3-chart h3-in" style="--d:.1s"><canvas id="h2Cv"></canvas><div class="h2-ohlc num" id="h2Ohlc"></div>
    <div class="h3-tools"><button data-h3ct="candle" class="${H3.ct==='candle'?'on':''}">شموع</button><button data-h3ct="line" class="${H3.ct==='line'?'on':''}">خط</button><span></span>${['5m','15m'].map(t=>`<button data-h2tf="${t}" class="${H2.tf===t?'on':''}">${t}</button>`).join('')}<button id="h2Ha" class="${H2.ha?'on':''}">HA</button></div></div>
  ${h3Session()}
  <div id="h2Sig">${h2SigHtml()}</div>
  <p class="h2-msg" id="h2Msg"></p>
</section>`; };
h2Draw = function(){ const cvs=$('h2Cv'); if(!cvs) return; const dpr=window.devicePixelRatio||1, w=cvs.clientWidth, h=cvs.clientHeight; if(!w||!h) return;
  if(cvs.width!==Math.round(w*dpr)||cvs.height!==Math.round(h*dpr)){ cvs.width=Math.round(w*dpr); cvs.height=Math.round(h*dpr); }
  const x=cvs.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h); const A=H2A[H2.a], now=performance.now();
  const raw=H2.B; if(raw.length<5){ const t=now/400; for(let k=0;k<3;k++){ x.fillStyle=gCol(`rgba(212,175,55,${.25+.5*Math.max(0,Math.sin(t-k*.6))})`); x.beginPath(); x.arc(w/2-16+k*16,h/2,4,0,7); x.fill(); } return; }
  const B=H2.ha?haOf(raw):raw, tH=20, pw=w-6, ph=h-tH-34, top=34, n=Math.max(12,Math.floor((pw-76)/H2.bw)); H2.off=Math.max(-6,Math.min(B.length-12,H2.off));
  const i1=B.length-1-Math.round(H2.off)+3, i0=Math.max(0,i1-n+1); let lo=1e12,hi=-1e12;
  for(let i=i0;i<=Math.min(i1,B.length-1);i++){ lo=Math.min(lo,B[i].l); hi=Math.max(hi,B[i].h); }
  const idx=t=>{ let a=0,b=B.length-1; if(t<B[0].t) return -1; while(a<b){ const m=(a+b+1)>>1; if(B[m].t<=t) a=m; else b=m-1; } return a; };
  const vis=H2.sig.filter(g=>g.bt>=B[i0].t||g.st==='active'||g.st==='pending'), lg=H2.sig[H2.sig.length-1], z=H2.sig.zone, live=lg&&(lg.st==='active'||lg.st==='pending');
  if(live){ lo=Math.min(lo,lg.sl,lg.tp); hi=Math.max(hi,lg.sl,lg.tp); } if(z&&z.ok){ lo=Math.min(lo,z.zL); hi=Math.max(hi,z.zH); }
  const pad=(hi-lo)*.08||1; lo-=pad; hi+=pad;
  if(H3.lo==null||H3.reset){ H3.lo=lo; H3.hi=hi; H3.reset=false; } else { H3.lo+=(lo-H3.lo)*.18; H3.hi+=(hi-H3.hi)*.18; } lo=H3.lo; hi=H3.hi;
  const gr=h3Ease((now-H3.t0)/700), XI=i=>pw-76-(i1-i)*H2.bw-H2.bw/2, YP=p=>top+(hi-p)/(hi-lo)*ph, mid=(lo+hi)/2, YG=p=>YP(mid+(p-mid)*gr);
  // grid
  const step=niceStep((hi-lo)/4); x.font='500 10px Inter, sans-serif'; x.textBaseline='middle'; x.textAlign='right';
  for(let v=Math.ceil(lo/step)*step; v<=hi; v+=step){ const y=Math.round(YP(v))+.5; if(y<top-2||y>top+ph) continue; x.strokeStyle='rgba(255,255,255,.04)'; x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); x.fillStyle=gCol('rgba(205,191,154,.55)'); x.fillText(v.toLocaleString('en-US',{maximumFractionDigits:step<1?2:0}),w-6,y-7); }
  x.textAlign='center'; x.fillStyle=gCol('rgba(205,191,154,.45)'); const ev=Math.max(1,Math.ceil(70/H2.bw)); for(let i=i0;i<=i1&&i<B.length;i++){ if(i%ev) continue; const d=new Date(B[i].t); x.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),XI(i),h-tH/2); }
  x.save(); x.beginPath(); x.rect(0,0,pw-72,h-tH); x.clip();
  // zone box
  if(z&&z.ok){ const xa=XI(Math.max(0,idx(z.zt))), xe=pw-76, y1=YG(z.zH), y2=YG(z.zL), p=.5+.5*Math.sin(now/600);
    const g1=x.createLinearGradient(0,y1,0,y2); g1.addColorStop(0,gCol('rgba(212,175,55,.16)')); g1.addColorStop(1,gCol('rgba(212,175,55,.05)')); x.fillStyle=g1; x.beginPath(); x.roundRect?x.roundRect(xa,y1,xe-xa,y2-y1,8):x.rect(xa,y1,xe-xa,y2-y1); x.fill();
    x.strokeStyle=gCol(`rgba(212,175,55,${.45+.35*p})`); x.setLineDash([6,5]); x.lineDashOffset=-now/60; x.stroke(); x.setLineDash([]);
    x.font='700 10px "Noto Sans Arabic", Inter'; const lb='صندوق التجميع', tw=x.measureText(lb).width+14; x.fillStyle=gCol('rgba(212,175,55,.92)'); x.beginPath(); x.roundRect?x.roundRect(xa+4,y1-18,tw,15,7):x.rect(xa+4,y1-18,tw,15); x.fill(); x.fillStyle=gCol('#1e1503'); x.textAlign='center'; x.fillText(lb,xa+4+tw/2,y1-10); }
  vis.forEach(g=>{ const i=idx(g.bt), za=Math.max(0,idx(g.zt)); if(i<0) return; const xa=XI(za), xb=XI(i), y1=YG(g.zH), y2=YG(g.zL), buy=g.d>0;
    x.fillStyle=buy?'rgba(46,204,143,.08)':'rgba(255,95,109,.08)'; x.beginPath(); x.roundRect?x.roundRect(xa,y1,xb-xa,y2-y1,6):x.rect(xa,y1,xb-xa,y2-y1); x.fill(); });
  // price
  if(H3.ct==='line'){ const pts=[]; for(let i=i0;i<=i1&&i<B.length;i++) pts.push([XI(i),YG(raw[i].c)]);
    const gA=x.createLinearGradient(0,top,0,top+ph); gA.addColorStop(0,gCol('rgba(212,175,55,.32)')); gA.addColorStop(1,gCol('rgba(212,175,55,0)'));
    x.beginPath(); pts.forEach((p,k)=>{ if(!k) x.moveTo(p[0],p[1]); else { const q=pts[k-1], cx=(q[0]+p[0])/2; x.bezierCurveTo(cx,q[1],cx,p[1],p[0],p[1]); } });
    x.strokeStyle=gCol('#e8c766'); x.lineWidth=2; x.shadowColor=gCol('rgba(212,175,55,.6)'); x.shadowBlur=8; x.stroke(); x.shadowBlur=0;
    x.lineTo(pts[pts.length-1][0],top+ph); x.lineTo(pts[0][0],top+ph); x.closePath(); x.fillStyle=gA; x.fill(); x.lineWidth=1; }
  else { const bw=Math.max(2,H2.bw*.62);
    for(let i=i0;i<=i1&&i<B.length;i++){ const d=B[i], cx=XI(i), up=d.c>=d.o, last=i===B.length-1, col=up?gCol('#2ecc8f'):gCol('#ff5f6d');
      x.globalAlpha=gr; x.strokeStyle=col; x.lineWidth=1; x.beginPath(); x.moveTo(Math.round(cx)+.5,YG(d.h)); x.lineTo(Math.round(cx)+.5,YG(d.l)); x.stroke();
      const y1=YG(Math.max(d.o,d.c)), y2=YG(Math.min(d.o,d.c)), hh=Math.max(1.5,y2-y1); const g2=x.createLinearGradient(0,y1,0,y1+hh); g2.addColorStop(0,up?gCol('#5ff0b4'):gCol('#ff8a95')); g2.addColorStop(1,col);
      if(last){ x.shadowColor=col; x.shadowBlur=12; } x.fillStyle=g2; x.beginPath(); x.roundRect?x.roundRect(cx-bw/2,y1,bw,hh,Math.min(2,bw/3)):x.rect(cx-bw/2,y1,bw,hh); x.fill(); x.shadowBlur=0; }
    x.globalAlpha=1; }
  // trades
  vis.forEach(g=>{ const i=idx(g.bt); if(i<0) return; const cx=XI(i), buy=g.d>0, lv=g.st==='pending'||g.st==='active', xe=lv?pw-76:Math.min(pw-76,cx+H2.bw*14);
    if(lv){ x.fillStyle='rgba(46,204,143,.07)'; x.fillRect(cx,Math.min(YG(g.en),YG(g.tp)),xe-cx,Math.abs(YG(g.tp)-YG(g.en))); x.fillStyle='rgba(255,95,109,.07)'; x.fillRect(cx,Math.min(YG(g.en),YG(g.sl)),xe-cx,Math.abs(YG(g.sl)-YG(g.en))); }
    [[g.tp,gCol('#2ecc8f'),[]],[g.en,gCol('#e8c766'),[5,4]],[g.sl,gCol('#ff5f6d'),[]]].forEach(([p,c,ds])=>{ const y=Math.round(YG(p))+.5; x.globalAlpha=lv?.95:.45; x.strokeStyle=c; x.setLineDash(ds); x.lineWidth=1.2; x.beginPath(); x.moveTo(cx,y); x.lineTo(xe,y); x.stroke(); }); x.setLineDash([]); x.globalAlpha=1; x.lineWidth=1;
    const d=B[i], ty=buy?YG(d.l)+15:YG(d.h)-15, col=buy?gCol('#2ecc8f'):gCol('#ff5f6d'), pr=lv?3*(.5+.5*Math.sin(now/300)):0;
    x.fillStyle=buy?'rgba(46,204,143,.22)':'rgba(255,95,109,.22)'; x.beginPath(); x.arc(cx,ty,11+pr,0,7); x.fill(); x.fillStyle=col; x.beginPath(); x.arc(cx,ty,8,0,7); x.fill();
    x.fillStyle=gCol('#06120a'); x.beginPath(); if(buy){ x.moveTo(cx,ty-4); x.lineTo(cx+4,ty+2.5); x.lineTo(cx-4,ty+2.5); } else { x.moveTo(cx,ty+4); x.lineTo(cx+4,ty-2.5); x.lineTo(cx-4,ty-2.5); } x.fill();
    if(g.st==='won'||g.st==='lost'){ x.fillStyle=g.st==='won'?gCol('#2ecc8f'):gCol('#ff5f6d'); x.font='800 10px Inter'; x.textAlign='center'; x.fillText(g.st==='won'?'✓':'✕',cx,buy?ty+19:ty-19); } });
  x.restore();
  const tg=(p,bg,fg,t)=>{ const y=YG(p); if(y<top-8||y>top+ph+6) return; const s=(t?t+' ':'')+p.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec}); x.font='700 10px Inter, "Noto Sans Arabic"'; const tw=x.measureText(s).width+12;
    x.fillStyle=bg; x.beginPath(); x.roundRect?x.roundRect(w-tw-4,y-9,tw,18,9):x.rect(w-tw-4,y-9,tw,18); x.fill(); x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; x.fillText(s,w-4-tw/2,y+.5); };
  if(live){ tg(lg.tp,gCol('#1d8f63'),'#fff','TP'); tg(lg.sl,gCol('#c2414e'),'#fff','SL'); }
  const real=raw[raw.length-1], ly=Math.round(YG(real.c))+.5, lc=real.c>=real.o?gCol('#2ecc8f'):gCol('#ff5f6d'), lxi=XI(Math.min(B.length-1,i1));
  x.strokeStyle=lc; x.globalAlpha=.6; x.setLineDash([2,4]); x.beginPath(); x.moveTo(0,ly); x.lineTo(w,ly); x.stroke(); x.setLineDash([]); x.globalAlpha=1;
  const pr=(now%1600)/1600; x.fillStyle=lc; x.globalAlpha=1-pr; x.beginPath(); x.arc(lxi,ly,4+pr*10,0,7); x.fill(); x.globalAlpha=1; x.beginPath(); x.arc(lxi,ly,3.5,0,7); x.fill();
  tg(real.c,lc,gCol('#06120a'),'');
  const o=$('h2Ohlc'); if(H2.hv){ const hx=H2.hv.x, hy=H2.hv.y, ii=Math.max(i0,Math.min(Math.min(i1,B.length-1),Math.round(i1-(pw-76-hx-H2.bw/2)/H2.bw))), d=raw[ii];
    x.strokeStyle='rgba(245,239,224,.35)'; x.setLineDash([4,4]); x.beginPath(); x.moveTo(XI(ii)+.5,top); x.lineTo(XI(ii)+.5,top+ph); x.moveTo(0,hy+.5); x.lineTo(w,hy+.5); x.stroke(); x.setLineDash([]); tg(hi-(hy-top)/ph*(hi-lo),gCol('#3a3227'),gCol('#f5efe0'),'');
    if(o&&d){ const dt=new Date(d.t); o.innerHTML=`<span>${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}</span> O <b>${d.o.toFixed(A.dec)}</b> H <b>${d.h.toFixed(A.dec)}</b> L <b>${d.l.toFixed(A.dec)}</b> C <b class="${d.c>=d.o?'up2':'dn2'}">${d.c.toFixed(A.dec)}</b>`; o.style.opacity=1; } }
  else if(o) o.style.opacity=0; };
function h3Pill(anim){ const c=$('h3Seg'), p=$('h3Pill'), b=c&&c.querySelector('button.on'); if(!b||!p) return; if(!anim) p.style.transition='none'; p.style.left=b.offsetLeft+'px'; p.style.width=b.offsetWidth+'px'; if(!anim){ void p.offsetWidth; p.style.transition=''; } }
AFTER.hamoody = function(){ const cvs=$('h2Cv'); if(!cvs) return; H3.t0=performance.now(); H3.reset=true; h3Pill(false);
  if(!H2.B.length||Date.now()-H2.at>60000) h2Load(true).then(()=>{ H3.t0=performance.now(); H3.reset=true; const s=$('h2Sig'); if(s) s.innerHTML=h2SigHtml(); }); else h2Quote();
  cancelAnimationFrame(H2.raf); let lt=0; const loop=t=>{ if(S.route!=='hamoody'||!$('h2Cv')) return; if(t-lt>33){ lt=t; h2Draw(); } H2.raf=requestAnimationFrame(loop); }; H2.raf=requestAnimationFrame(loop);
  const v=$('view');
  v.querySelectorAll('[data-h2a]').forEach(b=>b.onclick=()=>{ if(H2.a===b.dataset.h2a) return; v.querySelectorAll('[data-h2a]').forEach(x=>x.classList.toggle('on',x===b)); h3Pill(true); H2.a=b.dataset.h2a; store.set('h2a',H2.a); H2.B=[]; H2.sig=[]; H2.off=0; H3.lastPx=null; setTimeout(render,260); });
  v.querySelectorAll('[data-h2tf]').forEach(b=>b.onclick=()=>{ H2.tf=b.dataset.h2tf; store.set('h2tf',H2.tf); H2.B=[]; H2.sig=[]; H2.off=0; render(); });
  v.querySelectorAll('[data-h3ct]').forEach(b=>b.onclick=()=>{ H3.ct=b.dataset.h3ct; store.set('h3ct',H3.ct); v.querySelectorAll('[data-h3ct]').forEach(x=>x.classList.toggle('on',x===b)); H3.t0=performance.now(); });
  $('h2Ha').onclick=e=>{ H2.ha=!H2.ha; store.set('h3ha',H2.ha); e.currentTarget.classList.toggle('on',H2.ha); H3.t0=performance.now(); };
  const pts=new Map(); let pinch=null, drag=null, moved=false, lastTap=0;
  const pos=e=>{ const r=cvs.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; };
  cvs.onpointerdown=e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,e.clientX); moved=false; if(pts.size===2){ const q=[...pts.values()]; pinch={d:Math.abs(q[0]-q[1])||1,bw:H2.bw}; H2.hv=null; } else { drag={x:e.clientX,off:H2.off,t:Date.now()}; if(Date.now()-lastTap<300){ H2.off=0; H2.bw=8; } lastTap=Date.now(); } };
  cvs.onpointermove=e=>{ const p=pos(e); if(!pts.has(e.pointerId)){ if(e.pointerType==='mouse') H2.hv=p; return; } pts.set(e.pointerId,e.clientX);
    if(pinch&&pts.size===2){ const q=[...pts.values()]; H2.bw=Math.max(4,Math.min(24,pinch.bw*(Math.abs(q[0]-q[1])||1)/pinch.d)); }
    else if(drag){ if(Date.now()-drag.t>350&&!moved){ H2.hv=p; return; } if(H2.hv){ H2.hv=p; return; } if(Math.abs(e.clientX-drag.x)>4) moved=true; H2.off=drag.off+(e.clientX-drag.x)/H2.bw; } };
  cvs.onpointerup=cvs.onpointercancel=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size){ drag=null; if(e.pointerType!=='mouse') H2.hv=null; } };
  cvs.onpointerleave=()=>{ H2.hv=null; };
  cvs.onwheel=e=>{ e.preventDefault(); H2.bw=Math.max(4,Math.min(24,H2.bw*(e.deltaY>0?.9:1.1))); };
  $('h2Push').onclick=async()=>{ const m=$('h2Msg'), b=$('h2Push'); b.classList.add('ring'); m.textContent='جارٍ تفعيل الإشعارات…'; const ok=await enablePush(); b.classList.remove('ring'); m.textContent= ok?'✅ الإشعارات مفعّلة: يصلك تنبيه عند كل فرصة':'تعذّر التفعيل — '+(gPushErr||'حاول مرة أخرى'); }; };
setInterval(()=>{ if(document.hidden||S.route!=='hamoody') return; const s=$('h2Sig'); if(s&&!(H2.k%6)) s.innerHTML=h2SigHtml(); }, 10000);

/* Keep this phone registered for alerts: retry a refused registration, and refresh it twice a day (silent). */
setTimeout(()=>{ try{ if(!('Notification' in window)||Notification.permission!=='granted'||!window.PUSH_WORKER) return;
  if(store.get('pushPending',0)||Date.now()-(store.get('pushRegAt',0)||0)>12*3600e3) enablePush(); }catch(e){} }, 6000);
/* ===== Subscriptions: owner gives free access by email; subscribers manage their Stripe subscription ===== */
VIEWS.admin = (function(prev){ return function(){ const h=prev(); if(!S.isOwner) return h;
  const sec=`<section class="card pad bc-card"><div class="sechead"><h2>🎁 دخول بدون اشتراك</h2></div>
    <label class="field">بريد الشخص<input id="frE" type="email" inputmode="email" dir="ltr" placeholder="name@gmail.com"></label>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn" data-frp="free">دخول مجاني دائم</button><button class="btn" data-frp="pro">شهر مجاني</button></div>
    <button class="btn" data-frp="none" style="width:100%;margin-top:8px;background:transparent;border:1px solid rgba(255,95,109,.5);color:#ff8a95">إلغاء دخوله</button>
    <p class="note" id="frMsg" style="margin-top:8px">الدخول المجاني الدائم يبقى حتى تلغيه أنت. الشخص يدخل بنفس البريد.</p></section>`;
  const i=h.indexOf('</section>'); return i<0? h+sec : h.slice(0,i+10)+sec+h.slice(i+10); }; })(VIEWS.admin);
AFTER.admin = (function(prev){ return function(){ if(prev) prev(); const v=$('view');
  v.querySelectorAll('[data-frp]').forEach(b=>b.onclick=async()=>{ const m=$('frMsg'), e=($('frE').value||'').trim().toLowerCase(), p=b.dataset.frp;
    if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e)){ m.textContent='اكتب بريداً صحيحاً'; return; }
    if(/@(gmail|hotmail|outlook|yahoo|icloud)\.(?!com$)/i.test(e)){ m.textContent='تأكد من البريد: هل تقصد '+e.replace(/\.[a-z]+$/i,'.com')+' ؟'; return; }
    if(p==='none'&&!confirm('إلغاء دخول '+e+'؟')) return;
    b.disabled=true; m.textContent='جارٍ الحفظ…';
    try{ const r=await fetch('/api/account/plan',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({email:e,plan:p,days:30})}), j=await r.json();
      m.textContent= r.ok? (j.held?'✅ '+e+' يدخل الآن · يُحفظ نهائياً تلقائياً عند أول دخول له':p==='free'?'✅ '+e+' يدخل الآن بدون اشتراك':p==='pro'?'✅ '+e+' عنده شهر مجاني':'تم إلغاء دخول '+e) : j.error==='kv_full'?'الخادم ممتلئ اليوم · جرّب بعد منتصف الليل UTC':'تعذّر الحفظ ('+(j.error||r.status)+')'; }
    catch(err){ m.textContent='تعذّر الاتصال'; } b.disabled=false; }); }; })(AFTER.admin);
VIEWS.prefs = (function(prev){ return function(){ const h=prev(); if(S.isOwner) return h;
  const row=`<a class="gs-prof" href="#" id="gSub" style="margin-top:10px"><span class="gs-av">€</span><span class="gs-t"><b>اشتراكي</b><small id="gSubT">4.99 € شهرياً · إدارة أو إلغاء</small></span></a>`;
  const i=h.indexOf('</a>', h.indexOf('gs-prof')); return i<0? h : h.slice(0,i+4)+row+h.slice(i+4); }; })(VIEWS.prefs);
AFTER.prefs = (function(prev){ return function(){ if(prev) prev(); const b=$('gSub'); if(!b) return;
  fetch('/api/account',{credentials:'same-origin'}).then(r=>r.json()).then(j=>{ const t=$('gSubT'); if(!t) return;
    t.textContent= j.plan==='free'?'دخول مجاني من المحلل': j.plan==='pro'||j.plan==='vip'?'مشترك · يتجدد بعد '+(j.daysLeft||0)+' يوم · إدارة أو إلغاء': 'اشترك 4.99 € شهرياً'; S.subPlan=j.plan; }).catch(()=>{});
  b.onclick=async e=>{ e.preventDefault(); const t=$('gSubT'); if(S.subPlan==='free') return; t.textContent='جارٍ الفتح…';
    try{ const portal=S.subPlan==='pro'||S.subPlan==='vip'; let r=await fetch(portal?'/api/account/portal':'/api/account/checkout',{method:'POST',credentials:'same-origin'}), j=await r.json();
      if(!j.url&&portal){ r=await fetch('/api/account/checkout',{method:'POST',credentials:'same-origin'}); j=await r.json(); }
      if(j.url){ location.href=j.url; return; } t.textContent= j.error==='payments_off'?'الدفع غير مفعّل بعد':'تعذّر الفتح · حاول مرة أخرى'; }
    catch(err){ t.textContent='تحقق من الإنترنت'; } }; }; })(AFTER.prefs);
if(/[?&]paid=1/.test(location.search)) setTimeout(()=>{ try{ island('✅ تم الاشتراك','شكراً لك · حسابك مفعّل','buy'); history.replaceState(null,'',location.pathname+location.hash); }catch(e){} }, 1500);

/* ===== Robot (seconds mode), auto demo trading and the demo account are removed from the app ===== */
const GONE=['robot','auto','positions'];
try{ if(typeof LINK!=='undefined' && LINK.mode==='demo') LINK.mode='real'; }catch(e){}
try{ if(typeof REAL!=='undefined' && REAL.view==='demo'){ REAL.view='real'; store.set('balView','real'); } }catch(e){}
try{ if(typeof MODES3!=='undefined') for(let i=MODES3.length-1;i>=0;i--) if(GONE.includes(MODES3[i].id)) MODES3.splice(i,1); }catch(e){}
GONE.forEach(r=>{ VIEWS[r]=()=>VIEWS.hamoody(); });
function gNoDemo(v){ if(!v) return;
  v.querySelectorAll(GONE.map(r=>'a[href="#'+r+'"]').join(',')+',button.opentrade,#anOpen,[data-lt],#rbReset,[data-lm="demo"],[data-bv="demo"]').forEach(e=>e.remove());
  v.querySelectorAll('.rb-seg b').forEach(b=>{ if(b.textContent.trim()==='تجريبي') b.remove(); });
  v.querySelectorAll('.mtile,.g3q,.m3c,.lnk,li').forEach(e=>{ const t=e.textContent; if(/تجريبي|الروبوت|Robot|Demo/.test(t) && e.querySelector('a,button')==null && e.tagName==='A') e.remove(); }); }
render = (function(prev){ return function(){ if(GONE.includes(S.route)){ S.route='hamoody'; try{ history.replaceState(null,'','#hamoody'); }catch(e){} }
  prev(); try{ gNoDemo($('view')); }catch(e){} }; })(render);

/* Agenda: when the calendar source is unavailable, say so instead of "no strong news today". */
VIEWS.agenda = (function(prev){ return function(){ let h=prev(); try{ if(typeof EVENTS!=='undefined' && !EVENTS.length){
  h=h.replace('لا أخبار قوية اليوم على الدولار واليورو والباوند','الأجندة الاقتصادية غير متاحة مؤقتاً · العناوين بالأسفل محدّثة').replace('لا أخبار مهمة في هذا اليوم.','الأجندة غير متاحة مؤقتاً من المصدر. نعيد المحاولة تلقائياً.').replace('>هادئ<','>—<'); } }catch(e){} return h; }; })(VIEWS.agenda);

/* Bitcoin prices and candles from biquote BTCUSD, the same feed the radar server uses. */
try{ Object.assign(ASSETS.BTC,{sym:'BTC/USD', src:'bq', id:'BTCUSD'}); }catch(e){}
/* ===== One source of alerts: the radar server. The app's own scanner no longer pops trade alerts;
   the server feed (/latest, the same messages as the phone pushes) is shown inside the app. ===== */
const gNotifyLocal = notifyUser;
notifyUser = function(title, body, kind, tag){ if(/^(إشارة جديدة|صفقة رابحة|صفقة خاسرة)/.test(String(title||'')) || /^x\|/.test(String(tag||''))) return; return gNotifyLocal.apply(this, arguments); };
const gFeedPage=it=>{ if(it.url&&it.url!=='/') return it.url; const id=String(it.id||''); return /^(brief|holiday|soon5?|after)\|/.test(id)?'/#agenda':/^(new|tp|exit)\|/.test(id)?'/#analysis':/^hm\|/.test(id)?'/#hamoody':/^m9\|/.test(id)?'/#m9':''; };
let gFeedBusy=false;
async function gFeedPoll(){ if(!window.PUSH_WORKER||gFeedBusy) return; gFeedBusy=true;
  try{ let r=await fetch(await feedUrl('/latest'),{cache:'no-store'}); if(r.status===401) r=await fetch(await feedUrl('/latest',true),{cache:'no-store'}); if(!r.ok) return;
    const j=await r.json(), items=((j&&j.items)||[]).filter(it=>it&&it.id&&!/^test\||^tm\d/.test(it.id)).sort((x,y)=>x.at-y.at), seen=store.get('feedSeen',null), have=new Set(S.history.map(h=>h.fid).filter(Boolean));
    const fresh=items.filter(it=>it.at>(seen==null?Date.now()-864e5:seen) && !have.has(it.id)); if(items.length) store.set('feedSeen', items[items.length-1].at); else if(seen==null) store.set('feedSeen', Date.now());
    if(!fresh.length) return;
    // shown on screen: the newest three of the last 30 minutes; the older ones only go into the alerts log
    const pop=new Set(seen==null?[]:fresh.filter(it=>Date.now()-it.at<18e5).slice(-3));
    fresh.forEach(it=>{ const t=String(it.title||''), k=/خسارة|❌|🔴|بيع/.test(t)?'sell':/ربح|✅|🟢|شراء/.test(t)?'buy':'', body=window.__nrMsg?String(it.body||''):String(it.body||'').replace(/\n+/g,' · '), url=gFeedPage(it);
      if(pop.has(it)){ gNotifyLocal(t, body, k, 'feed|'+it.id); const el=$('island')&&$('island').lastElementChild; if(el&&url&&!el.dataset.go){ el.dataset.go='1'; el.style.pointerEvents='auto'; el.style.cursor='pointer'; el.onclick=()=>gOpenAt({url,id:it.id}); } }
      else S.history.unshift({kind:k, title:t, body, at:it.at});
      Object.assign(S.history[0],{fid:it.id, url, at:it.at}); });
    S.history=S.history.sort((x,y)=>y.at-x.at).slice(0,40); saveAlerts(); if(S.route==='alerts' && S.alertsTab==='history') render();
  }catch(e){} finally{ gFeedBusy=false; } }
/* A tapped notification (phone, on-screen or from the alerts log) opens the place it is about. */
function gOpenAt(o){ const h=(String(o.url||'').split('#')[1]||'alerts'), id=String(o.id||''), p=id.split('|');
  document.querySelectorAll('.sheetwrap').forEach(x=>x.remove());
  if(h==='alerts') S.alertsTab='history';
  if(h==='agenda'){ S.agendaDay=0; S.newsGo={id, at:Date.now()}; loadNews(); }
  if(h==='analysis'){ const k=o.asset||Object.keys(ASSETS).find(a=>a===p[1]||ASSETS[a].id===p[1]); if(k&&ASSETS[k]) S.asset=k; if(TFS[p[2]]) S.tf=p[2]; }
  const same=location.hash==='#'+h; if(!same) location.hash='#'+h; else if($('view')&&$('view').querySelector('.screen')) route(); }
let gGoAt=0;
function gGoto(o){ if(!o||!o.url||o.at===gGoAt||Date.now()-o.at>6e5) return; gGoAt=o.at; gOpenAt(o); setTimeout(gFeedPoll,300); }
async function gGotoCheck(){ try{ const c=await caches.open('baqer-shown'), r=await c.match('/goto'); if(!r) return; const o=await r.json(); await c.delete('/goto'); gGoto(o); }catch(e){} }
gGotoCheck();
if('serviceWorker' in navigator){ navigator.serviceWorker.addEventListener('message',e=>{ if(e.data&&e.data.type==='goto'){ gGoto(e.data); caches.open('baqer-shown').then(c=>c.delete('/goto')).catch(()=>{}); } }); try{ navigator.serviceWorker.startMessages(); }catch(e){} }
['visibilitychange','focus','pageshow'].forEach(n=>(n==='visibilitychange'?document:window).addEventListener(n,()=>{ if(!document.hidden){ gGotoCheck(); setTimeout(gGotoCheck,900); } }));
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-hgo]'); if(!b) return; const h=S.history.find(x=>String(x.at)===b.dataset.hgo); if(h) gOpenAt(h.asset?{url:'/#analysis',asset:h.asset}:{url:h.url,id:h.fid}); });
setTimeout(gFeedPoll, 4000); setInterval(()=>{ if(!document.hidden) gFeedPoll(); }, 60000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) gFeedPoll(); });

/* Live data for the home page of the noir design (noir.js). */
try{ window.__rx=Object.assign(window.__rx||{}, {api:{ ASSETS, last:a=>last(a), change24:a=>change24(a), range24:a=>range24(a), series:(a,t)=>series(a,t), fp:(a,v)=>fp(a,v), aicon:(a,n)=>aicon(a,n), gic, sess:()=>sessNow(),
  feed:async p=>{ const u=await feedUrl(p); return u.endsWith('tk=')?null:u; }, sig:()=>HS.sig, sigAt:()=>HS.at, when:t=>gWhen(t), news:()=>strongToday(), newsState:()=>S.newsState, cur:c=>CUR_AR[c]||c, hhmm:t=>hhmm(t), mt:()=>gMtState(), MT, unread:()=>gUnread(), an:()=>S.analysis['XAU|'+S.tf]||S.analysis['XAU|1H'], schools:()=>enabledIds().length, analyze:(a,t)=>analyze(a,t), ACCS, L:gL, sw:gSw, pushOn:gPushOn, TFS, schoolsOf:(a,t)=>schoolsOf(a,t), ids:()=>enabledIds(), snames:()=>SCHOOLS.NAMES, votes:(a,t)=>frameVotes(a,t), fbias:v=>frameBias(v), planOf:(a,t)=>planOf(a,t), plan:(a,t)=>openSheet(a,t), events:()=>EVENTS, holiday:t=>holidayAr(t), ago:t=>agoAr(t), logout:()=>logout(), saveFavs:()=>store.set('favs',S.favs), acct:()=>RB.acct, open:a=>{ try{ return rbMarketOpen(a); }catch(e){ return true; } } }}); }catch(e){ console.warn('api',e); }

gApplyLang(); gApplyAccent(); gApplyMotion();
/* ===== END GOLD v3 LAYER ===== */
