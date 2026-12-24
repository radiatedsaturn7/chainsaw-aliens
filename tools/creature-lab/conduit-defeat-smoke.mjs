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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:conduit');g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='conduit'),original=g.input.isDown,originalPressed=g.input.wasPressed,events=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=level.creatureLab.ductPaths[0].endX+100;g.player.y=21*32-g.player.height/2-2;g.player.facing=-1;
  for(let i=0;i<600&&e.conduitDuct.phase!=='complete';i++){g.player.invulnTimer=1;g.update(1/60);}
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js'),T=await import('/src/vendorBridge/three.js');const {gameplayLocomotion}=await import('/src/characters/GameplayCharacterCatalog.js');const downwardSamples=[];let downwardFrame=null;
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight,downward=g.player.mechanicalDownwardWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,low,sustained,downward});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const chunks=[],stream=record?g.canvas.captureStream(0):null,recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm'}):null,done=recorder?new Promise(resolve=>recorder.onstop=resolve):null;if(recorder){recorder.ondataavailable=event=>chunks.push(event.data);recorder.start();}
  const capture=async frame=>{if(record&&frame%3===0){g.draw();stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,50));}};
  let move=1,jump=false,jumpCooldown=0;const crossings=[];
  g.input.isDown=action=>action==='attack'||action==='jump'&&jump||action==='right'&&move>0||action==='left'&&move<0;
  g.input.wasPressed=action=>action==='jump'?jump:originalPressed.call(g.input,action);
  for(let frame=0;frame<2400&&!e.dead;frame++){
   jumpCooldown=Math.max(0,jumpCooldown-1/60);jump=false;
   const state=e.creatureState.components,needRear=state['front-link'].failed&&!state['rear-link'].failed,needCore=state['front-link'].failed&&state['rear-link'].failed;
   const target=needRear?e.x-e.facing*(e.width/2+25):needCore?e.x:e.x+e.facing*(e.width/2+25),dx=target-g.player.x;
   move=Math.abs(dx)>12?Math.sign(dx):0;
   if((needRear||needCore)&&Math.abs(dx)>20&&g.player.onGround&&jumpCooldown===0){jump=true;jumpCooldown=.3;crossings.push({frame,target});}
   if(!move&&Math.abs(e.x-g.player.x)>1)move=Math.sign(e.x-g.player.x);
   g.player.invulnTimer=1;g.update(1/60);
   if(g.player.mechanicalDownwardWeight>0){
    g.draw();const segment=getBuiltInActorMechanicalSawSegment(g.player),mesh=g.levelScene3D?.entries.get(g.player)?.native?.attachments.get('flame-saw')?.mesh;
    if(!segment||!mesh)throw Error('Downward blade missing');
    const points=[.25,1.25].map(z=>mesh.localToWorld(new T.Vector3(0,.075,z)));
    downwardSamples.push({frame,state:g.player.state,locomotion:gameplayLocomotion(g.player),onGround:g.player.onGround,vx:g.player.vx,vy:g.player.vy,weight:g.player.mechanicalDownwardWeight,error:Math.max(...points.map((p,i)=>Math.hypot(p.x-segment[i?'end':'start'].x,-p.y-segment[i?'end':'start'].y))),lowestBladeY:Math.max(...points.map(p=>-p.y)),feet:g.player.y+g.player.height/2});
    if(!downwardFrame&&g.player.mechanicalDownwardWeight>=.9){g.camera.x=e.x-450;g.camera.y=280;g.draw();downwardFrame=g.canvas.toDataURL();}
   }
   await capture(frame);
  }
  g.input.wasPressed=originalPressed;
  g.input.isDown=original;for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();
  let video=null;if(recorder){recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
  const wreckSolids=e.getCollisionZoneRects(['solid']),p=g.player.rect;const wreckOverlap=wreckSolids.some(r=>p.x<r.x+r.w&&p.x+p.w>r.x&&p.y<r.y+r.h&&p.y+p.h>r.y);
  return {downwardSamples,downwardFrame,released:g.player.mechanicalDownwardWeight===0&&g.player.mechanicalCutWeight===0,video,wreckOverlap,wreckSolids:wreckSolids.length,onGround:g.player.onGround,events,crossings,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');if(result.downwardFrame){fs.writeFileSync(out+'/conduit-downward-contact.png',Buffer.from(result.downwardFrame.split(',')[1],'base64'));delete result.downwardFrame;}if(result.video){fs.writeFileSync(out+'/conduit-defeat-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/conduit-defeat-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/conduit-defeated-game.png',Buffer.from(shot.data,'base64'));

 assert(result.downwardSamples.length>0);assert(result.downwardSamples.every(s=>s.lowestBladeY<=672),'Downward blade stays above the authored floor');assert(result.downwardSamples.filter(s=>s.onGround).every(s=>!['fall','jump'].includes(s.locomotion)),'Machine support ends the airborne visual pose');assert(result.downwardSamples.every(s=>s.error<.5),'Downward visible blade agrees with damage segment');assert(result.released,'Release clears the downward cutting pose');assert(result.events.some(e=>e.id==='control'&&e.downward>0),'Control assembly reached by downward cutting');
 assert.equal(result.wreckSolids,7);assert.equal(result.wreckOverlap,false,'Rob must not sink into the disabled chassis');assert(result.dead);assert(result.components['front-link'].failed);assert(result.components['rear-link'].failed);assert(result.components.control.failed);const firstCore=result.events.findIndex(e=>e.id==='control'),lastLink=result.events.findLastIndex(e=>e.id.endsWith('-link'));assert(firstCore>lastLink&&lastLink>=0,'Control damage follows link failure');assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
