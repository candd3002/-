// node render.js <id> preview|full  — renders frames of build/<id> with video.html
const {chromium}=require('playwright');const fs=require('fs');
const [,,id,mode]=process.argv;const B=`build/${id}`;const tl=JSON.parse(fs.readFileSync(`${B}/timeline.json`));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/video.html');await p.evaluate(t=>window.boot(t),tl);await p.waitForFunction(()=>window.READY);await p.waitForTimeout(300);
const INTRO=2.6,T=tl.T+INTRO,E=tl.events;
if(mode==='preview'){const ts=[1.2,...E.map(e=>e.t+INTRO+Math.min(e.d*.6,1.5)),T-1];
 fs.rmSync(`${B}/prev`,{recursive:true,force:true});fs.mkdirSync(`${B}/prev`,{recursive:true});
 for(const [i,t] of ts.entries()){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:`${B}/prev/p${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:70})}}
else{fs.rmSync(`${B}/frames`,{recursive:true,force:true});fs.mkdirSync(`${B}/frames`,{recursive:true});const fps=25,n=Math.ceil(T*fps);
 for(let i=0;i<n;i++){await p.evaluate(t=>renderAt(t),i/fps);await p.screenshot({path:`${B}/frames/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:95})}}
console.log(id,'errors',JSON.stringify(errs.slice(0,5)));await b.close()})();
