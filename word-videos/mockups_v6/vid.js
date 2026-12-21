const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:478,height:932},deviceScaleFactor:1,recordVideo:{dir:__dirname+'/vid',size:{width:478,height:932}}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/m3.html?m=h');await p.waitForTimeout(1000);await p.screenshot({path:__dirname+'/hadith.png',scale:'device'});
await p.waitForTimeout(3500);
for(let y=0;y<=330;y+=6){await p.evaluate(y=>document.querySelector('.scr').scrollTop=y,y);await p.waitForTimeout(30)}
await p.waitForTimeout(9000);
for(let y=330;y>=0;y-=8){await p.evaluate(y=>document.querySelector('.scr').scrollTop=y,y);await p.waitForTimeout(30)}
await p.waitForTimeout(2500);
await p.evaluate(()=>document.querySelector('.scr').scrollTop=330);await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/hadith2.png'});
await c.close();await b.close()})();
