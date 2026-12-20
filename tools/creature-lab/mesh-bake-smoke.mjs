import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.__bakeErrors=[];window.addEventListener("error",e=>__bakeErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 await page.evaluate(()=>{const s=document.querySelector('#creature');s.value='loader';s.dispatchEvent(new Event('change'));});
 const report=[];
 const ids=await page.evaluate(()=>[...document.querySelector('#creature').options].map(o=>o.value));
 const cases=[{id:'loader',mode:'ao'},{id:'loader',mode:'curvature'},...ids.map(id=>({id,mode:'painted'}))];
 for(const {id,mode} of cases){
  await page.evaluate(id=>{const s=document.querySelector('#creature');s.value=id;s.dispatchEvent(new Event('change'));},id);
  await page.evaluate(mode=>{const s=document.querySelector('#surface');s.value=mode;s.dispatchEvent(new Event('change'));},mode);
  let status='';for(let i=0;i<100;i++){status=await page.evaluate(()=>document.querySelector('#meshStatus').textContent);if(!status.includes('Loading'))break;await new Promise(r=>setTimeout(r,100));}assert(status.startsWith('WIP:'),status);
  await new Promise(r=>setTimeout(r,350));const result=await page.evaluate(async()=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);return {image:document.querySelector('#mesh').toDataURL('image/png'),disabledLOD:document.querySelector('#lod').disabled,errors:__bakeErrors};});assert(result.disabledLOD);assert.equal(result.errors.length,0);
  fs.writeFileSync('artifacts/creature-lab/'+id+'-baked-'+mode+'.png',Buffer.from(result.image.split(',')[1],'base64'));report.push({id,mode,status,errors:result.errors});
 }
 console.log(JSON.stringify(report));fs.writeFileSync('artifacts/creature-lab/mesh-bake-smoke.json',JSON.stringify(report,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
