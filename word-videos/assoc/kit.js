/* Drawing kit shared with the story videos: palette, items, characters, scenes. */

let TL=null;const INTRO=2.6;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x<.5?2*x*x:1-((-2*x+2)**2)/2};
const lerp=(a,b,k)=>a+(b-a)*k;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const AR=(x,y,size,fill,txt,extra="")=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}" style="font-family:Amiri,serif" direction="rtl" ${extra}>${esc(txt)}</text>`;

/* ===== palette & patterns ===== */
const DEFS=`<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c977"/><stop offset=".55" stop-color="#fbe3b4"/><stop offset="1" stop-color="#fdf0d6"/></linearGradient>
<linearGradient id="skyday" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb7e8"/><stop offset=".7" stop-color="#bfe3f5"/><stop offset="1" stop-color="#e8f5fb"/></linearGradient>
<linearGradient id="skynight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1838"/><stop offset=".7" stop-color="#1d3566"/><stop offset="1" stop-color="#2f4a7a"/></linearGradient>
<linearGradient id="skyrain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8b99"/><stop offset="1" stop-color="#c3ccd4"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4c38f"/><stop offset="1" stop-color="#d2a86d"/></linearGradient>
<linearGradient id="roomwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a33"/><stop offset="1" stop-color="#8a6243"/></linearGradient>
<linearGradient id="hotelwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe3cc"/><stop offset="1" stop-color="#e2d0ad"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f5a"/><stop offset="1" stop-color="#b3794a"/></linearGradient>
<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc06a"/><stop offset="1" stop-color="#5f9a45"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcff"/><stop offset="1" stop-color="#3d9be0"/></linearGradient>
<linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb3e6"/><stop offset="1" stop-color="#2f7fc0"/></linearGradient>
<linearGradient id="tea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0582a"/><stop offset="1" stop-color="#8e2f12"/></linearGradient>
<linearGradient id="glassg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".3" stop-color="#dff3ff" stop-opacity=".35"/><stop offset="1" stop-color="#ffffff" stop-opacity=".6"/></linearGradient>
<radialGradient id="sunglow"><stop offset="0" stop-color="#fff4c2"/><stop offset=".35" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
<radialGradient id="moonglow"><stop offset="0" stop-color="#fffbe8" stop-opacity=".9"/><stop offset=".4" stop-color="#dfe8ff" stop-opacity=".35"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>
<radialGradient id="lampglow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
<radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<pattern id="atlas" width="60" height="120" patternUnits="userSpaceOnUse"><rect width="60" height="120" fill="#c8243c"/><path d="M0 0 L15 30 L0 60 L15 90 L0 120 H-1V0z M30 0 L45 30 L30 60 L45 90 L30 120 L18 120 L33 90 L18 60 L33 30 L18 0z" fill="#ffc83d"/><path d="M48 0 L60 24 L48 48 L60 72 L48 96 L60 120 H54 L44 96 L54 72 L44 48 L54 24 L44 0z" fill="#1f5fa8"/><path d="M18 0 L24 12 L18 24" stroke="#fff" stroke-width="3" fill="none"/></pattern>
<pattern id="atlasB" width="60" height="120" patternUnits="userSpaceOnUse"><rect width="60" height="120" fill="#1f6f8b"/><path d="M0 0 L15 30 L0 60 L15 90 L0 120 H-1V0z M30 0 L45 30 L30 60 L45 90 L30 120 L18 120 L33 90 L18 60 L33 30 L18 0z" fill="#f2d16b"/><path d="M48 0 L60 24 L48 48 L60 72 L48 96 L60 120 H54 L44 96 L54 72 L44 48 L54 24 L44 0z" fill="#b8324a"/></pattern>
<pattern id="chapan" width="28" height="40" patternUnits="userSpaceOnUse"><rect width="28" height="40" fill="#2b4f86"/><rect x="0" width="5" height="40" fill="#e7b64c"/><rect x="12" width="3" height="40" fill="#3f8a5a"/><rect x="20" width="2" height="40" fill="#d9e2ef" opacity=".5"/></pattern>
<pattern id="chapanG" width="28" height="40" patternUnits="userSpaceOnUse"><rect width="28" height="40" fill="#2f6b4a"/><rect x="0" width="4" height="40" fill="#d8b44a"/><rect x="14" width="3" height="40" fill="#1d4a33"/></pattern>
<pattern id="chapanB" width="28" height="40" patternUnits="userSpaceOnUse"><rect width="28" height="40" fill="#7a4a2a"/><rect x="0" width="4" height="40" fill="#e0b25c"/><rect x="14" width="3" height="40" fill="#4f2e18"/></pattern>
<pattern id="carpet" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="#9e2430"/><path d="M35 8 L62 35 L35 62 L8 35z" fill="#c9453f"/><path d="M35 20 L50 35 L35 50 L20 35z" fill="#f0c15a"/><circle cx="35" cy="35" r="5" fill="#1f4e79"/></pattern>
<pattern id="tiles" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 0 H80 M0 20 H80 M40 0 V20 M0 20 V40 M80 20V40" stroke="#9f6a3d" stroke-width="2" opacity=".55"/></pattern>
<pattern id="marble" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#d9cfc0"/><path d="M0 0 H120 M60 0 V60 M0 30 H0" stroke="#bfb29d" stroke-width="2"/></pattern>
<pattern id="doppa" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#141414"/><path d="M11 3 q7 8 0 16 q-7 -8 0 -16z" fill="none" stroke="#f3f0e6" stroke-width="2.2"/></pattern>
<pattern id="doppaR" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#b5172f"/><circle cx="9" cy="9" r="4" fill="#ffcf4a"/><circle cx="9" cy="9" r="1.6" fill="#1b7a4b"/></pattern>
<pattern id="scarfR" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#d8473f"/><circle cx="12" cy="12" r="4" fill="#f6c453"/><circle cx="0" cy="0" r="3" fill="#fff" opacity=".6"/><circle cx="24" cy="24" r="3" fill="#fff" opacity=".6"/></pattern>
</defs>`;

/* ===== small things ===== */
function grapes(x,y,k=1){let s="";for(let r=0;r<5;r++)for(let c=0;c<5-r;c++)s+=`<circle cx="${x+(c-(4-r)/2)*13*k}" cy="${y+r*12*k}" r="${7.5*k}" fill="${(r+c)%2?"#6b2a5e":"#7e3670"}"/>`;return s+`<path d="M${x} ${y-8*k} q4 -14 14 -18" stroke="#5b7a2c" stroke-width="3" fill="none"/>`}
function leaf(x,y,r,a,c="#4f8a35"){return`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 c-${r} -${r*.4} -${r} -${r*1.4} 0 -${r*1.6} c${r} ${r*.2} ${r} ${r*1.2} 0 ${r*1.6}z" fill="${c}"/><path d="M0 0 v-${r*1.4}" stroke="#3a6b26" stroke-width="2"/></g>`}
function glassSVG(x,y,rot,water=1,k=1,fill="url(#water)"){return`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-22 -40 L22 -40 L18 34 L-18 34z" fill="url(#glassg)" stroke="#bfe3f7" stroke-width="3"/>${water>0?`<path d="M${-21+(1-water)*2} ${34-70*water} L${21-(1-water)*2} ${34-70*water} L18 34 L-18 34z" fill="${fill}" opacity=".9"/>`:""}<path d="M-12 -30 L-10 24" stroke="#fff" stroke-width="4" opacity=".7"/></g>`}
function teaGlass(x,y,rot,k=1){return`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-16 -30 Q-22 0 -14 26 H14 Q22 0 16 -30z" fill="url(#tea)" stroke="#f6e2c8" stroke-width="3"/><ellipse cx="0" cy="-30" rx="16" ry="4" fill="#e07a45"/><ellipse cx="0" cy="30" rx="26" ry="6" fill="#d6b25a"/><path d="M-8 -22 L-6 18" stroke="#fff" stroke-width="3" opacity=".5"/></g>`}
function nan(x,y,k=1){return`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="44" ry="40" fill="#d98a3c"/><ellipse cx="0" cy="0" rx="40" ry="36" fill="#eaa552"/><ellipse cx="0" cy="0" rx="22" ry="20" fill="#f3c27a"/>${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${Math.cos(i*.785)*12}" cy="${Math.sin(i*.785)*11}" r="2.4" fill="#a9652a"/>`).join("")}<circle r="2.4" fill="#a9652a"/></g>`}
function apple(x,y,k=1,bite=0){return`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -14 C-30 -30 -40 10 -18 30 C-8 38 8 38 18 30 C40 10 30 -30 0 -14z" fill="#d7263d"/><path d="M0 -14 q2 -14 10 -20" stroke="#5a3a1a" stroke-width="4" fill="none"/>${leaf(8,-28,10,60)}<ellipse cx="-12" cy="0" rx="5" ry="10" fill="#fff" opacity=".35"/>${bite?`<circle cx="26" cy="4" r="14" fill="#f3e6c0"/><circle cx="34" cy="4" r="14" fill="${bite===2?"none":"none"}"/>`:""}</g>`}
function keySVG(x,y,k=1){return`<g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-18" r="13" fill="none" stroke="#e7b64c" stroke-width="7"/><path d="M0 -6 V30 M0 18 h10 M0 26 h8" stroke="#e7b64c" stroke-width="7" stroke-linecap="round"/><rect x="-12" y="-52" width="24" height="22" rx="4" fill="#c0392b"/><text x="0" y="-36" text-anchor="middle" font-size="14" fill="#fff" font-weight="800">12</text></g>`}
function bagSVG(x,y,k=1){return`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16 0 q0 -22 16 -22 q16 0 16 22" stroke="#5a3a22" stroke-width="7" fill="none"/><rect x="-46" y="0" width="92" height="74" rx="12" fill="#8a4b2a"/><rect x="-46" y="26" width="92" height="10" fill="#6b3a1f"/><rect x="-8" y="20" width="16" height="22" rx="3" fill="#e7b64c"/></g>`}
function bowlSVG(x,y,k=1,plov=0){return`<g transform="translate(${x} ${y}) scale(${k})">${plov?`<ellipse cx="0" cy="-12" rx="58" ry="26" fill="#f2c35a"/>${[...Array(14)].map((_,i)=>`<circle cx="${-40+i*6+(i%3)*2}" cy="${-14-(i%4)*5}" r="5" fill="${i%3?"#e88b2e":"#f7d57a"}"/>`).join("")}<rect x="-12" y="-34" width="10" height="16" rx="4" fill="#9a3a1a"/><rect x="8" y="-32" width="12" height="14" rx="4" fill="#9a3a1a"/>`:`<ellipse cx="0" cy="-10" rx="48" ry="12" fill="#f5efe0"/>`}<path d="M-64 -10 Q0 50 64 -10z" fill="#fff" stroke="#2a6fa8" stroke-width="5"/><path d="M-50 4 Q0 30 50 4" stroke="#2a6fa8" stroke-width="4" fill="none"/></g>`}
function jugSmall(x,y,k=1){return`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 30 Q-40 -10 -18 -30 H18 Q40 -10 26 30z" fill="#2f8f8a"/><path d="M22 -18 q34 -10 40 -34" stroke="#2f8f8a" stroke-width="8" fill="none"/><path d="M-20 -4 Q0 6 20 -4" stroke="#e7b64c" stroke-width="4" fill="none"/>${[0,1,2].map(i=>`<circle cx="${66+i*6}" cy="${-46+i*16}" r="4" fill="#7cc7ff"/>`).join("")}</g>`}
function specsSVG(x,y,k=1){return`<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="#3a2a1a" stroke-width="5"><circle cx="-20" cy="0" r="15" fill="#dff3ff66"/><circle cx="20" cy="0" r="15" fill="#dff3ff66"/><path d="M-5 0 h10"/></g>`}
function sweat(x,y,t){let s="";for(let i=0;i<3;i++){const p=(t*0.8+i/3)%1;s+=`<path d="M${x+i*18} ${y+p*40} q-6 10 0 14 q6 -4 0 -14z" fill="#7cc7ff" opacity="${1-p}"/>`}return s}
function zzz(x,y,t){let s="";for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;s+=`<text x="${x+p*60}" y="${y-p*90}" font-size="${30+p*24}" font-weight="800" fill="#cfe3ff" opacity="${Math.sin(p*Math.PI)}">Z</text>`}return s}
function bubble(x,y,word,k){return`<g transform="translate(${x} ${y}) scale(${k})" opacity="${clamp(k*1.4)}"><rect x="-130" y="-66" width="260" height="110" rx="32" fill="#fffdf6" stroke="#e7b64c" stroke-width="6"/><path d="M-14 42 L0 72 L18 42z" fill="#fffdf6"/>${AR(0,20,72,"#c0392b",word)}</g>`}
function item(name,x,y,o={}){
  if(!name)return"";
  if(name==="glass")return glassSVG(x,y-30,o.rot||0,o.water??1,o.k||1);
  if(name==="tea")return teaGlass(x,y-24,o.rot||0,o.k||1);
  if(name==="bread")return nan(x+6,y-24,o.k||.8);
  if(name==="apple")return apple(x,y-20,(o.k||1)*.8,o.bite);
  if(name==="key")return keySVG(x,y,o.k||1);
  if(name==="bag")return bagSVG(x,y+10,(o.k||1)*.8);
  if(name==="bowl")return bowlSVG(x,y-6,(o.k||1)*.8);
  if(name==="plov")return bowlSVG(x,y-6,(o.k||1)*.9,1);
  if(name==="jug")return jugSmall(x+10,y-10,(o.k||1)*.8);
  if(name==="specs")return specsSVG(x,y-10,(o.k||1));
  return"";
}

/* ===== characters ===== */
function eye(x,y,blink,r=7,dir=1){if(blink)return`<path d="M${x-r} ${y} q${r} 4 ${2*r} 0" stroke="#2b1a10" stroke-width="3" fill="none"/>`;return`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.1}" fill="#fff"/><circle cx="${x+2*dir}" cy="${y+1}" r="${r*.62}" fill="#2b1a10"/><circle cx="${x+3.5*dir}" cy="${y-1.5}" r="${r*.22}" fill="#fff"/>`}
const LOOK={
  gpa:{coat:"url(#chapan)",edge:"#1d375e",sleeve:"#2b4f86",beard:"long",bc:"#f2f0ea",brow:"#f4f2ec",hat:"doppa",skin:"#e2a97e",stick:1,sash:"#3f8a5a"},
  dad:{coat:"url(#chapanG)",edge:"#173d2a",sleeve:"#2f6b4a",beard:"short",bc:"#2b1a10",brow:"#2b1a10",hat:"doppa",skin:"#e0a77c",sash:"#b8324a"},
  nb:{coat:"url(#chapanB)",edge:"#3f2412",sleeve:"#7a4a2a",beard:"mid",bc:"#a9a49a",brow:"#6b665e",hat:"doppa",skin:"#d89c70",sash:"#2f6b4a"},
  clerk:{coat:"#263a5e",edge:"#152238",sleeve:"#263a5e",beard:"none",mus:1,bc:"#2b1a10",brow:"#2b1a10",hat:"hair",skin:"#e8b48c",tie:1},
  mom:{coat:"url(#atlasB)",edge:"#0f4153",sleeve:"#1f6f8b",beard:"none",brow:"#2b1a10",hat:"scarf",scarf:"url(#scarfR)",scarfEdge:"#a8302a",skin:"#f0c09a",woman:1},
  nine:{coat:"#4a3b6b",edge:"#2c2245",sleeve:"#4a3b6b",beard:"none",brow:"#bdb6aa",hat:"scarf",scarf:"#f4f1e8",scarfEdge:"#cfc8b8",skin:"#e4ad86",woman:1,old:1,stick:1}
};
// arm poses for the front arm (adult coordinates; children are scaled)
const POSE={down:[[66,-290],[96,-190],[84,-150]],hold:[[66,-290],[110,-220],[96,-196]],give:[[66,-290],[130,-240],[156,-232]],
  drink:[[66,-290],[96,-330],[50,-352]],eat:[[66,-290],[100,-330],[44,-358]],raise:[[66,-290],[120,-340],[146,-410]],
  wave:[[66,-290],[130,-340],[124,-450]],point:[[66,-290],[150,-300],[196,-318]],heart:[[66,-290],[84,-200],[18,-246]],
  head:[[66,-290],[120,-390],[40,-462]],eye:[[66,-290],[104,-350],[38,-404]],wash:[[66,-290],[118,-200],[146,-172]],
  wipe:[[66,-290],[96,-190],[84,-150]],play:[[66,-290],[96,-190],[84,-150]]};
const BACK={down:[[-70,-290],[-96,-190],[-84,-150]],wipe:[[-70,-290],[-40,-330],[-8,-436]],wash:[[-70,-290],[40,-210],[110,-176]]};
function armPts(pose,t,child){
  let p=(POSE[pose]||POSE.down).map(q=>[...q]);
  if(pose==="wave"){const w=Math.sin(t*9)*22;p[2]=[p[2][0]+w,p[2][1]+Math.abs(w)*.3]}
  if(pose==="eat"||pose==="drink"){const w=(Math.sin(t*5)+1)*6;p[2]=[p[2][0]+w,p[2][1]+w]}
  if(child)p=p.map(([x,y])=>[x*.62,y*.697]);
  return p;
}
function armPath(p,c,w,skin){return`<path d="M${p[0][0]} ${p[0][1]} Q${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/><circle cx="${p[2][0]}" cy="${p[2][1]}" r="${w*.45}" fill="${skin}"/>`}
function handItem(o,p,child){
  if(!o.hold)return"";const [x,y]=p[2];const k=child?.8:1;
  if(o.pose==="drink"||o.pose==="eat"){
    if(o.hold==="glass")return glassSVG(x-14,y-14,-62,o.water??.5,k);
    if(o.hold==="tea")return teaGlass(x-12,y-12,-58,k);
    return item(o.hold,x,y+10,{k,bite:1});
  }
  if(o.hold==="bag"&&o.pose==="hold")return bagSVG(x,y,k*.8);
  return item(o.hold,x,y,{k});
}
function adult(o){
  const L=LOOK[o.c],d=o.dir||1,m=o.mouth||0,step=o.walk!=null?Math.sin(o.walk*Math.PI*2):0,bob=o.walk!=null?Math.abs(Math.cos(o.walk*Math.PI*2))*4:0;
  let s=`<g transform="translate(${o.x} ${o.y-bob}) scale(${d} 1)">`;
  s+=`<ellipse cx="0" cy="${bob+4}" rx="95" ry="16" fill="#3a2414" opacity=".25"/>`;
  if(L.stick)s+=`<path d="M-78 ${-150+step*4} L-92 0" stroke="#6b3f22" stroke-width="9" stroke-linecap="round"/>`;
  s+=`<path d="M-34 ${-8-Math.max(0,step)*10} q0 14 -30 14 h40 v-20z" fill="#2b1d14"/><path d="M16 ${-8-Math.max(0,-step)*10} q0 14 34 14 h-40 v-20z" fill="#2b1d14"/>`;
  s+=`<path d="M-70 -300 Q-84 -150 -92 -18 Q0 -2 92 -18 Q84 -150 70 -300 Q0 -322 -70 -300z" fill="${L.coat}"/>`;
  s+=`<path d="M-70 -300 Q-84 -150 -92 -18 Q0 -2 92 -18 Q84 -150 70 -300" fill="none" stroke="${L.edge}" stroke-width="5"/>`;
  if(L.tie)s+=`<path d="M-26 -312 L0 -230 L26 -312z" fill="#fff"/><path d="M-7 -300 L7 -300 L10 -220 L0 -204 L-10 -220z" fill="#b8243a"/><path d="M0 -230 V-30" stroke="${L.edge}" stroke-width="3"/>`;
  else if(L.woman)s+=`<path d="M-80 -120 Q0 -104 80 -120" stroke="${L.edge}" stroke-width="4" fill="none" opacity=".6"/>`;
  else s+=`<path d="M0 -312 L0 -12" stroke="${L.edge}" stroke-width="5"/><path d="M-6 -300 L22 -190" stroke="#f3efe4" stroke-width="10"/>`;
  if(L.sash)s+=`<path d="M-86 -170 Q0 -150 86 -170 L84 -140 Q0 -124 -84 -140z" fill="${L.sash}"/><path d="M20 -150 l18 52 l14 -6 l-10 -48z" fill="${L.sash}"/>`;
  const back=BACK[o.pose]||BACK.down;
  s+=armPath(back,L.sleeve,34,"#d99a6c");
  // head
  s+=`<g transform="translate(0 -396) rotate(${(o.tilt||0)*-14})">`;
  if(L.hat==="scarf")s+=`<path d="M-72 -10 Q-78 -96 0 -104 Q78 -96 72 -10 Q80 70 50 96 Q0 116 -50 96 Q-80 70 -72 -10z" fill="${L.scarf}" stroke="${L.scarfEdge}" stroke-width="4"/>`;
  s+=`<rect x="-22" y="40" width="44" height="40" fill="${L.skin}" filter="brightness(.9)"/>`;
  if(L.hat!=="scarf")s+=`<ellipse cx="-58" cy="0" rx="12" ry="18" fill="${L.skin}"/><ellipse cx="58" cy="0" rx="12" ry="18" fill="${L.skin}"/>`;
  s+=`<ellipse cx="0" cy="0" rx="${L.woman?52:58}" ry="${L.woman?62:66}" fill="${L.skin}"/><ellipse cx="12" cy="10" rx="36" ry="42" fill="#fff" opacity=".1"/>`;
  s+=`<ellipse cx="-30" cy="18" rx="11" ry="7" fill="#e88b7a" opacity=".45"/><ellipse cx="30" cy="18" rx="11" ry="7" fill="#e88b7a" opacity=".45"/>`;
  s+=eye(-21,-8,o.blink,7.5)+eye(21,-8,o.blink,7.5);
  if(o.specs)s+=specsSVG(0,-8,1.05);
  s+=`<path d="M-36 -26 q14 -10 28 -2 M36 -26 q-14 -10 -28 -2" stroke="${L.brow}" stroke-width="${L.woman?4:7}" stroke-linecap="round" fill="none"/>`;
  if(L.old)s+=`<path d="M-44 -2 q-6 6 -2 12 M44 -2 q6 6 2 12 M-14 -40 h28" stroke="#b98262" stroke-width="2.5" fill="none"/>`;
  s+=`<path d="M0 -4 q-9 22 -2 26 q6 2 10 -2" stroke="#b8714a" stroke-width="4" fill="none"/>`;
  if(L.beard==="long")s+=`<path d="M-54 6 Q-60 96 -18 130 Q0 150 18 130 Q60 96 54 6 Q40 50 14 42 Q0 36 -14 42 Q-40 50 -54 6z" fill="${L.bc}"/><path d="M-30 80 q4 24 10 34 M0 90 v40 M28 78 q-4 24 -10 34" stroke="#d9d5cb" stroke-width="3" fill="none"/>`;
  if(L.beard==="short")s+=`<path d="M-56 0 Q-56 70 -14 84 Q0 90 14 84 Q56 70 56 0 Q44 40 14 40 Q0 36 -14 40 Q-44 40 -56 0z" fill="${L.bc}"/>`;
  if(L.beard==="mid")s+=`<path d="M-55 4 Q-58 84 -16 106 Q0 116 16 106 Q58 84 55 4 Q42 46 14 42 Q0 37 -14 42 Q-42 46 -55 4z" fill="${L.bc}"/>`;
  s+=`<ellipse cx="0" cy="40" rx="${12+m*4}" ry="${2+m*11}" fill="#5a2a22"/>`;
  if(L.beard!=="none")s+=`<path d="M-30 30 Q-14 18 0 26 Q14 18 30 30 Q14 32 0 30 Q-14 32 -30 30z" fill="${L.bc}"/>`;
  if(L.mus)s+=`<path d="M-24 28 Q-10 18 0 24 Q10 18 24 28 Q10 28 0 27 Q-10 28 -24 28z" fill="${L.bc}"/>`;
  if(L.woman&&m<.08)s+=`<path d="M-12 38 Q0 46 12 38" stroke="#a0403a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if(L.hat==="doppa")s+=`<path d="M-56 -44 Q-60 -104 0 -108 Q60 -104 56 -44 Q0 -56 -56 -44z" fill="url(#doppa)"/><path d="M-56 -44 Q0 -56 56 -44" stroke="#f3f0e6" stroke-width="4" fill="none"/>`;
  if(L.hat==="hair")s+=`<path d="M-58 -10 Q-64 -78 0 -78 Q64 -78 58 -10 Q50 -46 0 -50 Q-50 -46 -58 -10z" fill="#2b1a10"/>`;
  if(L.hat==="scarf")s+=`<path d="M-56 -10 Q-58 -76 0 -80 Q58 -76 56 -10 Q46 -50 0 -54 Q-46 -50 -56 -10z" fill="${L.scarf}"/><path d="M-56 -10 Q-46 -50 0 -54 Q46 -50 56 -10" stroke="${L.scarfEdge}" stroke-width="4" fill="none"/>`;
  s+=`</g>`;
  const p=armPts(o.pose,o.t,false);
  s+=armPath(p,L.sleeve,34,"#d99a6c")+handItem(o,p,false);
  return s+`</g>`;
}
function child(o){
  const boy=o.c==="boy",d=o.dir||1,m=o.mouth||0,step=o.walk!=null?Math.sin(o.walk*Math.PI*2):0,bob=o.walk!=null?Math.abs(Math.cos(o.walk*Math.PI*2))*5:0;
  const sleeve=boy?"#3a78c2":"#c8243c";
  let s=`<g transform="translate(${o.x} ${o.y-bob}) scale(${d} 1)">`;
  s+=`<ellipse cx="0" cy="${bob+4}" rx="62" ry="11" fill="#3a2414" opacity=".25"/>`;
  if(boy){
    s+=`<rect x="-30" y="-110" width="24" height="${106-Math.max(0,step)*8}" fill="#2e3b52"/><rect x="6" y="-110" width="24" height="${106-Math.max(0,-step)*8}" fill="#2e3b52"/>`;
    s+=`<path d="M-34 ${-6-Math.max(0,step)*8} h30 v10 h-34z" fill="#2b1d14"/><path d="M4 ${-6-Math.max(0,-step)*8} h32 v10 h-32z" fill="#2b1d14"/>`;
    s+=`<path d="M-44 -212 Q-50 -150 -48 -100 Q0 -92 48 -100 Q50 -150 44 -212 Q0 -226 -44 -212z" fill="#3a78c2"/><path d="M0 -216 V-104" stroke="#2c5f9e" stroke-width="3"/><path d="M-48 -112 H48" stroke="#5a3a22" stroke-width="8"/>`;
  }else{
    s+=`<rect x="-26" y="-40" width="16" height="${36-Math.max(0,step)*8}" fill="#f1e6d0"/><rect x="10" y="-40" width="16" height="${36-Math.max(0,-step)*8}" fill="#f1e6d0"/>`;
    s+=`<path d="M-30 ${-6-Math.max(0,step)*8} h26 v8 h-30z" fill="#b5172f"/><path d="M6 ${-6-Math.max(0,-step)*8} h28 v8 h-28z" fill="#b5172f"/>`;
    s+=`<path d="M-42 -210 Q-50 -120 -74 -36 Q0 -22 74 -36 Q50 -120 42 -210 Q0 -226 -42 -210z" fill="url(#atlas)"/><path d="M-74 -36 Q0 -22 74 -36" stroke="#7a1022" stroke-width="5" fill="none"/><path d="M-20 -214 Q0 -196 20 -214" stroke="#ffc83d" stroke-width="5" fill="none"/>`;
  }
  const back=(BACK[o.pose]||BACK.down).map(([x,y])=>[x*.6,y*.69]);
  s+=armPath(back,sleeve,22,"#e8b48c");
  if(!boy){s+=`<path d="M-44 -280 Q-62 -200 -50 -128" stroke="#2b1a10" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M44 -280 Q62 -200 50 -128" stroke="#2b1a10" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    for(let i=0;i<5;i++)s+=`<path d="M${-56+i} ${-250+i*24} l10 6 M${56-i} ${-250+i*24} l-10 6" stroke="#4a2e1c" stroke-width="3"/>`}
  s+=`<g transform="translate(0 -276) rotate(${(o.tilt||0)*-14})"><rect x="-14" y="30" width="28" height="30" fill="#d9a07a"/>`;
  if(boy)s+=`<ellipse cx="-46" cy="4" rx="9" ry="13" fill="#e8b48c"/><ellipse cx="46" cy="4" rx="9" ry="13" fill="#e8b48c"/>`;
  s+=`<ellipse cx="0" cy="0" rx="46" ry="50" fill="#efc09a"/>`;
  s+=boy?`<path d="M-46 -4 Q-44 -54 0 -54 Q44 -54 46 -4 Q36 -30 0 -32 Q-36 -30 -46 -4z" fill="#2b1a10"/>`:`<path d="M-46 -6 Q-40 -56 0 -54 Q40 -56 46 -6 Q30 -30 0 -32 Q-30 -30 -46 -6z" fill="#2b1a10"/>`;
  s+=`<ellipse cx="-24" cy="16" rx="9" ry="6" fill="#f08a84" opacity=".55"/><ellipse cx="24" cy="16" rx="9" ry="6" fill="#f08a84" opacity=".55"/>`;
  s+=eye(-17,0,o.blink,7)+eye(17,0,o.blink,7);
  s+=`<path d="M-26 -16 q9 -6 18 -1 M26 -16 q-9 -6 -18 -1" stroke="#2b1a10" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  s+=`<path d="M0 6 q-4 8 0 10" stroke="#c8865e" stroke-width="3" fill="none"/>`;
  s+=m>0.08?`<ellipse cx="0" cy="28" rx="${8+m*3}" ry="${2+m*8}" fill="#7a2a2a"/>`:`<path d="M-9 26 Q0 33 9 26" stroke="#7a2a2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  s+=boy?`<path d="M-42 -30 Q-44 -78 0 -80 Q44 -78 42 -30 Q0 -40 -42 -30z" fill="url(#doppa)"/><path d="M-42 -30 Q0 -40 42 -30" stroke="#f3f0e6" stroke-width="3" fill="none"/>`
         :`<path d="M-40 -34 Q-42 -80 0 -82 Q42 -80 40 -34 Q0 -44 -40 -34z" fill="url(#doppaR)"/><path d="M-40 -34 Q0 -44 40 -34" stroke="#ffcf4a" stroke-width="3" fill="none"/>`;
  s+=`</g>`;
  const p=armPts(o.pose,o.t,true);
  s+=armPath(p,sleeve,22,"#e8b48c")+handItem(o,p,true);
  return s+`</g>`;
}
const isChild=c=>c==="boy"||c==="girl";
function person(o){return isChild(o.c)?child(o):adult(o)}
function headY(c){return isChild(c)?-276:-396}

/* ===== scenes (world 1600 x 900) ===== */
function courtyard(){
  let s=`<rect width="1600" height="900" fill="url(#sky)"/>`;
  s+=`<circle cx="1290" cy="120" r="210" fill="url(#sunglow)"/><circle cx="1290" cy="120" r="62" fill="#fff3c4"/>`;
  for(const[x,h]of[[90,260],[160,300],[1480,280],[1540,240]])s+=`<path d="M${x} 420 q-26 -${h*.6} 0 -${h} q26 ${h*.4} 0 ${h}z" fill="#8aa25c" opacity=".7"/>`;
  s+=`<rect x="0" y="300" width="1600" height="330" fill="url(#wall)"/><rect x="0" y="290" width="1600" height="18" fill="#c79a5e"/>`;
  for(let i=0;i<60;i++){const x=(i*137)%1600,y=320+(i*53)%280;s+=`<ellipse cx="${x}" cy="${y}" rx="${10+i%7}" ry="3" fill="#b98a52" opacity=".25"/>`}
  s+=`<g transform="translate(1330 630)"><rect x="-120" y="-300" width="240" height="300" fill="#7a5233"/><rect x="-108" y="-288" width="104" height="288" fill="#2f6fa3"/><rect x="4" y="-288" width="104" height="288" fill="#2f6fa3"/>`;
  for(const ox of[-56,56])for(const oy of[-230,-140,-60])s+=`<g transform="translate(${ox} ${oy})"><rect x="-36" y="-34" width="72" height="68" rx="6" fill="none" stroke="#9ccbe8" stroke-width="4"/><path d="M0 -22 L20 0 L0 22 L-20 0z" fill="#9ccbe8"/></g>`;
  s+=`<path d="M-130 -300 Q0 -380 130 -300z" fill="#7a5233"/><circle cx="-16" cy="-140" r="7" fill="#e7b64c"/><circle cx="16" cy="-140" r="7" fill="#e7b64c"/></g>`;
  s+=`<g transform="translate(830 430)"><rect x="-90" y="-80" width="180" height="150" fill="#5a3a22"/><rect x="-78" y="-68" width="156" height="126" fill="#2a3f55"/>`;
  for(let i=-2;i<=2;i++)s+=`<path d="M${i*30} -68 V58 M-78 ${i*25} H78" stroke="#c99a5e" stroke-width="5"/>`;
  s+=`<path d="M-100 -80 Q0 -140 100 -80z" fill="#5a3a22"/></g>`;
  s+=`<g transform="translate(120 630)"><rect x="-80" y="-250" width="160" height="250" fill="#5a3a22"/><rect x="-66" y="-236" width="132" height="236" fill="#2e1f14"/><path d="M-66 -236 h132 v30 h-132z" fill="#3f2a1a"/></g>`;
  for(const x of[640,1000,1140]){s+=`<g transform="translate(${x} 630)"><path d="M-26 0 L-20 -44 H20 L26 0z" fill="#b5532f"/><circle cx="-10" cy="-58" r="14" fill="#3f7a2e"/><circle cx="12" cy="-62" r="15" fill="#4f8a35"/><circle cx="-6" cy="-72" r="9" fill="#e63b4f"/><circle cx="12" cy="-76" r="8" fill="#e63b4f"/><circle cx="2" cy="-56" r="7" fill="#ff6b7d"/></g>`}
  s+=`<rect x="0" y="620" width="1600" height="280" fill="url(#floor)"/><rect x="0" y="620" width="1600" height="280" fill="url(#tiles)"/><rect x="0" y="612" width="1600" height="12" fill="#8f5f36"/>`;
  s+=`<g transform="translate(470 760)"><rect x="-340" y="-70" width="640" height="70" fill="#8a5a33"/><rect x="-340" y="-82" width="640" height="16" fill="#a8743f"/>`;
  s+=`<rect x="-320" y="-110" width="600" height="34" rx="6" fill="url(#carpet)"/><rect x="-320" y="-110" width="600" height="34" rx="6" fill="none" stroke="#f0c15a" stroke-width="4"/>`;
  s+=`<rect x="-300" y="-160" width="110" height="52" rx="18" fill="#2e7d6a"/><rect x="-290" y="-150" width="90" height="10" rx="5" fill="#f0c15a"/>`;
  s+=`<rect x="-60" y="-150" width="200" height="14" rx="4" fill="#6b3f22"/><rect x="-50" y="-136" width="12" height="26" fill="#6b3f22"/><rect x="118" y="-136" width="12" height="26" fill="#6b3f22"/>`;
  s+=`<g transform="translate(0 -150)"><ellipse cx="0" cy="-30" rx="34" ry="28" fill="#2a6fa8"/><path d="M30 -38 q26 -6 30 -26" stroke="#2a6fa8" stroke-width="8" fill="none"/><rect x="-9" y="-64" width="18" height="10" rx="4" fill="#2a6fa8"/><path d="M-20 -30 h40" stroke="#fff" stroke-width="4"/></g>`;
  s+=`<g transform="translate(90 -150)"><path d="M-24 -18 Q0 6 24 -18z" fill="#fff" stroke="#2a6fa8" stroke-width="4"/></g></g>`;
  s+=`<g transform="translate(330 650)"><path d="M-40 0 Q-62 -60 -30 -92 L-20 -118 H20 L30 -92 Q62 -60 40 0z" fill="#2f8f8a"/><path d="M-30 -92 Q0 -80 30 -92" stroke="#e7b64c" stroke-width="5" fill="none"/><path d="M-36 -40 Q0 -26 36 -40" stroke="#e7b64c" stroke-width="5" fill="none"/><path d="M34 -80 q30 10 18 50" stroke="#2f8f8a" stroke-width="9" fill="none"/><ellipse cx="0" cy="-118" rx="22" ry="6" fill="#1c5e5a"/></g>`;
  for(let i=0;i<26;i++){const x=(i*173)%1600,y=650+(i*61)%230;s+=`<ellipse cx="${x}" cy="${y}" rx="${30+i%5*10}" ry="${10+i%3*4}" fill="#fff4c9" opacity=".18"/>`}
  return s;
}
function trellis(t){
  let s=`<rect x="0" y="0" width="1600" height="26" fill="#7a5233"/>`;
  for(let x=-20;x<1600;x+=160)s+=`<rect x="${x}" y="0" width="16" height="60" fill="#6b4529"/>`;
  s+=`<rect x="40" y="0" width="22" height="640" fill="#7a5233"/><rect x="1540" y="0" width="22" height="640" fill="#7a5233"/>`;
  const sway=Math.sin(t*1.3)*2;
  for(let i=0;i<46;i++){const x=(i*71)%1640-20,y=20+(i*37)%90;s+=leaf(x,y+sway*(i%3),26+(i%4)*5,(i*47)%360)}
  for(const[x,y]of[[220,70],[520,95],[760,60],[1080,90],[1420,75]])s+=`<g transform="translate(0 ${sway})">${grapes(x,y,1.1)}</g>`;
  s+=`<path d="M51 30 q30 120 -10 240 q-30 120 10 240" stroke="#4f8a35" stroke-width="5" fill="none"/>`;
  for(let i=0;i<8;i++)s+=leaf(51+(i%2?18:-18),80+i*60,18,i%2?40:-40);
  return s;
}
function room(){
  let s=`<rect width="1600" height="900" fill="url(#roomwall)"/>`;
  // window with night sky and moon
  s+=`<g transform="translate(1000 330)"><rect x="-130" y="-130" width="260" height="230" fill="#5a3a22"/><rect x="-115" y="-115" width="230" height="200" fill="url(#skynight)"/><circle cx="50" cy="-50" r="70" fill="url(#moonglow)"/><circle cx="50" cy="-50" r="28" fill="#fff6d6"/>`;
  for(let i=0;i<9;i++)s+=`<circle cx="${-100+(i*53)%200}" cy="${-100+(i*37)%170}" r="2" fill="#fff"/>`;
  s+=`<path d="M0 -115 V85 M-115 -15 H115" stroke="#5a3a22" stroke-width="10"/></g>`;
  // wall carpet
  s+=`<g transform="translate(480 300)"><rect x="-230" y="-150" width="460" height="260" fill="url(#carpet)"/><rect x="-230" y="-150" width="460" height="260" fill="none" stroke="#f0c15a" stroke-width="8"/></g>`;
  // niche shelf with teapot and quilts
  s+=`<g transform="translate(1400 420)"><path d="M-110 120 V-120 Q0 -200 110 -120 V120z" fill="#4a3020"/>`;
  for(let i=0;i<4;i++)s+=`<rect x="-90" y="${40-i*36}" width="180" height="34" rx="8" fill="${["#c8243c","#1f6f8b","#e7b64c","#3f8a5a"][i]}"/>`;
  s+=`</g>`;
  // floor and rug
  s+=`<rect x="0" y="640" width="1600" height="260" fill="#6b4529"/><rect x="0" y="632" width="1600" height="12" fill="#4a3020"/>`;
  s+=`<path d="M60 860 L180 700 H1420 L1540 860z" fill="url(#carpet)" opacity=".9"/>`;
  // lamp glow
  s+=`<circle cx="720" cy="260" r="420" fill="url(#lampglow)"/><path d="M720 0 V150" stroke="#2b1a10" stroke-width="4"/><path d="M680 150 h80 l-14 40 h-52z" fill="#e7b64c"/><circle cx="720" cy="200" r="16" fill="#fff3c4"/>`;
  return s;
}
function land(){
  const id=TL.id,night=id==="qamar",rain=id==="matar",big=id==="jabal",riv=id==="nahr";
  let s=`<rect width="1600" height="900" fill="url(#${night?"skynight":rain?"skyrain":"skyday"})"/>`;
  if(night){for(let i=0;i<60;i++)s+=`<circle cx="${(i*263)%1600}" cy="${(i*97)%420}" r="${1+i%3}" fill="#fff" opacity="${.5+(i%5)/10}"/>`;
    s+=`<circle cx="1150" cy="180" r="200" fill="url(#moonglow)"/><circle cx="1150" cy="180" r="70" fill="#fff6d6"/><circle cx="1128" cy="164" r="14" fill="#e9e1c0"/><circle cx="1178" cy="204" r="10" fill="#e9e1c0"/>`}
  else if(!rain){s+=`<circle cx="1150" cy="170" r="${id==="shams"?300:200}" fill="url(#sunglow)"/><circle cx="1150" cy="170" r="${id==="shams"?90:60}" fill="#fff1a8"/>`;
    if(id==="shams")for(let i=0;i<12;i++)s+=`<path d="M${1150+Math.cos(i*.524)*120} ${170+Math.sin(i*.524)*120} L${1150+Math.cos(i*.524)*175} ${170+Math.sin(i*.524)*175}" stroke="#ffd166" stroke-width="12" stroke-linecap="round"/>`;
    for(const[x,y,k]of[[260,140,1],[620,90,.8],[1480,230,.7]])s+=`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="80" ry="34"/><ellipse cx="-50" cy="12" rx="50" ry="26"/><ellipse cx="56" cy="10" rx="56" ry="28"/></g>`}
  else for(const[x,y,k]of[[200,120,1.4],[700,90,1.6],[1200,130,1.5],[1550,100,1.2]])s+=`<g transform="translate(${x} ${y}) scale(${k})" fill="#6c7a88"><ellipse cx="0" cy="0" rx="110" ry="44"/><ellipse cx="-70" cy="16" rx="70" ry="34"/><ellipse cx="76" cy="14" rx="76" ry="36"/></g>`;
  // mountains
  const mh=big?1.9:1;
  s+=`<path d="M-50 ${600} L${250} ${600-260*mh} L${520} ${600} z" fill="${night?"#2c3f66":"#7d93ad"}"/><path d="M380 600 L${760} ${600-330*mh} L1140 600z" fill="${night?"#253858":"#6c84a1"}"/><path d="M1000 600 L${1320} ${600-240*mh} L1700 600z" fill="${night?"#2c3f66":"#7d93ad"}"/>`;
  s+=`<path d="M${760-62*mh} ${600-330*mh+80*mh} L760 ${600-330*mh} L${760+62*mh} ${600-330*mh+80*mh} Q760 ${600-330*mh+60*mh} ${760-62*mh} ${600-330*mh+80*mh}z" fill="#fff"/>`;
  s+=`<path d="M${250-46*mh} ${600-260*mh+62*mh} L250 ${600-260*mh} L${250+46*mh} ${600-260*mh+62*mh}z" fill="#fff"/><path d="M${1320-44*mh} ${600-240*mh+58*mh} L1320 ${600-240*mh} L${1320+44*mh} ${600-240*mh+58*mh}z" fill="#fff"/>`;
  // hills & grass
  s+=`<path d="M0 640 Q400 540 800 620 T1600 600 V900 H0z" fill="${night?"#2f5a3a":"#7fb35b"}"/>`;
  s+=`<rect x="0" y="660" width="1600" height="240" fill="${night?"#2a4f33":"url(#grass)"}"/>`;
  if(riv){s+=`<path d="M0 690 Q400 660 800 690 T1600 680 V760 Q1200 740 800 770 T0 760z" fill="url(#river)"/>`;
    for(let i=0;i<14;i++)s+=`<path class="wave" data-i="${i}" d="M${(i*131)%1600} ${700+(i*17)%50} q20 -8 40 0" stroke="#d6f0ff" stroke-width="4" fill="none"/>`}
  // poplars and a path
  for(const[x,h]of[[60,300],[130,260],[1460,320],[1540,270]])s+=`<path d="M${x} 680 q-30 -${h*.6} 0 -${h} q30 ${h*.4} 0 ${h}z" fill="${night?"#244a30":"#4f8a35"}"/><rect x="${x-5}" y="670" width="10" height="20" fill="#6b4529"/>`;
  s+=`<path d="M600 900 Q700 780 900 740 Q1100 710 1600 720 V760 Q1100 750 940 780 Q760 820 760 900z" fill="${night?"#5a5040":"#d8c08a"}" opacity=".8"/>`;
  for(let i=0;i<40;i++){const x=(i*97)%1600,y=800+(i*29)%90;s+=`<path d="M${x} ${y} l-6 -16 M${x} ${y} l0 -20 M${x} ${y} l6 -16" stroke="${night?"#1f3d26":"#4f8a35"}" stroke-width="3"/>`}
  return s;
}
function hotel(){
  let s=`<rect width="1600" height="900" fill="url(#hotelwall)"/>`;
  for(let x=80;x<1600;x+=260)s+=`<rect x="${x}" y="120" width="200" height="440" rx="6" fill="none" stroke="#cdb894" stroke-width="5"/>`;
  s+=`<rect x="0" y="80" width="1600" height="24" fill="#b8955a"/>`;
  // key board
  s+=`<g transform="translate(470 320)"><rect x="-170" y="-110" width="340" height="190" rx="10" fill="#7a5233"/>`;
  for(let r=0;r<3;r++)for(let c=0;c<6;c++)s+=`<circle cx="${-135+c*54}" cy="${-70+r*58}" r="5" fill="#e7b64c"/><rect x="${-145+c*54}" y="${-60+r*58}" width="20" height="26" rx="3" fill="${(r+c)%4?"#c0392b":"#7a5233"}" stroke="#e7b64c" stroke-width="2"/>`;
  s+=`</g>`;
  s+=`<g transform="translate(470 175)"><rect x="-150" y="-36" width="300" height="56" rx="10" fill="#1f3f63"/><text x="0" y="4" text-anchor="middle" font-size="30" font-weight="800" fill="#ffd166">RESEPSİYON</text></g>`;
  // lamp & plant
  s+=`<g transform="translate(1050 640)"><path d="M-30 0 L-22 -70 H22 L30 0z" fill="#b5532f"/>${[0,1,2,3,4,5,6].map(i=>leaf((i-3)*12,-70,40,(i-3)*22,"#3f7a2e")).join("")}</g>`;
  s+=`<rect x="0" y="640" width="1600" height="260" fill="url(#marble)"/><rect x="0" y="632" width="1600" height="12" fill="#a8895a"/>`;
  s+=`<path d="M700 900 L760 700 H1240 L1300 900z" fill="#9e2430" opacity=".85"/><path d="M720 890 L774 712 H1226 L1280 890z" fill="none" stroke="#f0c15a" stroke-width="5"/>`;
  return s;
}
function hotelDesk(){return`<g transform="translate(470 800)"><rect x="-220" y="-190" width="440" height="190" fill="#7a4a2a"/><rect x="-235" y="-205" width="470" height="24" rx="6" fill="#a8743f"/><rect x="-190" y="-160" width="380" height="130" fill="none" stroke="#5a3a22" stroke-width="6"/><circle cx="150" cy="-215" r="12" fill="#e7b64c"/></g>`}
function propSVG(p,st,t){
  const x=p.x,y=p.y;
  if(p.t==="ball"){const b=ST.ball||{x,y:0};return`<g transform="translate(${b.x} ${y-26-b.y})"><circle r="26" fill="#e63b4f"/><path d="M-26 0 H26 M0 -26 Q14 0 0 26" stroke="#fff" stroke-width="5" fill="none"/></g>`}
  if(p.t==="house")return`<g transform="translate(${x} ${y})"><rect x="-300" y="-330" width="560" height="330" fill="#e4c38f"/><path d="M-330 -320 L-20 -500 L290 -320z" fill="#9a4a2a"/><rect x="40" y="-210" width="140" height="210" fill="#2f6fa3"/><circle cx="160" cy="-100" r="8" fill="#e7b64c"/><rect x="-240" y="-240" width="160" height="120" fill="#5a3a22"/><rect x="-228" y="-228" width="136" height="96" fill="#9fd0ef"/><path d="M-160 -228 V-132 M-228 -180 H-92" stroke="#5a3a22" stroke-width="6"/><rect x="-310" y="-14" width="580" height="14" fill="#b88a55"/></g>`;
  if(p.t==="door"){const o=ST.door||0;return`<g transform="translate(${x} ${y})"><rect x="-110" y="-380" width="220" height="380" fill="#5a3a22"/><rect x="-96" y="-366" width="192" height="366" fill="#1d140c"/><g transform="translate(-96 0) scale(${1-o*.75} 1)"><rect x="0" y="-366" width="192" height="366" fill="#8a5a33"/><rect x="18" y="-340" width="156" height="140" fill="none" stroke="#5a3a22" stroke-width="6"/><rect x="18" y="-180" width="156" height="150" fill="none" stroke="#5a3a22" stroke-width="6"/><circle cx="170" cy="-190" r="10" fill="#e7b64c"/></g><rect x="-40" y="-430" width="80" height="44" rx="8" fill="#1f3f63"/><text x="0" y="-398" text-anchor="middle" font-size="30" font-weight="800" fill="#ffd166">${p.num||""}</text></g>`}
  if(p.t==="tonur")return`<g transform="translate(${x} ${y})"><path d="M-110 0 Q-120 -150 0 -170 Q120 -150 110 0z" fill="#c98a55"/><path d="M-110 0 Q-120 -150 0 -170 Q120 -150 110 0" fill="none" stroke="#a46a3a" stroke-width="6"/><ellipse cx="0" cy="-160" rx="44" ry="12" fill="#3a2414"/><path d="M-30 -168 q10 -40 -6 -70 M10 -168 q14 -36 0 -64" stroke="#fff" stroke-width="6" opacity=".35" fill="none"/>${nan(-50,-60,.6)}${nan(40,-80,.6)}</g>`;
  if(p.t==="bed")return`<g transform="translate(${x} ${y})"><rect x="-260" y="-140" width="20" height="140" fill="#6b3f22"/><rect x="240" y="-110" width="20" height="110" fill="#6b3f22"/><rect x="-262" y="-230" width="26" height="130" rx="8" fill="#7a4a2a"/><rect x="-250" y="-120" width="500" height="40" fill="#8a5a33"/><rect x="-240" y="-150" width="480" height="40" rx="14" fill="#f5efe0"/><ellipse cx="-180" cy="-158" rx="56" ry="22" fill="#fff"/></g>`;
  if(p.t==="bedcover")return`<g transform="translate(${x} ${y})"><path d="M-120 -160 Q60 -200 240 -150 L240 -110 L-120 -110z" fill="url(#atlasB)"/></g>`;
  if(p.t==="tree")return`<g transform="translate(${x} ${y})"><path d="M-30 0 Q-20 -200 -40 -300 H40 Q20 -200 30 0z" fill="#7a4a2a"/><path d="M-10 -260 L-90 -360 M20 -270 L100 -350" stroke="#7a4a2a" stroke-width="20"/>${[[-160,-420,120],[0,-500,150],[150,-420,120],[-80,-340,110],[90,-340,110],[0,-380,120]].map(([a,b,r])=>`<circle cx="${a}" cy="${b}" r="${r}" fill="#4f8a35"/>`).join("")}${[[-140,-380],[-40,-470],[60,-430],[150,-380],[0,-330],[-100,-300],[110,-300],[30,-540]].map(([a,b])=>apple(a,b,.7)).join("")}</g>`;
  if(p.t==="basin")return`<g transform="translate(${x} ${y})"><rect x="-40" y="-70" width="80" height="70" fill="#7a4a2a"/><ellipse cx="0" cy="-74" rx="80" ry="22" fill="#c98a3a"/><ellipse cx="0" cy="-76" rx="64" ry="14" fill="#7cc7ff"/><g transform="translate(110 -60)"><path d="M-24 60 Q-40 20 -20 0 L-10 -40 H10 L20 0 Q40 20 24 60z" fill="#c98a3a"/><path d="M22 10 q30 -10 30 -40" stroke="#c98a3a" stroke-width="8" fill="none"/></g></g>`;
  if(p.t==="bagfloor")return ST.bagfloor?bagSVG(x,y-74,1):"";
  return"";
}

