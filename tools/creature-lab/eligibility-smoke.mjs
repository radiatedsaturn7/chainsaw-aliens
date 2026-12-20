import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await p.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/index.html'});
 let ready=false;for(let i=0;i<120;i++){if(await p.evaluate(()=>document.querySelector('#creature')?.options.length===15&&document.querySelector('#eligibility')?.textContent)){ready=true;break;}await new Promise(r=>setTimeout(r,250));}assert(ready);
 const rows=[];
 for(const [id,component,hits]of [['scroller','screen',5],['display','exterior',4]]){
  rows.push(await p.evaluate(({id,component,hits})=>{const select=document.querySelector('#creature');select.value=id;select.dispatchEvent(new Event('change'));const before=document.querySelector('#eligibility').textContent;document.querySelector('#component').value=component;for(let i=0;i<hits;i++)document.querySelector('#flame').click();return {id,before,after:document.querySelector('#eligibility').textContent,width:document.documentElement.scrollWidth,viewport:innerWidth};},{id,component,hits}));
 }
 await p.evaluate(()=>document.querySelector('#eligibility').scrollIntoView({block:'center'}));await new Promise(r=>setTimeout(r,300));const shot=await p.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('artifacts/creature-lab/lab-eligibility-portrait.png',Buffer.from(shot.data,'base64'));
 fs.writeFileSync('artifacts/creature-lab/lab-eligibility-browser.json',JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
 for(const row of rows){assert.match(row.before,/No rule-eligible/);assert.match(row.after,/Rules eligible:.*boot/i);assert.match(row.after,/Gameplay also checks/);assert(row.width<=row.viewport);}
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
