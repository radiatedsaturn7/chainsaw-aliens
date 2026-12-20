import {dialoguePage} from './dialogue-cdp.mjs';import {writeFile} from 'node:fs/promises';
const existing=await dialoguePage();const {targetId}=await existing.call('Target.createTarget',{url:'about:blank'});existing.close();
const page=await dialoguePage(targetId);await page.call('Page.enable',{});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
await page.call('Network.enable',{});await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Page.navigate',{url:'http://127.0.0.1:8000/src/ui/characterStudio/designer.html?preset=/artifacts/cait-lower-liner-horizontal/candidate.json'});
for(let i=0;i<240;i++){await new Promise(r=>setTimeout(r,1000));const ready=await page.evaluate(()=>window.designer?.ready);if(ready){await page.evaluate(()=>designer.renderer.setAnimationLoop(null));console.log(targetId);await writeFile('artifacts/cait-lower-liner-horizontal/preview-target.txt',targetId);page.close();process.exit(0);}}
page.close();throw Error('Designer failed to become ready');
