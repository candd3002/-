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
if(typeof module!=="undefined")module.exports={atlas2};
