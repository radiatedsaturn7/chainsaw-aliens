import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{applyCreatureHit}=await import('/src/creatures/CreatureCombat.js'),{strikeCreatureStructures}=await import('/src/creatures/CreatureEnvironment.js'),{captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');
  const area=scope=>({...createCreatureLabLevel(),creatureProgressScope:scope});
  const load=scope=>{g.applyWorldData(area(scope));g.resetRun({playtest:true,startWithEverything:true});g.transitionTo('playing');g.spawnPauseTimer=0;};
  load('persistence-test-a');const employee=g.enemies.find(e=>e.creatureId==='employee');applyCreatureHit(employee.creatureState,{weapon:'chainsaw',componentId:'wheels',power:100});employee.persist();
  strikeCreatureStructures(g.world,{creatureId:'demolisher'},[{x:23*32,y:19*32,w:32,h:64}],{attack:'ball-sweep'});
  load('persistence-test-b');const isolated=!g.enemies.find(e=>e.creatureId==='employee').creatureState.components.wheels.failed&&g.world.getTile(23,19)==='#';
  const snapshot=JSON.parse(JSON.stringify(captureCreatureProgress(g)));restoreCreatureProgress(g,snapshot);load('persistence-test-a');
  const restored=g.enemies.find(e=>e.creatureId==='employee').creatureState.components.wheels.failed,barrier=g.world.getTile(23,19)==='.'&&g.world.getTile(23,20)==='.';
  return {isolated,restored,barrier,scope:g.world.data.creatureProgressScope,keys:[...g.creatureEncounterStates.keys()],saved:snapshot.scopes.map(([scope,entries])=>({scope,entries:entries.map(([key,s])=>({key,wheels:s.components.wheels}))})),scopes:snapshot.scopes.length,errors:__creatureErrors};
 });assert(result.isolated);assert(result.restored);assert(result.barrier);assert.equal(result.scopes,2);assert.equal(result.errors.length,0);console.log(JSON.stringify(result));fs.writeFileSync(out+'/persistence-smoke.json',JSON.stringify(result,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
