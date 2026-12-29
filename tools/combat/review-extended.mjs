import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
import {EXTENDED_FINISHERS} from '../../src/combat/ExtendedFinishers.js';
process.env.CDP_URL||='http://127.0.0.1:9239';const out=process.env.REVIEW_OUT||'artifacts/combat-extended';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.reviewErrors=[];window.addEventListener("error",e=>reviewErrors.push(e.message));'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/animation-feedback/'});
 let ready=false;for(let i=0;i<360;i++){ready=await page.evaluate(()=>!!window.animationReview?.ready);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,await page.evaluate(()=>document.querySelector('#stageLabel').textContent));
 const checks=[];
 for(const f of EXTENDED_FINISHERS.filter(f=>(!process.env.CAIT_ONLY||f.caitStylized)&&(!process.env.REVIEW_IDS||process.env.REVIEW_IDS.split(',').includes(f.id)))){
  for(const t of (process.env.REVIEW_TIMES?process.env.REVIEW_TIMES.split(',').map(Number):[f.impact,Math.min(f.duration,f.impact+.3),f.releaseAt])){
   const result=await page.evaluate(async({id,t})=>{animationReview.select(id);animationReview.render(t);await new Promise(r=>setTimeout(r,100));animationReview.render(t);const entries=[...animationReview.scene.entries.values()];return {image:document.querySelector('#scene').toDataURL(),native:entries.filter(e=>e.native).length,finite:entries.every(e=>e.group.position.toArray().every(Number.isFinite)),errors:reviewErrors};},{id:f.id,t});
   fs.writeFileSync(`${out}/${f.id}-${t.toFixed(2)}.png`,Buffer.from(result.image.split(',')[1],'base64'));delete result.image;checks.push({id:f.id,time:t,...result});assert(result.finite);assert.equal(result.native,f.companion?2:1);assert.deepEqual(result.errors,[]);
  }
 }
 fs.writeFileSync(out+'/review.json',JSON.stringify(checks,null,2));console.log(JSON.stringify(checks));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
