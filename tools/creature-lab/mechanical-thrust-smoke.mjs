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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:caretaker');g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='caretaker'),original=g.input.isDown,events=[],contacts=[];
  const clunks=[],markers=[],cue=g.audio.creatureCue,effect=g.spawnEffect;
  g.audio.creatureCue=function(kind,id,...args){if(id==='saw-recoil-impact')clunks.push(id);return cue?.call(this,kind,id,...args);};
  g.spawnEffect=function(type,...args){if(type==='hit'||type==='oil')markers.push(type);return effect.call(this,type,...args);};
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x-50;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js'),T=await import('/src/vendorBridge/three.js');const bladeErrors=[];
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
  const startHealth=g.player.health,hits=[],takeDamage=g.player.takeDamage;
  g.player.takeDamage=function(...args){const before=this.health,result=takeDamage.apply(this,args);if(this.health<before)hits.push({before,after:this.health,attack:e.creatureState.attack,phase:e.creatureState.phase});return result;};
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,thrust=g.player.mechanicalThrustWeight,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight;contacts.push({thrust,parts:(this.contactComponents||[]).map(c=>c.component)});const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,thrust,low,sustained});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const recordingCanvas=record?document.createElement('canvas'):null;if(recordingCanvas){recordingCanvas.width=g.canvas.width;recordingCanvas.height=g.canvas.height;}const recordingContext=recordingCanvas?.getContext('2d');const chunks=[],stream=record?recordingCanvas.captureStream(0):null,recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm'}):null,done=recorder?new Promise(resolve=>recorder.onstop=resolve):null;if(recorder){recorder.ondataavailable=event=>chunks.push(event.data);recorder.start();}
  const capture=async frame=>{if(record&&frame%3===0){g.draw();recordingContext.drawImage(g.canvas,0,0);stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,50));}};
  const baitFrames=0;
  const oldPressed=g.input.wasPressed,oldReleased=g.input.wasReleased;let button=false,lastButton=false;
  g.abilities.anchor=true;g.input.isDown=action=>action==='attack'&&button;
  g.input.wasPressed=action=>action==='attack'&&button&&!lastButton;
  g.input.wasReleased=action=>action==='attack'&&!button&&lastButton;
  for(let frame=0;frame<9;frame++){lastButton=button;button=frame<6;g.update(1/60);g.draw();
   if(g.player.mechanicalThrustWeight>0){
    const segment=getBuiltInActorMechanicalSawSegment(g.player),native=g.levelScene3D?.entries.get(g.player)?.native,mesh=native?.attachments.get('flame-saw')?.mesh;
    if(!segment||!mesh)throw Error('Rendered thrust blade missing');
    const points=[.25,1.25].map(z=>mesh.localToWorld(new T.Vector3(0,.075,z)));
    bladeErrors.push({frame,weight:g.player.mechanicalThrustWeight,error:Math.max(...points.map((p,i)=>Math.hypot(p.x-segment[i?'end':'start'].x,-p.y-segment[i?'end':'start'].y)))});
   }
   await capture(frame);
  }
  const anchorActive=g.sawAnchor.active;
  g.input.wasPressed=oldPressed;g.input.wasReleased=oldReleased;
  g.draw();window.__thrustFrame=g.canvas.toDataURL();const startX=g.player.x;g.input.isDown=action=>action==='left';const reactions=[],recoilMotion=[];let recoilFrame=null;
  for(let i=0;i<24;i++){const x=g.player.x;g.update(1/60);g.draw();reactions.push(g.player.creatureReaction?.id||null);recoilMotion.push({frame:i,x:g.player.x,step:g.player.x-x,reaction:g.player.creatureReaction?.id||null,time:g.player.creatureReaction?.time||0});if(g.player.creatureReaction?.id==='saw-recoil'&&g.player.creatureReaction.time>=.08&&!recoilFrame)recoilFrame=g.canvas.toDataURL();}const moved=g.player.x<startX;g.camera.x=e.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();const poseFrame=g.canvas.toDataURL();
  g.input.isDown=original;for(let i=0;i<40;i++)g.update(1/60);const released=!g.player.creatureReaction;
  let video=null;if(recorder){recordingContext.drawImage(g.canvas,0,0);stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,100));recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
  return {clunks,markers,recoilMotion,recoilFrame,bladeErrors,contacts,anchorActive,thrustFrame:window.__thrustFrame,reactions,moved,released,finalFrame:poseFrame,video,baitFrames,startHealth,endHealth:g.player.health,playerAlive:!g.player.dead,hits,events,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');if(result.recoilFrame){fs.writeFileSync(out+'/mechanical-recoil-contact.png',Buffer.from(result.recoilFrame.split(',')[1],'base64'));delete result.recoilFrame;}fs.writeFileSync(out+'/mechanical-thrust-contact.png',Buffer.from(result.thrustFrame.split(',')[1],'base64'));delete result.thrustFrame;fs.writeFileSync(out+'/mechanical-thrust-canvas.png',Buffer.from(result.finalFrame.split(',')[1],'base64'));delete result.finalFrame;if(result.video){fs.writeFileSync(out+'/mechanical-thrust-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/mechanical-thrust-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/mechanical-thrust-pose-game.png',Buffer.from(shot.data,'base64'));
 assert.equal(result.clunks.length,1,'One clunk follows the blocked tap');assert.deepEqual(result.markers,[],'Blocked tap has no damage X or oil');assert.equal(result.recoilMotion.length,24);assert(result.recoilMotion.every(s=>s.step<0&&Math.abs(s.step)<6),'Resistance recoil permits smooth ordinary retreat');assert(result.recoilMotion.some(s=>s.reaction==='saw-recoil'&&s.time>=.08),'Recoil develops after contact');assert(result.recoilMotion.some(s=>s.reaction===null),'Recoil completes during retreat');assert(result.bladeErrors.length>0);assert(result.bladeErrors.every(s=>s.error<.5),'Rendered thrust matches its damage segment');assert(!result.anchorActive,'Nearby machine tap attacks instead of firing anchor');assert(result.contacts.some(c=>c.thrust>0&&c.parts.includes('core')),'Tap thrust physically reaches the protected core');assert.equal(result.components.core.health,4,'Protected core resists the early tap');assert(result.reactions.includes('saw-recoil'));assert(result.moved);assert(result.released);assert(result.playerAlive);assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
