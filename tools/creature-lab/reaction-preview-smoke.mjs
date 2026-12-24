import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:900,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.__reactionErrors=[];window.addEventListener("error",e=>__reactionErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/tools/animation-feedback/index.html'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>document.querySelector('#stageLabel')?.textContent==='Heavy sword drag run');if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'animation preview loaded');
 await page.evaluate(()=>document.querySelector('#play').click());
 const report=[];
 for(const id of ['creature-startled','creature-intangible-miss','creature-dragged','creature-restraint-struggle','creature-lifted','creature-impact','creature-saw-recoil','mechanical-low-cut','mechanical-sustained-cut','mechanical-overhead-cut']){
  const result=await page.evaluate(id=>{document.querySelector(`[data-id="${id}"]`).click();const slider=document.querySelector('#time');slider.value=id==='creature-restraint-struggle'?.6:.1;slider.dispatchEvent(new Event('input'));return {id,title:document.querySelector('#stageLabel').textContent,time:document.querySelector('#timeLabel').textContent,errors:__reactionErrors};},id);
  assert.equal(result.errors.length,0);assert(result.time.startsWith(id==='creature-restraint-struggle'?'0.60':'0.10'));await new Promise(r=>setTimeout(r,200));const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+id+'-preview.png',Buffer.from(image.data,'base64'));report.push(result);
 }
 fs.writeFileSync(out+'/reaction-preview-smoke.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
