import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');
  const area=()=>{const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:conduit');return {...level,creatureProgressScope:'conduit-duct-restore'};};
  const load=()=>{g.applyWorldData(area());g.resetRun({playtest:true,startWithEverything:true});g.transitionTo('playing');g.spawnPauseTimer=0;return g.enemies.find(e=>e.creatureId==='conduit');};
  const tick=frames=>{g.player.x=9076;g.player.y=650;g.player.invulnTimer=100;for(let i=0;i<frames;i++)g.update(1/60);};
  let e=load();tick(240);const before={x:e.x,y:e.y,phase:e.conduitDuct.phase};
  const snapshot=JSON.parse(JSON.stringify(captureCreatureProgress(g)));restoreCreatureProgress(g,snapshot);e=load();tick(1);const resumed={x:e.x,y:e.y,phase:e.conduitDuct.phase};
  tick(300);const completed={x:e.x,y:e.y,phase:e.conduitDuct.phase};
  const finalSnapshot=JSON.parse(JSON.stringify(captureCreatureProgress(g)));restoreCreatureProgress(g,finalSnapshot);e=load();tick(1);const finalRestore={x:e.x,y:e.y,phase:e.conduitDuct.phase};
  return {before,resumed,completed,finalRestore,errors:__creatureErrors};
 });
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/conduit-duct-restore-game.json',JSON.stringify(result,null,2));
 assert.equal(result.before.phase,'travelling');assert.equal(result.resumed.phase,'travelling');assert.ok(Math.abs(result.before.x-result.resumed.x)<1);
 assert.equal(result.completed.phase,'complete');assert.equal(result.finalRestore.phase,'complete');assert.ok(Math.abs(result.finalRestore.x-8976)<1);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
