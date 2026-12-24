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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:watcher');g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='watcher'),original=g.input.isDown,events=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
  const startHealth=g.player.health,hits=[],takeDamage=g.player.takeDamage;
  g.player.takeDamage=function(...args){const before=this.health,result=takeDamage.apply(this,args);if(this.health<before)hits.push({before,after:this.health,phase:e.creatureState.phase,attack:e.creatureState.attack});return result;};
  const pressed=g.input.wasPressed;const pulse=()=>{g.input.isDown=()=>false;g.input.wasPressed=action=>action==='nextWeapon';g.update(1/60);g.input.wasPressed=()=>false;g.update(1/60);};pulse();if(g.getActiveWeapon()?.id!=='flamethrower')throw Error('Select must equip flamethrower');
  const {getBuiltInActorWeaponMuzzle}=await import('/src/entities/BuiltInActorVisuals.js');
  for(let i=0;i<100&&!getBuiltInActorWeaponMuzzle(g.player,'flamethrower',{x:0,y:-1});i++)await new Promise(r=>setTimeout(r,20));
  const componentContacts=await import('/tools/creature-lab/component-contact-audit.js').then(m=>m.installComponentContactAudit(g,e));
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,low,sustained});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const recorder=record?await import('/tools/creature-lab/frame-recorder.js').then(m=>m.createReviewRecorder(g.canvas)):null;
  const capture=async frame=>{if(recorder&&frame%3===0){g.camera.x=e.x-450;g.camera.y=280;g.draw();await recorder.capture();}};
  let switched=false,positioned=false,frames=0;
  g.input.isDown=action=>{
   const optics=e.creatureState.components.optics.failed,dx=e.x-g.player.x;
   if(!optics)return action==='attack'||action==='up'||(Math.abs(dx)>25&&action===(dx>0?'right':'left'));
   if(!positioned){if(dx<45)return action==='left';positioned=true;}
   if(e.watcherMotion.hang>0)return false;
   return action==='attack'||(Math.abs(dx)>35&&action===(dx>0?'right':'left'));
  };
  const controls=g.input.isDown;
  for(;frames<1800&&!e.dead&&!g.player.dead;frames++){
   if(e.creatureState.components.optics.failed&&!switched){pulse();switched=true;g.input.isDown=controls;}
   g.update(1/60);await capture(frames);
  }
  g.input.isDown=original;g.input.wasPressed=pressed;for(let i=0;i<120;i++){g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();
  let video=null,recording=null;if(recorder){g.draw();await recorder.capture();const {blob,...metadata}=await recorder.finish();recording=metadata;video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});}
  return {componentContacts,recording,finalFrame:g.canvas.toDataURL(),video,startHealth,endHealth:g.player.health,playerAlive:!g.player.dead,hits,frames,switched,events,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');fs.writeFileSync(out+'/watcher-survival-canvas.png',Buffer.from(result.finalFrame.split(',')[1],'base64'));delete result.finalFrame;if(result.video){fs.writeFileSync(out+'/watcher-survival-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/watcher-survival-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const recordedHits=result.playerHits??result.hits;assert(Array.isArray(recordedHits),'Survival route records player damage');assert(recordedHits.every(hit=>hit.after>0),'Survival cannot pass after death and respawn');
 assert(result.componentContacts.length>0,'Encounter has actual component saw damage');assert(result.componentContacts.every(s=>s.confirmed&&s.bladeError<.5&&s.clippedError<.5&&s.renderedComponents.includes(s.component)),'Visible blade reaches every component damaged by chainsaw');
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/watcher-survived-game.png',Buffer.from(shot.data,'base64'));
 assert(result.playerAlive);assert(result.endHealth>0);assert(result.dead);assert(result.components.optics.failed);assert(result.components.legs.failed);assert(result.components.core.failed);
 assert(result.events.some(e=>e.id==='legs'&&e.low>0));assert(result.events.some(e=>e.id==='core'&&e.sustained>0));
 const firstCore=result.events.findIndex(e=>e.id==='core'),lastLeg=result.events.findLastIndex(e=>e.id==='legs');assert(firstCore>lastLeg&&lastLeg>=0);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
