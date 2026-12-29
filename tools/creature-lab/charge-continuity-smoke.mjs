import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
 const {sampleAnimation,skinVertices}=await import('/src/model3d/ModelRig.js');
 const {tickRosterMotion}=await import('/src/creatures/RosterMotion.js');
 const results=[];
 for(const [id,name] of [['loader','charge'],['excavator','charge'],['compactor','ram']]){
 const e=new Creature(id,100,100),a=e.creatureDefinition.attacks.find(a=>a.id===name);
 e.creatureState.phase='active';e.creatureState.attack=name;e.attackClock=a.anticipation+.05;
 const vertices=()=>{const v=e.getModelSceneVisual();return skinVertices(e.inspectionModel,v.pose||sampleAnimation(e.inspectionModel,v.model.clip,v.time));};
 const before=vertices();tickRosterMotion(e,1/60,{creaturePositionClear:()=>false});const after=vertices();
 let max=0;for(let i=0;i<before.length;i++)max=Math.max(max,Math.hypot(...before[i].position.map((n,j)=>n-after[i].position[j])));
 e.creatureState.phaseTime=.18;e.attackClock+=.18;const settled=e.getModelSceneVisual();
 results.push({id,maxVertexShiftModelUnits:max,blendReleased:e.chargeRecovery===null,recoveryPhase:e.creatureState.phase,damageWindow:e.window||null});
 }
 return results;
 });console.log(JSON.stringify(result));
 fs.writeFileSync(out+'/charge-continuity-game.json',JSON.stringify(result,null,2));
 for(const row of result){assert(row.maxVertexShiftModelUnits<1e-8);assert(row.blendReleased);assert.equal(row.recoveryPhase,'recovery');assert.equal(row.damageWindow,null);}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
