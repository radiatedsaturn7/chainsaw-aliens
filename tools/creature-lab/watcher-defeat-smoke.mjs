// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const report=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const element of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))element.style.display='none';
  const w=g.enemies.find(e=>e.creatureId==='watcher');g.player.x=w.x-145;g.player.y=21*32-g.player.height/2-2;const start=w.x;
  for(let i=0;i<600;i++){g.player.invulnTimer=1;g.update(1/60);}
  const pathMovement={start,end:w.x,path:w.watcherMotion.path,rotation:w.getModelSceneVisual().model.rotation};
  // Place Rob under the mount, hold the same upward aim + B input used in game.
  g.player.x=w.x;g.player.y=21*32-g.player.height/2-2;g.player.aimX=0;g.player.aimY=-1;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='flamethrower');
  const isDown=g.input.isDown;g.input.isDown=action=>action==='attack'||action==='up';
  for(let i=0;i<240&&!w.creatureState.components.optics.failed;i++){g.player.invulnTimer=1;g.update(1/60);g.draw();}
  g.input.isDown=isDown;
  for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);}
  g.camera.x=w.x-450;g.camera.y=280;g.draw();
  return {pathMovement,watcher:{optics:w.creatureState.components.optics,posture:w.creatureState.posture,y:w.y,gravity:w.gravity,hang:w.watcherMotion.hang},gpuActors:[...g.levelScene3D.entries.values()].filter(e=>e.root?.userData.gpuRig).length,watcherGpu:!!g.levelScene3D.entries.get(w)?.root?.userData.gpuRig,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/watcher-interaction.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/watcher-overheated.png',Buffer.from(shot.data,'base64'));
 assert(report.watcher.optics.failed,'Upward flame must overheat actual Watcher optics');assert.equal(report.watcher.posture,'grounded');assert.equal(report.watcher.hang,0);assert(report.watcherGpu);assert.equal(report.errors.length,0);
 const defeat=await page.evaluate(async()=>{
  const g=__game,w=g.enemies.find(e=>e.creatureId==='watcher'),stages=[],contacts=[],original=g.input.isDown;
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=w.x-40;g.player.facing=1;g.player.aimX=1;g.player.aimY=0;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  // Record real contact damage without injecting component damage or defeat.
  const damage=w.damage;w.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),legsFailed=this.creatureState.components.legs.failed;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health<before[id])contacts.push({id,before:before[id],after:c.health,legsFailed,low:g.player.mechanicalCutWeight,sustained:g.player.mechanicalSustainedWeight});return result;};
  // Re-approach after physical recoil; do not teleport Rob back into contact.
  g.input.isDown=action=>action==='attack'||(action==='right'&&w.x-g.player.x>35);
  for(let frame=0;frame<600&&!w.dead;frame++){
   g.player.invulnTimer=1;g.update(1/60);
   const state=w.creatureState.components;
   if(!stages.some(s=>s.stage==='legs-failed')&&state.legs.failed)stages.push({stage:'legs-failed',frame,coreHealth:state.core.health});
  }
  g.input.isDown=original;for(let i=0;i<30;i++)g.update(1/60);g.camera.x=w.x-450;g.camera.y=280;g.draw();
  return {stages,contacts,dead:w.dead,components:w.creatureState.components,neutralized:w.creatureState.neutralized,hatch:w.failurePoseWeights.legs,player:{x:g.player.x,y:g.player.y,animation:g.player.animationState},watcher:{x:w.x,y:w.y},errors:__creatureErrors};
 });fs.writeFileSync(out+'/watcher-defeat-game.json',JSON.stringify(defeat,null,2));console.log(JSON.stringify(defeat));
 const finalShot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/watcher-defeated-game.png',Buffer.from(finalShot.data,'base64'));
 assert(defeat.contacts.some(c=>c.id==='legs'&&c.low>0),'Ordinary held attack reaches legs with a low cut');assert(defeat.contacts.some(c=>c.id==='core'&&c.sustained>0),'Held attack transitions to core-height cut');assert(defeat.contacts.filter(c=>c.id==='core').every(c=>c.legsFailed),'Core stays protected until leg failure');
 assert(defeat.stages.some(s=>s.stage==='legs-failed'&&s.coreHealth>0));assert(defeat.dead);assert(defeat.neutralized);assert.equal(defeat.hatch,1);assert.equal(defeat.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
