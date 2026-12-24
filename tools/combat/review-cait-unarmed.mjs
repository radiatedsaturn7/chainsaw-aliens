import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const out='artifacts/cait-unarmed';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.reviewErrors=[];window.addEventListener("error",e=>reviewErrors.push(e.message));'});await page.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/animation-feedback/'});
 let ready=false;for(let i=0;i<360;i++){ready=await page.evaluate(()=>!!window.animationReview?.ready);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const checks=[];for(const id of ['cait-idle','cait-walk','cait-run','cait-jump','cait-land'])for(const t of [0,.2,.4]){
  const result=await page.evaluate(async({id,t})=>{animationReview.select(id);animationReview.render(t);await new Promise(r=>setTimeout(r,100));animationReview.render(t);const e=[...animationReview.scene.entries.values()].find(e=>e.native);return {image:document.querySelector('#scene').toDataURL(),weapons:e.native.attachments.size,bones:[...e.native.rig.bones.values()].every(b=>b.matrixWorld.elements.every(Number.isFinite)),errors:reviewErrors};},{id,t});
  fs.writeFileSync(`${out}/${id}-${t}.png`,Buffer.from(result.image.split(',')[1],'base64'));delete result.image;assert.equal(result.weapons,0);assert(result.bones);assert.deepEqual(result.errors,[]);checks.push({id,t,...result});
 }
 const retained=await page.evaluate(async()=>{animationReview.select('idle');animationReview.render(.2);await new Promise(r=>setTimeout(r,100));animationReview.render(.2);return [...animationReview.scene.entries.values()].find(e=>e.native).native.attachments.size;});assert(retained>0,'Rob retains his weapon');
 fs.writeFileSync(out+'/review.json',JSON.stringify(checks,null,2));console.log(JSON.stringify(checks));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
