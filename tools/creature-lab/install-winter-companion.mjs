import fs from 'node:fs';
import assert from 'node:assert/strict';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__companionErrors=[];window.addEventListener("error",e=>__companionErrors.push(e.message));'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const {COMBAT_ARENA_NAME}=await import('/src/combat/CombatTestArena.js');
  const {loadProjectFile,saveProjectFileAndConfirm}=await import('/src/ui/projectFiles.js');
  const level=structuredClone(loadProjectFile('levels',COMBAT_ARENA_NAME).data);
  const before=JSON.stringify({...level,enemies:level.enemies.filter(e=>e.type!=='friendly-companion')});
  let spawn=level.enemies.find(e=>e.type==='friendly-companion');
  if(!spawn){spawn={type:'friendly-companion',x:level.spawn.x-2,y:level.spawn.y};level.enemies.push(spawn);}spawn.modelRef='Cait Winter';
  await saveProjectFileAndConfirm('levels',COMBAT_ARENA_NAME,level,{createVersion:true});
  const after=JSON.stringify({...level,enemies:level.enemies.filter(e=>e.type!=='friendly-companion')});
  const g=__game;g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const {prepareNativeCharacter,NativeGameplayCharacter}=await import('/src/characters/NativeGameplayCharacters.js');
  const asset=await prepareNativeCharacter('Cait Winter');const instance=new NativeGameplayCharacter(asset);
  const {getBuiltInActorModelVisual}=await import('/src/entities/BuiltInActorVisuals.js');
  const visual=getBuiltInActorModelVisual(g.friendlyCompanion,'companion');instance.update({...visual,locomotion:'walk',animationState:'walk',time:.3});
  const rig=instance.rig;
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  for(let i=0;i<30;i++)g.update(1/60);g.camera.x=0;g.camera.y=320;g.draw();await new Promise(r=>setTimeout(r,2000));g.draw();
  return {preserved:before===after,spawn,model:visual.model.ref,clips:asset.gltf.animations.map(c=>c.name),bones:rig.bones.size,errors:__companionErrors,image:g.canvas.toDataURL(),saved:loadProjectFile('levels',COMBAT_ARENA_NAME).data.enemies.find(e=>e.type==='friendly-companion')};
 });
 fs.writeFileSync('artifacts/creature-lab/winter-companion.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;
 fs.writeFileSync('artifacts/creature-lab/winter-companion.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert(result.preserved);assert.equal(result.model,'Cait Winter');assert.equal(result.saved.modelRef,'Cait Winter');assert(result.clips.includes('walk'));assert(result.bones>20);assert.deepEqual(result.errors,[]);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
