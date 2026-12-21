// Uyghur atlas patterns (warp-ikat look): long vertical bands, feathered "comb" edges, bleed filter.
function atlas2(id,style){
 const f=v=>v.toFixed(1);
 // spindle (almond) with comb teeth on edges
 const spin=(cx,cy,w,h,n,teeth=2.5)=>{let L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,y=cy-h/2+h*t,k=Math.sin(Math.PI*t)**.85,x=w/2*k,j=(i%2?teeth:0)*k;L.push([cx-x-j,y]);R.push([cx+x+j,y])}return "M"+L.concat(R.reverse()).map(p=>f(p[0])+" "+f(p[1])).join("L")+"Z"};
 // comb: bar with teeth hanging down
 const comb=(x,y,w,th,n,len)=>{let d=`M${x} ${y}h${w}v${th}`;const s=w/n;for(let i=n;i>0;i--){d+=`h${-s/2}v${len}h${-s/2}v${-len}`}return d+"Z"};
 const tri=(cx,y,w,h)=>`M${cx-w/2} ${y}L${cx+w/2} ${y}L${cx} ${y+h}Z`;
 let W,H,body,bg;
 if(style==="khan"){ // classic Khan atlas
  const C={k:"#151313",r:"#c8102e",y:"#f2c230",g:"#0f8a4b",w:"#f7f1e3",b:"#2348a8"};W=96;H=240;bg=C.k;
  body=`<rect x="0" width="4" height="${H}" fill="${C.w}"/><rect x="46" width="4" height="${H}" fill="${C.y}"/><rect x="92" width="4" height="${H}" fill="${C.w}"/>
  <path d="${spin(25,H/2,34,H*.92,30)}" fill="${C.r}"/><path d="${spin(25,H/2,22,H*.7,26)}" fill="${C.y}"/><path d="${spin(25,H/2,10,H*.45,18)}" fill="${C.w}"/><path d="${spin(25,H/2,3,H*.2,8,1)}" fill="${C.k}"/>
  ${[0,1,2].map(i=>{const cy=i*H/3+H/6;return `<path d="${spin(71,cy,34,H/3*.9,14)}" fill="${[C.g,C.b,C.g][i]}"/><path d="${spin(71,cy,18,H/3*.6,10)}" fill="${C.w}"/><path d="${spin(71,cy,6,H/3*.3,6,1)}" fill="${C.r}"/>`}).join("")}
  <path d="${comb(8,0,34,6,6,10)}" fill="${C.w}"/><path d="${comb(8,H-6,34,6,6,-10)}" fill="${C.w}"/>`;
 } else if(style==="gold"){ // navy & gold atlas (app palette)
  const C={k:"#0b1430",g:"#dcb468",l:"#f6e3ab",n:"#1d2f6b",w:"#f4ecda",r:"#7a1830"};W=96;H=240;bg=C.k;
  body=`<rect x="46" width="4" height="${H}" fill="${C.g}"/><rect x="0" width="2" height="${H}" fill="${C.n}"/><rect x="94" width="2" height="${H}" fill="${C.n}"/>
  <path d="${spin(25,H/2,36,H*.92,30)}" fill="${C.g}"/><path d="${spin(25,H/2,22,H*.7,26)}" fill="${C.n}"/><path d="${spin(25,H/2,10,H*.45,18)}" fill="${C.l}"/><path d="${spin(25,H/2,3,H*.2,8,1)}" fill="${C.r}"/>
  ${[0,1,2].map(i=>{const cy=i*H/3+H/6;return `<path d="${spin(71,cy,34,H/3*.9,14)}" fill="${C.n}"/><path d="${spin(71,cy,20,H/3*.62,10)}" fill="${C.g}"/><path d="${spin(71,cy,7,H/3*.3,6,1)}" fill="${C.w}"/>`}).join("")}
  <path d="${comb(8,0,34,5,6,9)}" fill="${C.l}"/><path d="${comb(8,H-5,34,5,6,-9)}" fill="${C.l}"/>`;
 } else if(style==="tumar"){ // amulet (tumar) triangles in vertical bands
  const C={k:"#1b0f2e",r:"#b01e4f",y:"#e9b949",w:"#f5ecd9",t:"#127a7a"};W=80;H=160;bg=C.k;
  body=`<rect x="38" width="4" height="${H}" fill="${C.y}"/>
  ${[0,1].map(i=>{const y=i*80;return `<path d="${tri(19,y+6,32,48)}" fill="${C.r}"/><path d="${tri(19,y+12,18,28)}" fill="${C.w}"/><path d="M19 ${y+54}v16M13 ${y+54}v12M25 ${y+54}v12" stroke="${C.y}" stroke-width="3"/>
   <path d="${tri(61,y+46,32,48)}" fill="${C.t}"/><path d="${tri(61,y+52,18,28)}" fill="${C.y}"/><path d="M61 ${y+94}v-0" />`}).join("")}
  <path d="${spin(61,20,20,40,10)}" fill="${C.w}"/><path d="${spin(61,20,8,24,6,1)}" fill="${C.r}"/>
  <path d="${spin(61,H-20+20,20,40,10)}" fill="${C.w}"/>`;
 } else { // "qizil" crimson & pink atlas with black/white combs
  const C={k:"#140d10",r:"#a5133a",p:"#e2557c",w:"#fbf3ea",y:"#f1c04a"};W=96;H=200;bg=C.r;
  body=`<rect x="0" width="96" height="${H}" fill="${C.r}"/><rect x="45" width="6" height="${H}" fill="${C.k}"/>
  <path d="${spin(22,H/2,30,H*.95,28)}" fill="${C.k}"/><path d="${spin(22,H/2,18,H*.72,24)}" fill="${C.w}"/><path d="${spin(22,H/2,8,H*.45,16)}" fill="${C.p}"/>
  ${[0,1].map(i=>{const cy=i*H/2+H/4;return `<path d="${spin(73,cy,32,H/2*.9,16)}" fill="${C.p}"/><path d="${spin(73,cy,18,H/2*.62,12)}" fill="${C.y}"/><path d="${spin(73,cy,6,H/2*.3,6,1)}" fill="${C.k}"/>`}).join("")}
  <path d="${comb(55,0,36,5,6,9)}" fill="${C.w}"/>`;
 }
 return `<defs><filter id="${id}F" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="0.6 0.01" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="G" yChannelSelector="R"/></filter>
<pattern id="${id}" width="${W}" height="${H}" patternUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</pattern></defs>`;
}
/* ---------- night decoration (stars, moon, lanterns, Id Kah gate) ---------- */
const NDEF=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="foilS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9b7"/><stop offset=".3" stop-color="#c99a48"/><stop offset=".5" stop-color="#fff3cf"/><stop offset=".75" stop-color="#b8893c"/><stop offset="1" stop-color="#f2d792"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".4" stop-color="#f5b54a" stop-opacity=".5"/><stop offset="1" stop-color="#f5b54a" stop-opacity="0"/></radialGradient>
<linearGradient id="mosF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1638"/><stop offset="1" stop-color="#060b1e"/></linearGradient>
<linearGradient id="archF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a5a"/><stop offset="1" stop-color="#0c1430"/></linearGradient>
<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".55" stop-color="#e9a945"/><stop offset="1" stop-color="#7a4a14"/></linearGradient>
<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16245a"/><stop offset="1" stop-color="#0c1638"/></linearGradient>
<radialGradient id="gl2" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#ffcf73" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf73" stop-opacity="0"/></radialGradient>
<pattern id="g8" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="#f3dea5" stroke-width="1"><rect x="14" y="14" width="28" height="28"/><rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)"/><circle cx="28" cy="28" r="6"/><path d="M0 0l14 14M56 0L42 14M0 56l14-14M56 56L42 42"/></g></pattern>
</defs></svg>`;
const nPat=`<svg class="n-pat" width="100%" height="100%" aria-hidden="true"><rect width="100%" height="100%" fill="url(#g8)"/></svg>`;
const archPath=(w,h)=>`M2 ${h-2} V${h*.42} C2 ${h*.2} ${w*.3} ${h*.08} ${w/2} 2 C${w*.7} ${h*.08} ${w-2} ${h*.2} ${w-2} ${h*.42} V${h-2} Z`;
const nStar8=n=>`<span class="n-num"><svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="url(#foilS)" stroke-width="1.1"><rect x="7" y="7" width="18" height="18"/><rect x="7" y="7" width="18" height="18" transform="rotate(45 16 16)"/><circle cx="16" cy="16" r="7.5" stroke-opacity=".4"/></g></svg><b>${n}</b></span>`;
function nStars(){let s=7;const r=()=>(s=(s*9301+49297)%233280)/233280;return [...Array(46)].map(()=>{const z=r()*1.8+.6;return `<i style="top:${r()*230}px;left:${r()*100}%;width:${z}px;height:${z}px;opacity:${.25+r()*.6}"></i>`}).join("")+[[70,78],[40,52],[120,90],[30,28]].map(([t,l])=>`<b style="top:${t}px;left:${l}%"></b>`).join("")}
const nLantern=(x,len,sc)=>`<svg class="n-lan" style="left:${x}" width="${40*sc}" height="${len+70*sc}" viewBox="0 0 40 ${(len/sc)+70}" aria-hidden="true">
<line x1="20" y1="0" x2="20" y2="${len/sc}" stroke="#c99a48" stroke-width="${1/sc}" opacity=".8"/>
<g transform="translate(0 ${len/sc})"><circle cx="20" cy="36" r="30" fill="url(#glow)" opacity=".55"/>
<circle cx="20" cy="2" r="2.2" fill="none" stroke="url(#foilS)" stroke-width="1.2"/><path d="M12 12 L20 4 L28 12 Z" fill="#1a1430" stroke="url(#foilS)" stroke-width="1.2"/>
<path d="M10 14 H30 L33 22 L30 46 H10 L7 22 Z" fill="#ffcf73" fill-opacity=".85" stroke="url(#foilS)" stroke-width="1.4"/>
<path d="M14 14 L13 46 M20 14 V46 M26 14 L27 46 M7.5 22 H32.5" stroke="#9a7430" stroke-width=".9"/>
<path d="M10 46 H30 L26 52 H14 Z" fill="#1a1430" stroke="url(#foilS)" stroke-width="1.2"/><path d="M20 52 V60" stroke="url(#foilS)" stroke-width="1.2"/><circle cx="20" cy="61.5" r="1.6" fill="#f2d792"/></g></svg>`;
const nIdkah=`<svg class="n-mos" viewBox="-20 18 430 212" preserveAspectRatio="xMidYMax meet" role="img" aria-label="قەشقەر ھېيتگاھ مەسچىتى">
<g fill="url(#far)" stroke="#dcb468" stroke-opacity=".28" stroke-width=".7">
<path d="M0 230V178h20v-8a14 14 0 0 1 28 0v8h14v52z"/><rect x="8" y="140" width="6" height="40"/><path d="M7 140l4-12 4 12z"/>
<path d="M330 230v-56h12a18 18 0 0 1 36 0h12v56z"/><rect x="372" y="132" width="6" height="44"/><path d="M371 132l4-12 4 12z"/></g>
<ellipse cx="195" cy="232" rx="170" ry="60" fill="url(#gl2)"/>
<g fill="url(#mosF)" stroke="url(#foilS)" stroke-width="1">
<path d="M40 230v-44h310v44z"/><path d="M98 230V86h194v144z"/><path d="M98 86h194v-7H98z"/>
${[...Array(16)].map((_,k)=>`<rect x="${100+k*12}" y="72" width="7" height="7"/>`).join("")}
${[64,326].map(x=>`<path d="M${x-11} 230L${x-8} 66h16l3 164z"/><rect x="${x-11}" y="120" width="22" height="5"/><rect x="${x-10}" y="66" width="20" height="5"/><path d="M${x-9} 66v-16h18v16"/><path d="M${x-5} 66v-11a5 5 0 0 1 10 0v11" fill="#f7c464" fill-opacity=".85"/><path d="M${x-11} 50h22l-2-4h-18z"/><path d="M${x-9} 46a9 9 0 0 1 18 0z"/>`).join("")}
<path d="M120 230V104h150v126z" fill="none" stroke-opacity=".7"/></g>
${[64,326].map(x=>`<path d="M${x} 37v-6" stroke="url(#foilS)" stroke-width="1.3"/><path d="M${x-3} 28a4 4 0 1 0 6-3 3 3 0 1 1-6 3z" fill="url(#foilS)"/>`).join("")}
<path class="n-door" d="M150 230V150C150 124 170 110 195 100C220 110 240 124 240 150V230Z" fill="url(#door)" stroke="url(#foilS)" stroke-width="1.4"/>
<path d="M174 230V180C174 168 184 160 195 156C206 160 216 168 216 180V230Z" fill="#2a1a0c" fill-opacity=".55" stroke="#fbe9b7" stroke-opacity=".6"/>
<g stroke="url(#foilS)" stroke-width=".7" fill="none" opacity=".8">${[160,172,184,206,218,230].map(x=>`<path d="M${x} 230V150"/>`).join("")}</g>
${[[106,120],[106,168],[270,120],[270,168]].map(([x,y])=>`<path d="M${x} ${y+34}v-20a7 7 0 0 1 14 0v20z" fill="#f7c464" fill-opacity=".85" stroke="url(#foilS)" stroke-width=".7"/>`).join("")}
${[52,76,300,324].map(x=>`<path d="M${x-5} 230v-16a5 5 0 0 1 10 0v16z" fill="#f7c464" fill-opacity=".7"/>`).join("")}
<path d="M-20 229h430" stroke="url(#foilS)" stroke-width=".8" opacity=".5"/></svg>`;
const nAtlas=(id,tf,crisp)=>`<svg class="n-atl" width="100%" height="100%" aria-hidden="true">${atlas2(id,"gold").replace('patternUnits="userSpaceOnUse"',`patternUnits="userSpaceOnUse" patternTransform="${tf||""}"`)}<rect width="100%" height="100%" fill="url(#${id})"${crisp?"":` filter="url(#${id}F)"`}/></svg>`;

/* ---------- prayer times (computed on the phone; MWL angles, Hanafi asr) ---------- */
function prayTimes(date,lat,lng,o){o=Object.assign({fajr:18,isha:17,asr:2},o||{});
  const rad=Math.PI/180,dsin=d=>Math.sin(d*rad),dcos=d=>Math.cos(d*rad),dtan=d=>Math.tan(d*rad),darcsin=x=>Math.asin(x)/rad,darccos=x=>Math.acos(Math.max(-1,Math.min(1,x)))/rad,darctan2=(y,x)=>Math.atan2(y,x)/rad,darccot=x=>Math.atan(1/x)/rad,fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
  const y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate();let Y=y,M=m;if(M<=2){Y-=1;M+=12}const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);
  const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5-lng/360;
  const sun=t=>{const D=jd+t-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*dsin(g)+.020*dsin(2*g),360),e=23.439-.00000036*D,RA=fix(darctan2(dcos(e)*dsin(L),dcos(L))/15,24);return{dec:darcsin(dsin(e)*dsin(L)),eqt:q/15-RA}};
  const noon=t=>fix(12-sun(t).eqt,24);
  const ang=(a,t,ccw)=>{const s=sun(t),T=darccos((-dsin(a)-dsin(s.dec)*dsin(lat))/(dcos(s.dec)*dcos(lat)))/15;return noon(t)+(ccw?-T:T)};
  const asr=(f,t)=>{const s=sun(t);return ang(-darccot(f+dtan(Math.abs(lat-s.dec))),t)};
  const tz=-date.getTimezoneOffset()/60,adj=h=>h+tz-lng/15;
  const r={fajr:adj(ang(o.fajr,5/24,1)),sunrise:adj(ang(.833,6/24,1)),dhuhr:adj(noon(12/24))+1/60,asr:adj(asr(o.asr,13/24)),maghrib:adj(ang(.833,18/24))+1/60,isha:adj(ang(o.isha,18/24))};
  const out={};for(const k in r){const h=r[k];if(!isFinite(h)){out[k]=null;continue}const dt=new Date(y,m-1,d,0,0,0);dt.setSeconds(Math.round(h*3600));out[k]=dt}return out}

/* ---------- small line icons for the night theme ---------- */
const NIC={sunrise:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0"/><path d="M12 4v5M9 7l3-3 3 3"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
cloudsun:'<circle cx="9" cy="9" r="3"/><path d="M7 19h10a4 4 0 0 0 0-8 5 5 0 0 0-9 2"/>',sunset:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0"/><path d="M12 9V4M9 6l3 3 3-3"/>',moon2:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
pin:'<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
const nic=(k,c="ico")=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${NIC[k]}</svg>`;
const nOrn=`<svg class="n-orn" viewBox="0 0 96 10" aria-hidden="true"><path d="M0 5h38M58 5h38" stroke="url(#foilS)" stroke-width="1"/><path d="M48 0l5 5-5 5-5-5z" fill="url(#foilS)"/><circle cx="40" cy="5" r="1.5" fill="#dcb468"/><circle cx="56" cy="5" r="1.5" fill="#dcb468"/></svg>`;
/* cities used before the phone's location is known (guessed from the time zone) */
const NCITY={"Europe/Istanbul":["ئىستانبۇل",41.01,28.97],"Asia/Urumqi":["قەشقەر",39.47,75.99],"Asia/Shanghai":["ئۈرۈمچى",43.83,87.62],"Asia/Almaty":["ئالمۇتا",43.24,76.89],"Asia/Bishkek":["بىشكەك",42.87,74.59],"Asia/Tashkent":["تاشكەنت",41.3,69.24],
"Asia/Riyadh":["مەككە",21.42,39.83],"Asia/Dubai":["دۇبەي",25.2,55.27],"Europe/Berlin":["ميۇنخېن",48.14,11.58],"Europe/Amsterdam":["ئامستېردام",52.37,4.9],"Europe/Stockholm":["ستوكھولم",59.33,18.07],"Europe/London":["لوندون",51.51,-.13],"Europe/Paris":["پارىژ",48.86,2.35],
"America/New_York":["ۋاشىنگتون",38.9,-77.04],"America/Toronto":["تورونتو",43.65,-79.38],"Australia/Sydney":["سىدنېي",-33.87,151.21],"Australia/Adelaide":["ئادېلايد",-34.93,138.6],"Asia/Tokyo":["توكيو",35.68,139.69],"Asia/Karachi":["كاراچى",24.86,67.0],"Africa/Cairo":["قاھىرە",30.04,31.24]};
