import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const results=[];
 for(const blocked of [false,true]){
 const result=await page.evaluate(async blocked=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='employee');g.player.x=e.x+100;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;for(let i=0;i<5;i++)g.update(1/60);
  e.facing=1;e.creatureState.phase='active';e.creatureState.phaseTime=.01;e.creatureState.attack='discharge';e.attackClock=1.01;e.window={attack:'discharge',range:90,damage:1,remaining:.3,hit:false};
  const {creatureSocketPoint}=await import('/src/creatures/CreatureContacts.js');const tip=creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.inspectionModel.emissionSockets.electricity),tx=Math.ceil((tip.x+8)/32);
  g.player.x=blocked?(tx+1)*32+12:tip.x+25;g.player.invulnTimer=0;
  if(blocked)for(let y=15;y<=20;y++)g.world.setTile(tx,y,'#',{persist:false});
  for(let i=0;i<6;i++)g.update(1/60);g.camera.x=e.x-180;g.camera.y=300;g.draw();
  return {blocked,hit:e.window?.hit,bolt:e.window?.electricity,wallX:tx*32,reaction:g.player.creatureReaction?.id,errors:__creatureErrors};
 },blocked);
 assert.equal(result.errors.length,0);assert(result.bolt);if(blocked){assert(!result.hit);assert(result.bolt.end.x<=result.wallX+.01);}else{assert(result.hit);assert.equal(result.reaction,'impact');}
 await new Promise(r=>setTimeout(r,250));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/employee-electricity-'+(blocked?'cover':'contact')+'.png',Buffer.from(image.data,'base64'));results.push(result);
 }
 fs.writeFileSync(out+'/electricity-smoke.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
