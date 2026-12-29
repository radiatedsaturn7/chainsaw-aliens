import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');
  const area=scope=>{const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:unfinished');return {...level,creatureProgressScope:scope};};
  const load=scope=>{g.applyWorldData(area(scope));g.resetRun({playtest:true,startWithEverything:true});g.transitionTo('playing');g.spawnPauseTimer=0;return g.enemies.find(e=>e.creatureId==='unfinished');};
  const tick=(e,distance,frames)=>{g.player.x=e.x-distance;g.player.y=672-g.player.height/2-1;g.player.vx=g.player.vy=0;for(let i=0;i<frames;i++)g.update(1/60);};
  const first=load('unfinished-history-a');
  for(let i=0;i<3;i++){tick(first,200,2);tick(first,40,2);tick(first,200,190);tick(first,700,2);}
  const firstCount=first.creatureState.encounter.observations;
  const later=load('unfinished-history-b');tick(later,200,2);tick(later,200,420);const longer=later.creatureState.phase;
  tick(later,80,2);const closer=later.creatureState.phase;tick(later,60,2);const departed=later.creatureState.phase;
  const prior=later.priorObservations,snapshot=JSON.parse(JSON.stringify(captureCreatureProgress(g)));restoreCreatureProgress(g,snapshot);
  const restored=load('unfinished-history-b');tick(restored,200,2);
  return {firstCount,prior,longer,closer,departed,restoredPrior:restored.priorObservations,restoredCount:restored.creatureState.encounter.observations,restoredPhase:restored.creatureState.phase,window:restored.window,errors:__creatureErrors};
 });
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/unfinished-history-game.json',JSON.stringify(result,null,2));
 assert.equal(result.firstCount,3);assert.equal(result.prior,3);assert.equal(result.longer,'observe');assert.equal(result.closer,'observe');assert.equal(result.departed,'vanish');assert.equal(result.restoredPrior,3);assert.equal(result.restoredCount,1);assert.notEqual(result.restoredPhase,'observe');assert.equal(result.window,null);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
