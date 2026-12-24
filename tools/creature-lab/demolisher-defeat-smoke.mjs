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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='demolisher'),original=g.input.isDown,events=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x-70;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js'),T=await import('/src/vendorBridge/three.js');const groundedSamples=[];let groundedFrame=null;
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,posture=this.creatureState.posture,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,posture,low,sustained});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const chunks=[],stream=record?g.canvas.captureStream(0):null,recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm'}):null,done=recorder?new Promise(resolve=>recorder.onstop=resolve):null;if(recorder){recorder.ondataavailable=event=>chunks.push(event.data);recorder.start();}
  const capture=async frame=>{if(record&&frame%3===0){g.draw();stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,50));}};
  g.input.isDown=action=>action==='attack'||(action==='right'&&e.x-g.player.x>55);
  for(let frame=0;frame<1800&&!e.dead;frame++){g.player.invulnTimer=1;g.update(1/60);
   if(e.creatureState.posture==='grounded'&&!e.dead){
    g.draw();const segment=getBuiltInActorMechanicalSawSegment(g.player),mesh=g.levelScene3D?.entries.get(g.player)?.native?.attachments.get('flame-saw')?.mesh;
    if(!segment||!mesh)throw Error('Grounded-cut blade missing');
    const points=[.25,1.25].map(z=>mesh.localToWorld(new T.Vector3(0,.075,z)));
    groundedSamples.push({frame,low:g.player.mechanicalCutWeight,sustained:g.player.mechanicalSustainedWeight,error:Math.max(...points.map((p,i)=>Math.hypot(p.x-segment[i?'end':'start'].x,-p.y-segment[i?'end':'start'].y)))});
    if(!groundedFrame&&e.demolisherCollapseTime>=.9&&g.player.mechanicalSustainedWeight>=.9){g.camera.x=e.x-450;g.camera.y=280;g.draw();groundedFrame=g.canvas.toDataURL();}
   }
   await capture(frame);}
  g.input.isDown=original;for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();
  let video=null;if(recorder){recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
  return {groundedSamples,groundedFrame,released:g.player.mechanicalSustainedWeight===0&&g.player.mechanicalCutWeight===0,video,events,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,collapseTime:e.demolisherCollapseTime,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');if(result.groundedFrame){fs.writeFileSync(out+'/demolisher-grounded-contact.png',Buffer.from(result.groundedFrame.split(',')[1],'base64'));delete result.groundedFrame;}if(result.video){fs.writeFileSync(out+'/demolisher-defeat-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/demolisher-defeat-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/demolisher-defeated-game.png',Buffer.from(shot.data,'base64'));
 assert(result.groundedSamples.length>0);assert(result.groundedSamples.every(s=>s.error<.5),'Grounded-cut visible blade matches damage segment');assert(result.released);assert(result.events.some(e=>e.id==='core'&&e.posture==='grounded'&&e.sustained>0),'Exposed grounded core takes a sustained cut');assert(result.dead);assert(result.components['left-actuator'].failed&&result.components['right-actuator'].failed);assert(result.events.filter(e=>e.id.includes('actuator')).every(e=>e.phase==='recovery'));assert(result.components.core.failed);const firstCore=result.events.findIndex(e=>e.id==='core'),lastLeg=result.events.findLastIndex(e=>e.id.includes('actuator'));assert(firstCore>lastLeg,'Core damage follows both actuator failures');assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
