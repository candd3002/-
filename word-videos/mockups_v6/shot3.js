const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1390,height:932},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/m2.html?v=1');await p.waitForTimeout(700);await p.screenshot({path:__dirname+'/today.png'});await b.close()})();
