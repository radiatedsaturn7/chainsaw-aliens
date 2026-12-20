import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const results=[];
 await page.evaluate(()=>{const select=document.querySelector('#creature');select.value='broadcaster';select.dispatchEvent(new Event('change'));});
 for(const phase of ['intact','failed']){
  if(phase==='failed')await page.evaluate(()=>{document.getElementById('component').value='speaker-left';for(let i=0;i<20;i++){document.getElementById('flame').click();if(document.getElementById('result').textContent.includes('"failed":true'))break;}});
  await new Promise(r=>setTimeout(r,250));await page.evaluate(async()=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);});
  const data=await page.evaluate(()=>document.querySelector('#mesh').toDataURL('image/png'));fs.writeFileSync('artifacts/creature-lab/broadcaster-'+phase+'.png',Buffer.from(data.split(',')[1],'base64'));
  results.push(await page.evaluate(()=>({result:document.getElementById('result').textContent,status:document.getElementById('meshStatus').textContent})));
 }
 assert(results[1].result.includes('"failed":true'));

 console.log(JSON.stringify(results));

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
