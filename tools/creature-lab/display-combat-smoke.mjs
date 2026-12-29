// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async record=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='display'),original=g.input.isDown,originalPressed=g.input.wasPressed,events=[],eligibility=[],finishers=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x-e.width/2-g.player.width/2-60;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,weapon=g.getActiveWeapon()?.id,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,weapon,low,sustained});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const chunks=[],stream=record?g.canvas.captureStream(0):null,recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm'}):null,done=recorder?new Promise(resolve=>recorder.onstop=resolve):null;if(recorder){recorder.ondataavailable=event=>chunks.push(event.data);recorder.start();}
  const capture=async frame=>{if(record&&frame%3===0){g.draw();stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,50));}};
  const {finisherEligibility}=await import('/src/creatures/FinisherEligibility.js');
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='flamethrower');let switchNow=false,checked=false,switches=0;
  g.input.isDown=action=>action==='attack'||(action==='right'&&e.x-g.player.x>(g.getActiveWeapon()?.id==='flamethrower'?75:40));
  g.input.wasPressed=action=>action==='nextWeapon'?switchNow:originalPressed.call(g.input,action);
  for(let frame=0;frame<1800&&!e.dead;frame++){
   switchNow=e.creatureState.components.exterior.failed&&g.getActiveWeapon()?.id==='flamethrower';
   if(switchNow)switches++;
   if(switchNow&&!checked){checked=true;for(const id of ['carry','ddt','shoulder-throw','lift-split'])eligibility.push({id,...finisherEligibility(e,id)});}
   g.player.invulnTimer=1;g.update(1/60);if(g.player.combatAnimation?.id&&!finishers.includes(g.player.combatAnimation.id))finishers.push(g.player.combatAnimation.id);await capture(frame);
  }
  g.input.wasPressed=originalPressed;
  g.input.isDown=original;for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();
  let video=null;if(recorder){recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
  return {video,events,eligibility,finishers,switches,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');if(result.video){fs.writeFileSync(out+'/display-combat-defeat-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/display-combat-defeat-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/display-combat-defeated-game.png',Buffer.from(shot.data,'base64'));
 assert(result.dead);assert(result.components.exterior.failed);assert(result.components.joints.failed);const firstCore=result.events.findIndex(e=>e.id==='joints'),lastExterior=result.events.findLastIndex(e=>e.id==='exterior');assert(firstCore>lastExterior&&lastExterior>=0,'Frame damage follows exterior failure');assert(result.events.filter(e=>e.id==='exterior').every(e=>e.weapon==='flamethrower'));assert(result.events.filter(e=>e.id==='joints').every(e=>e.weapon==='chainsaw'));assert.equal(result.eligibility.length,4);assert(result.eligibility.every(e=>!e.eligible&&e.reason==='cannot-lift'));assert.equal(result.switches,1);assert(!result.finishers.some(id=>['carry','ddt','shoulder-throw','lift-split'].includes(id)));assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
