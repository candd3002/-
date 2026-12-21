const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1390,height:932},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('ERR',e.message));
for(const t of ['a','b']){await p.goto('file://'+__dirname+'/m.html?t='+t);await p.waitForTimeout(700);await p.screenshot({path:__dirname+'/'+t+'.png'});}
await b.close()})();
