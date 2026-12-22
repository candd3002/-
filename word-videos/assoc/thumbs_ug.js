// node thumbs_ug.js id1 id2 ... -> ../app_ug/thumbs/<id>.jpg (800x560 scene at t=3)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:560}});
await p.goto('file://'+__dirname+'/assoc_ug.html');
for(const id of process.argv.slice(2)){
  await p.evaluate(id=>{document.body.innerHTML=`<svg id="th" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560" style="position:fixed;left:0;top:0">${DEFS}${SC[id](3)}</svg>`;document.body.style.margin=0},id);
  await p.waitForTimeout(150);await p.screenshot({path:`../app_ug/thumbs/${id}.jpg`,type:'jpeg',quality:82,clip:{x:0,y:0,width:800,height:560}});}
await b.close()})();
