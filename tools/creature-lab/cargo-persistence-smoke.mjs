import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');
  const load=scope=>{g.applyWorldData({...createCreatureLabLevel(),creatureProgressScope:scope});g.resetRun({playtest:true,startWithEverything:true});g.transitionTo('playing');g.spawnPauseTimer=0;};
  const cargo=()=>g.boxes.find(b=>b.creatureCargoId==='loader-cargo');
  load('cargo-test-a');const original=cargo().x;cargo().x+=64;cargo().hp=.4;const moved=cargo().x;
  load('cargo-test-b');const isolated=cargo().x===original;
  load('cargo-test-a');const revisit=cargo()?.x===moved&&cargo()?.hp===.4;
  const alive=JSON.parse(JSON.stringify(captureCreatureProgress(g)));
  g.damageBox(cargo(),1);const dead=JSON.parse(JSON.stringify(captureCreatureProgress(g)));
  load('cargo-test-b');load('cargo-test-a');const destroyed=!cargo();
  restoreCreatureProgress(g,alive);const revived=cargo()?.x===moved&&cargo()?.hp===.4;
  restoreCreatureProgress(g,dead);const deadSlot=!cargo();
  restoreCreatureProgress(g,undefined);const legacy=cargo()?.x===original&&cargo()?.hp===1;
  load('');cargo().x+=64;load('');const labReset=cargo()?.x===original;
  return {isolated,revisit,destroyed,revived,deadSlot,legacy,labReset,original,moved,errors:__creatureErrors};
 });fs.writeFileSync(out+'/cargo-persistence-smoke.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 for(const key of ['isolated','revisit','destroyed','revived','deadSlot','legacy','labReset'])assert.equal(result[key],true,key);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
