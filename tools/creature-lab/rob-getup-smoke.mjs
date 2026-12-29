import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id),out='artifacts/creature-lab';
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),level=createCreatureLabLevel();level.enemies=[];g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  g.player.x=500;g.player.y=21*32-g.player.height/2-2;g.input.isDown=()=>false;
  for(let i=0;i<20;i++)g.update(1/60);
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');let loaded=false;
  for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){loaded=true;break;}await new Promise(r=>setTimeout(r,20));}if(!loaded)throw Error('Native attachment missing');
  const {modelSprites}=await import('/src/model3d/ModelSprites.js');
  const shots=[];g.camera.x=g.player.x-450;g.camera.y=280;
  for(const facing of [1,-1]){
  g.player.facing=facing;g.player.creatureReaction=null;
  for(let i=0;i<30;i++){g.worldTime+=1/60;g.draw();}
  let previous=0;
  for(const time of [0,.2,.44,.715,.935,1.1]){
   // Advance the renderer clock: zero-dt draws intentionally retain its prior pose.
   const steps=Math.max(1,Math.ceil((time-previous)*60)),dt=(time-previous)/steps;
   for(let i=1;i<=steps;i++){g.worldTime+=dt;g.player.creatureReaction={id:'ground-recovery',time:previous+dt*i};g.draw();}
   previous=time;
   const blade=getBuiltInActorMechanicalSawSegment(g.player);const native=g.levelScene3D?.entries.get(g.player)?.native||[...modelSprites.nativeSprites.entries.values()][0];
   const hip=native?.rig.bones.get('root').position.y;
   shots.push({facing,time,blade,hip,png:g.canvas.toDataURL()});
  }
  }
  return {shots,errors:__creatureErrors};
 });
 for(const shot of result.shots){fs.writeFileSync(`${out}/rob-getup-${shot.facing}-${shot.time}.png`,Buffer.from(shot.png.split(',')[1],'base64'));delete shot.png;assert(shot.blade);}
 for(const facing of [1,-1]){const samples=result.shots.filter(s=>s.facing===facing),standing=samples[0].hip,low=samples.find(s=>s.time===.44).hip;assert(Number.isFinite(standing)&&standing-low>.3,'Rendered rig must reach a low recovery pose');assert(Math.abs(samples.at(-1).hip-standing)<.15,'Rendered rig must rise again');}
 fs.writeFileSync(out+'/rob-getup-browser.json',JSON.stringify(result,null,2));assert.equal(result.errors.length,0);console.log(JSON.stringify({frames:result.shots.length,errors:result.errors}));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
