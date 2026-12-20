const {chromium}=require('playwright');const fs=require('fs');
const [,,id,mode]=process.argv;const B=`build/${id}`;const tl=JSON.parse(fs.readFileSync(`${B}/timeline.json`));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/video.html');await p.evaluate(t=>window.boot(t),tl);await p.waitForFunction(()=>window.READY);await p.waitForTimeout(500);
const INTRO=2.6,T=tl.T+INTRO;
if(mode==='preview'){const E=tl.events;const ts=[1.2,INTRO+2,...E.map(e=>e.t+INTRO+Math.min(e.d*.6,1.2)),E[5].t+INTRO+2.2,E[7].t+INTRO-0.2,E[12].t+E[12].d+INTRO+1,E[15].t+E[15].d+INTRO+2,T-1];
 fs.mkdirSync(`${B}/prev`,{recursive:true});for(const [i,t] of ts.entries()){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:`${B}/prev/p${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:80})}}
else{fs.mkdirSync(`${B}/frames`,{recursive:true});const fps=25,n=Math.ceil(T*fps);
 for(let i=0;i<n;i++){await p.evaluate(t=>renderAt(t),i/fps);await p.screenshot({path:`${B}/frames/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:90});if(i%250===0)console.log(i,'/',n)}}
console.log('errors',errs);await b.close()})();
