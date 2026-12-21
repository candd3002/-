const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:478,height:932},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('ERR',e.message));
for(const v of [1,2,3]){await p.goto('file://'+__dirname+'/m3.html?p='+v);await p.waitForTimeout(700);await p.evaluate(()=>document.querySelector('.scr').scrollTop=330);await p.waitForTimeout(200);await p.screenshot({path:__dirname+'/pr'+v+'.png'});}
await b.close()})();
