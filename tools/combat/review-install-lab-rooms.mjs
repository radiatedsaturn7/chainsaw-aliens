import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const out='artifacts/lab-environment';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.labErrors=[];window.addEventListener("error",e=>labErrors.push(e.message));'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,await page.evaluate(()=>labErrors));
 const result=await page.evaluate(async()=>{
  const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js');
  const level=createCombatTestLevel();g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const {prepareNativeCharacter}=await import('/src/characters/NativeGameplayCharacters.js');await prepareNativeCharacter('Rob Lab Coat');
  window.roomReviewLevel=level;
  return level.combatTest.rooms.slice(1);
 });
 for(const room of result){
  const shot=await page.evaluate(async room=>{
   const g=__game;g.player.x=room.visitX;g.player.y=655;g.player.vx=g.player.vy=0;g.snapCameraToPlayer();
   for(let i=0;i<3;i++){g.update(1/60);g.draw();await new Promise(r=>setTimeout(r,150));}
   g.draw();return {image:g.canvas.toDataURL(),errors:labErrors};
  },room);
  assert.deepEqual(shot.errors,[]);fs.writeFileSync(out+'/room-'+room.id+'.png',Buffer.from(shot.image.split(',')[1],'base64'));
 }
 const saved=await page.evaluate(async()=>{
  const {saveProjectFileAndConfirm}=await import('/src/ui/projectFiles.js');
  const {COMBAT_ARENA_NAME}=await import('/src/combat/CombatTestArena.js');
  await saveProjectFileAndConfirm('levels',COMBAT_ARENA_NAME,window.roomReviewLevel,{createVersion:true});
  return {name:COMBAT_ARENA_NAME,rooms:window.roomReviewLevel.combatTest.rooms,decals:window.roomReviewLevel.decals.length};
 });fs.writeFileSync(out+'/installed-rooms.json',JSON.stringify(saved,null,2));console.log(JSON.stringify(saved));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
