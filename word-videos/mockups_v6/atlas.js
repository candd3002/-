// Uyghur atlas (ikat) pattern as SVG defs. id: pattern id. Returns <defs>…</defs> string.
function atlasDefs(id,pal){
 const P=Object.assign({bg:"#0c1638",a:"#b3123f",b:"#e6b94f",c:"#f6ead0",d:"#16805c",e:"#203a8a"},pal||{});
 // stepped lozenge (ikat "comb" edge)
 const loz=(cx,cy,w,h,steps)=>{let L=[],R=[];for(let i=0;i<=steps;i++){const y=cy-h/2+h*i/steps;const k=1-Math.abs(i-steps/2)/(steps/2);const x=w/2*k;const j=(i%2?3:0);L.push([cx-x-j,y]);R.push([cx+x+j,y])}
  return "M"+L.concat(R.reverse()).map(p=>p.map(v=>v.toFixed(1)).join(" ")).join("L")+"Z"};
 const W=72,H=150;
 const col=(cx,oy,c1,c2,c3)=>`<path d="${loz(cx,oy,52,H*.96,16)}" fill="${c1}"/><path d="${loz(cx,oy,34,H*.7,14)}" fill="${c2}"/><path d="${loz(cx,oy,16,H*.42,10)}" fill="${c3}"/><path d="${loz(cx,oy,5,H*.16,4)}" fill="${c1}"/>`;
 return `<defs>
<filter id="${id}F" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.012" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
<pattern id="${id}" width="${W}" height="${H}" patternUnits="userSpaceOnUse">
<rect width="${W}" height="${H}" fill="${P.bg}"/>
<rect x="${W/2-1}" width="2" height="${H}" fill="${P.e}"/>
${col(W/2,H/2,P.a,P.b,P.c)}
${col(0,0,P.d,P.c,P.a)}${col(W,0,P.d,P.c,P.a)}${col(0,H,P.d,P.c,P.a)}${col(W,H,P.d,P.c,P.a)}
<rect x="${W/2-.6}" y="${H/2-6}" width="1.2" height="12" fill="${P.bg}"/>
</pattern></defs>`}
if(typeof module!=="undefined")module.exports={atlasDefs};
