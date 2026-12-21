// node render.js <name> preview|full   (frames of build/<name> drawn by assoc.html)
const {chromium}=require('playwright');const fs=require('fs');
const [,,name,mode]=process.argv;const B=`build/${name}`;const tl=JSON.parse(fs.readFileSync(`${B}/timeline.json`));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:mode==='full'?1.5:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/'+(name.startsWith('ug_')?'assoc_ug.html':'assoc.html'));await p.evaluate(t=>window.boot(t),tl);await p.waitForFunction(()=>window.READY);await p.waitForTimeout(300);
if(mode==='preview'){const ts=tl.type==='word'?[...tl.steps.map(s=>s.t+1.2),tl.steps.find(s=>s.k==='scene').t+3.5,tl.T-1.5]:tl.type==='test'?[1,...tl.qs.slice(0,2).flatMap(q=>[q.tc+1,q.tr+.5])]:[3.5];
 fs.rmSync(`${B}/prev`,{recursive:true,force:true});fs.mkdirSync(`${B}/prev`,{recursive:true});
 for(const [i,t] of ts.entries()){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:`${B}/prev/p${i}.jpg`,type:'jpeg',quality:70})}}
else{fs.rmSync(`${B}/frames`,{recursive:true,force:true});fs.mkdirSync(`${B}/frames`,{recursive:true});const n=Math.ceil(tl.T*25);
 for(let i=0;i<n;i++){await p.evaluate(t=>renderAt(t),i/25);await p.screenshot({path:`${B}/frames/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})}}
console.log(name,'errors',JSON.stringify(errs.slice(0,3)));await b.close()})();
