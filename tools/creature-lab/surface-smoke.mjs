import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const results=[];for(const id of ['caretaker','employee','scroller','display']){
  const result=await page.evaluate(async id=>{const select=document.querySelector('#creature');select.value=id;select.dispatchEvent(new Event('change'));const {creatureInspectionModel}=await import('/src/creatures/CreatureModels.js');const m=creatureInspectionModel(id);return {id,materials:m.materials.length,atlas:m.materials.find(m=>m.id==='rubber').texture.width,surfaces:[...new Set(m.faces.map(f=>f.surface))]};},id);
  await new Promise(r=>setTimeout(r,350));await page.evaluate(async()=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);});
  const data=await page.evaluate(()=>document.querySelector('#mesh').toDataURL('image/png'));fs.writeFileSync('artifacts/creature-lab/surface-'+id+'.png',Buffer.from(data.split(',')[1],'base64'));assert.equal(result.atlas,512);assert(result.materials<=4);results.push(result);
 }
 fs.writeFileSync('artifacts/creature-lab/surface-smoke.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
