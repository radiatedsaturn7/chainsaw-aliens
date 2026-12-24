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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:extinguisher').map(e=>({...e,type:'creature:extinguisher'}));level.creatureEncounters=level.creatureLab;delete level.creatureLab;delete level.creatureEncounters.enabled;level.creatureProgressScope='authored-validation';g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='extinguisher'),original=g.input.isDown,events=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x-100;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
  const startHealth=g.player.health,hits=[],takeDamage=g.player.takeDamage;
  g.player.takeDamage=function(...args){const before=this.health,result=takeDamage.apply(this,args);if(this.health<before)hits.push({before,after:this.health,attack:e.creatureState.attack,phase:e.creatureState.phase});return result;};
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,low,sustained});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const recordingCanvas=record?document.createElement('canvas'):null;if(recordingCanvas){recordingCanvas.width=g.canvas.width;recordingCanvas.height=g.canvas.height;}const recordingContext=recordingCanvas?.getContext('2d');const chunks=[],stream=record?recordingCanvas.captureStream(0):null,recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm'}):null,done=recorder?new Promise(resolve=>recorder.onstop=resolve):null;if(recorder){recorder.ondataavailable=event=>chunks.push(event.data);recorder.start();}
  const capture=async frame=>{if(record&&frame%3===0){g.draw();recordingContext.drawImage(g.canvas,0,0);stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,50));}};
  // Allow one real attack to connect, then recover through normal inputs.
  g.input.isDown=()=>false;let baitFrames=0;
  for(;baitFrames<600&&!hits.length&&!g.player.dead;baitFrames++){g.update(1/60);await capture(baitFrames);}
  g.input.isDown=action=>{const dx=e.x-g.player.x,direction=Math.sign(dx)||g.player.facing;return action==='attack'||(action===(direction>0?'right':'left')&&(Math.abs(dx)>40||g.player.facing!==direction));};
  for(let frame=0;frame<1800&&!e.dead&&!g.player.dead;frame++){g.update(1/60);await capture(frame);}
  g.input.isDown=original;for(let i=0;i<120;i++){g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();
  let video=null;if(recorder){recordingContext.drawImage(g.canvas,0,0);stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,100));recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
  const exported=g.buildWorldData();if(exported.creatureLab||!exported.creatureEncounters)throw Error('Authored configuration did not round-trip');
  const {captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');const progress=JSON.parse(JSON.stringify(captureCreatureProgress(g)));
  g.applyWorldData(JSON.parse(JSON.stringify(exported)));restoreCreatureProgress(g,progress);g.enemies=[];const restored=g.spawnEnemyByType('creature:extinguisher',e.x,e.y,{encounterKey:e.creatureEncounterKey});
  const authored={type:e.type,noLab:!g.world.data.creatureLab,restoredDead:restored.dead,restoredJoints:restored.creatureState.components.joints.failed,restoredCore:restored.creatureState.components.core.failed};
  return {authored,finalFrame:g.canvas.toDataURL(),video,baitFrames,startHealth,endHealth:g.player.health,playerAlive:!g.player.dead,hits,events,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');fs.writeFileSync(out+'/authored-extinguisher-survival-canvas.png',Buffer.from(result.finalFrame.split(',')[1],'base64'));delete result.finalFrame;if(result.video){fs.writeFileSync(out+'/authored-extinguisher-survival-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/authored-extinguisher-survival-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/authored-extinguisher-survived-game.png',Buffer.from(shot.data,'base64'));
 assert(result.authored.noLab&&result.authored.restoredDead&&result.authored.restoredJoints&&result.authored.restoredCore);assert.equal(result.authored.type,'creature:extinguisher');
 assert(result.events.some(e=>e.id==='joints'&&e.low===1),'Low cut reaches drive joints');assert(result.events.some(e=>e.id==='core'&&e.sustained===1),'Core uses sustained cutting height');
 assert(result.hits.length>0);assert(result.playerAlive);assert(result.endHealth>0);assert(result.dead);assert(result.components.joints.failed);assert(result.components.core.failed);const firstCore=result.events.findIndex(e=>e.id==='core'),lastWheel=result.events.findLastIndex(e=>e.id==='joints');assert(firstCore>lastWheel&&lastWheel>=0,'Core damage follows drive-joint failure');assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
