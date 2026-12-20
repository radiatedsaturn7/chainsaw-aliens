import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Network.enable');await p.call('Network.setCacheDisabled',{cacheDisabled:true});await p.call('Network.setBypassServiceWorker',{bypass:true});await p.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await p.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await p.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await p.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await p.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const enemies=g.enemies.filter(e=>e.creatureDefinition?.physical),rows=[];
  // Isolate calm entity animation, then draw through the actual game renderer.
  // Display is explicitly activated for this fixture; dormant behavior is tested separately.
  for(const e of enemies){
   g.enemies=[e];e.creatureState.phase='idle';e.creatureState.attack=null;e.creatureState.noiseMemory=0;e.idleVariationTime=0;e.animationClock=0;e.moving=false;
   // Inspect Conduit after its authored tunnel traversal; waiting ducts stay dormant.
   if(e.conduitDuct){e.update(1/60,{x:e.x+1000,y:e.y},{canSeePlayer:()=>false});if(e.creatureState.phase!=='dormant')throw Error('Waiting duct must remain dormant');e.conduitDuct.phase='complete';e.creatureState.phase='idle';e.idleVariationTime=0;}
   g.player.x=e.x-180;g.player.y=21*32-g.player.height/2-2;g.player.vx=g.player.vy=0;
   for(let i=0;i<390;i++)e.update(1/60,{x:e.x+1000,y:e.y},{canSeePlayer:()=>false});
   const v=e.getModelSceneVisual();g.camera.x=e.x-450;g.camera.y=280;g.draw();
   rows.push({id:e.creatureId,clip:v?.model.clip,time:v?.time,phase:e.creatureState.phase,png:g.canvas.toDataURL()});
   await new Promise(r=>setTimeout(r,20));
  }
  return {rows,errors:__creatureErrors};
 });
 for(const row of result.rows){fs.writeFileSync('artifacts/creature-lab/idle-variation-'+row.id+'.png',Buffer.from(row.png.split(',')[1],'base64'));delete row.png;assert.equal(row.clip,'alternate-idle',row.id);assert.equal(row.phase,'idle',row.id);assert(Math.abs(row.time-.5)<1e-6,row.id);}
 assert.equal(result.rows.length,13);assert.equal(result.errors.length,0);fs.writeFileSync('artifacts/creature-lab/idle-variation-browser.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
