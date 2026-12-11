const {spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const chrome=process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-first-run','--remote-debugging-port=9237','--user-data-dir='+path.join(process.env.TEMP,'nx-guide-cdp-'+Date.now()),'about:blank'],{stdio:'ignore',windowsHide:true});
let ws;
(async()=>{
 let targets;
 for(let i=0;i<60;i++){try{targets=await(await fetch('http://127.0.0.1:9237/json')).json();break;}catch{await new Promise(r=>setTimeout(r,250));}}
 if(!targets) throw Error('Chrome did not start');
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await send('Page.enable');
 await send('Page.navigate',{url:require('node:url').pathToFileURL(path.resolve('index.html')).href});
 for(let i=0;i<100;i++){if(await evaluate('document.querySelectorAll(".command-options").length===94'))break;await new Promise(r=>setTimeout(r,100));}
 assert.equal(await evaluate('document.querySelectorAll(".cmd-card").length'),94);
 assert.equal(await evaluate('document.querySelectorAll(".command-options").length'),94);
 assert.ok(await evaluate(`document.getElementById('command-58').querySelector('.keychron-badges').textContent.includes('Extrude: F4')`));
 assert.ok(await evaluate(`document.getElementById('command-58').querySelector('.keychron-badges').textContent.includes('Revolve: F4')`));
 assert.equal(await evaluate(`document.getElementById('command-58').querySelectorAll('.keychron-badge').length`),2);
 await evaluate(`document.getElementById('searchInput').value='F4 X';renderCards()`);
 assert.ok(await evaluate(`document.getElementById('command-58') !== null`));
 await evaluate(`document.getElementById('searchInput').value='Alt + Shift + R';renderCards()`);
 assert.ok(await evaluate(`document.getElementById('command-58') !== null`));
 await evaluate(`document.getElementById('searchInput').value='';renderCards()`);
 const commandCount=await evaluate('ITEMS.length');
 for(let i=0;i<commandCount;i++) {
  const count=await evaluate(`OPTION_NOTES[ITEMS[${i}][5]].length`);
  for(let j=0;j<count;j++) assert.ok(await evaluate(`showMethod(${i},${j});document.getElementById('method-body-${i}').textContent.trim().length>10`));
 }
 await evaluate(`document.getElementById('searchInput').value='Spiral';renderCards()`);
 assert.ok(await evaluate('document.querySelectorAll(".cmd-card").length>0'));
 await evaluate(`document.getElementById('searchInput').value='no-such-command-xyz';renderCards()`);
 assert.equal(await evaluate('document.querySelectorAll(".cmd-card").length'),0);
 await evaluate(`document.getElementById('searchInput').value='';setGroup('Surfaces')`);
 assert.equal(await evaluate('document.querySelectorAll(".cmd-card").length'),27);
 await evaluate(`setGemFilter('GEM')`);
 assert.ok(await evaluate('document.querySelectorAll(".cmd-card").length>0'));
 await evaluate(`setGemFilter('ALL');setGroup('ALL');toggleTheme()`);
 const theme=await evaluate('document.documentElement.dataset.theme');
 await send('Page.reload');
 for(let i=0;i<100;i++){if(await evaluate('document.querySelectorAll(".command-options").length===94'))break;await new Promise(r=>setTimeout(r,100));}
 assert.equal(await evaluate('document.documentElement.dataset.theme'),theme);
 await evaluate(`applyTheme('light');location.hash='command-'+ITEMS.findIndex(x=>x[5]==='pattern_mirror');openCommandHash()`);
 assert.ok(await evaluate(`document.querySelector('#options-'+ITEMS.findIndex(x=>x[5]==='pattern_mirror')).open`));
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await evaluate(`document.getElementById('command-'+ITEMS.findIndex(x=>x[5]==='pattern_mirror')).scrollIntoView();new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
 fs.mkdirSync('review',{recursive:true});
 fs.writeFileSync('review/desktop.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await evaluate(`document.getElementById('command-'+ITEMS.findIndex(x=>x[5]==='pattern_mirror')).scrollIntoView();new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
 assert.ok(await evaluate('document.documentElement.scrollWidth<=390'),'Mobile horizontal overflow');
 fs.writeFileSync('review/mobile.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
 await evaluate(`dispatchEvent(new Event('beforeprint'))`);
 assert.equal(await evaluate('document.querySelectorAll(".print-methods").length'),94);
 await evaluate(`dispatchEvent(new Event('afterprint'))`);
 assert.equal(await evaluate('document.querySelectorAll(".print-methods").length'),0);
 console.log('PASS: real Chrome rendering; all 94 method panels and every method selection; search; empty state; category and gem filters; persisted theme; deep links; print expansion/restoration; desktop and mobile screenshots; mobile overflow.');
 await send('Browser.close');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{ws?.close();proc.kill();});
