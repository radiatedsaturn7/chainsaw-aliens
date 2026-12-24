// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async record=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:excavator');g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='excavator'),original=g.input.isDown,originalPressed=g.input.wasPressed,events=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x-e.width/2-g.player.width/2-8;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
  const startHealth=g.player.health,hits=[],takeDamage=g.player.takeDamage;g.player.takeDamage=function(...args){const before=this.health,result=takeDamage.apply(this,args);if(this.health<before)hits.push({before,after:this.health,attack:e.creatureState.attack,phase:e.creatureState.phase});return result;};
  const componentContacts=await import('/tools/creature-lab/component-contact-audit.js').then(m=>m.installComponentContactAudit(g,e));
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,posture=this.creatureState.posture;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,posture});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const recorder=record?await import('/tools/creature-lab/frame-recorder.js').then(m=>m.createReviewRecorder(g.canvas)):null;
  const capture=async frame=>{if(recorder&&frame%3===0){g.camera.x=e.x-450;g.camera.y=280;g.draw();await recorder.capture();}};
  let jump=false,jumpCooldown=0;
  const exposed=()=>e.creatureState.components.drive.failed&&e.creatureState.components['digging-arm'].failed;
  g.input.isDown=action=>action==='attack'||(action==='right'&&e.x-g.player.x>(exposed()?8:55))||(action==='jump'&&jump);
  g.input.wasPressed=action=>action==='jump'?jump:originalPressed.call(g.input,action);
  for(let frame=0;frame<1800&&!e.dead&&!g.player.dead;frame++){jumpCooldown=Math.max(0,jumpCooldown-1/60);jump=exposed()&&e.x-g.player.x>12&&g.player.onGround&&jumpCooldown===0;if(jump)jumpCooldown=.4;g.update(1/60);await capture(frame);}
  g.input.wasPressed=originalPressed;g.input.isDown=original;for(let i=0;i<120;i++){g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();
  let video=null,recording=null;if(recorder){g.draw();await recorder.capture();const {blob,...metadata}=await recorder.finish();recording=metadata;video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});}
  const wreckZones=e.getCollisionZoneRects(['solid']),playerRect=g.player.rect;
  const overlapsWreck=wreckZones.some(r=>playerRect.x<r.x+r.w&&playerRect.x+playerRect.w>r.x&&playerRect.y<r.y+r.h&&playerRect.y+playerRect.h>r.y);
  return {componentContacts,recording,finalFrame:g.canvas.toDataURL(),startHealth,endHealth:g.player.health,playerAlive:!g.player.dead,hits,video,events,wreckZones,overlapsWreck,playerFeet:g.player.y+g.player.height/2,onGround:g.player.onGround,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');fs.writeFileSync(out+'/excavator-survival-canvas.png',Buffer.from(result.finalFrame.split(',')[1],'base64'));delete result.finalFrame;if(result.video){fs.writeFileSync(out+'/excavator-survival-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/excavator-survival-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const recordedHits=result.playerHits??result.hits;assert(Array.isArray(recordedHits),'Survival route records player damage');assert(recordedHits.every(hit=>hit.after>0),'Survival cannot pass after death and respawn');
 assert(result.componentContacts.length>0,'Encounter has actual component saw damage');assert(result.componentContacts.every(s=>s.confirmed&&s.bladeError<.5&&s.clippedError<.5&&s.renderedComponents.includes(s.component)),'Visible blade reaches every component damaged by chainsaw');
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/excavator-survivaled-game.png',Buffer.from(shot.data,'base64'));
 assert(result.events.filter(e=>e.id!=='core').every(e=>e.phase==='recovery'||e.posture==='grounded'),'Hydraulics only take damage in recovery or after collapse');assert(result.hits.length>0,'Real attack connects');assert(result.playerAlive);assert(result.endHealth>0);assert(result.dead);assert(result.wreckZones.length>0);assert(!result.overlapsWreck,'Rob must not overlap the settled chassis');assert(result.onGround);assert(result.wreckZones.some(r=>Math.abs(result.playerFeet-r.y)<2),'Rob remains supported by the wreck');assert(result.components['digging-arm'].failed&&result.components.drive.failed);assert(result.components.core.failed);const firstCore=result.events.findIndex(e=>e.id==='core'),lastPart=result.events.findLastIndex(e=>e.id==='digging-arm'||e.id==='drive');assert(firstCore>lastPart,'Core follows arm and drive failures');assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
