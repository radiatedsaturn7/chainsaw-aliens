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
  for(let i=0;i<600&&e.conduitDuct.phase!=='complete';i++){g.update(1/60);}
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;const startHealth=g.player.health,playerHits=[],takeDamage=g.player.takeDamage;g.player.takeDamage=function(...args){const before=this.health,result=takeDamage.apply(this,args);if(this.health<before)playerHits.push({before,after:this.health,phase:e.creatureState.phase,attack:e.creatureState.attack});return result;};
  const componentContacts=await import('/tools/creature-lab/component-contact-audit.js').then(m=>m.installComponentContactAudit(g,e));
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight,downward=g.player.mechanicalDownwardWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({id,before:before[id],after:c.health,phase,low,sustained,downward});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const recorder=record?await import('/tools/creature-lab/frame-recorder.js').then(m=>m.createReviewRecorder(g.canvas)):null;
  const capture=async frame=>{if(recorder&&frame%3===0){g.camera.x=e.x-450;g.camera.y=280;g.draw();await recorder.capture();}};
  let move=1,jump=false,jumpCooldown=0;const crossings=[],stanceSamples=[];
  g.input.isDown=action=>action==='attack'||action==='jump'&&jump||action==='right'&&move>0||action==='left'&&move<0;
  g.input.wasPressed=action=>action==='jump'?jump:originalPressed.call(g.input,action);
  for(let frame=0;frame<2400&&!e.dead&&!g.player.dead;frame++){
   jumpCooldown=Math.max(0,jumpCooldown-1/60);jump=false;
   const state=e.creatureState.components,needRear=state['front-link'].failed&&!state['rear-link'].failed,needCore=state['front-link'].failed&&state['rear-link'].failed;
   const targetComponent=needCore?'control':needRear?'rear-link':'front-link';
   const targetRects=e.componentRects().filter(r=>r.component===targetComponent);
   const target=targetRects.length?(Math.min(...targetRects.map(r=>r.x))+Math.max(...targetRects.map(r=>r.x+r.w)))/2:e.x,dx=target-g.player.x;
   move=Math.abs(dx)>12?Math.sign(dx):0;
   if((needRear||needCore)&&Math.abs(dx)>20&&g.player.onGround&&jumpCooldown===0){jump=true;jumpCooldown=.3;crossings.push({frame,target});}
   if(!move&&Math.abs(e.x-g.player.x)>1)move=Math.sign(e.x-g.player.x);
   g.update(1/60);if(frame%60===0&&stanceSamples.length<8){stanceSamples.push({frame,player:{x:g.player.x,y:g.player.y,onGround:g.player.onGround,state:g.player.state,low:g.player.mechanicalCutWeight,down:g.player.mechanicalDownwardWeight,sustained:g.player.mechanicalSustainedWeight,health:g.player.health},enemy:{x:e.x,y:e.y},segment:getBuiltInActorMechanicalSawSegment(g.player),front:e.componentRects().filter(r=>r.component==='front-link')});}await capture(frame);if(playerHits.some(h=>h.after<=0))break;
  }
  g.input.wasPressed=originalPressed;
  g.input.isDown=original;for(let i=0;i<120;i++){g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();
  let video=null,recording=null;if(recorder){g.draw();await recorder.capture();const {blob,...metadata}=await recorder.finish();recording=metadata;video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});}
  const wreckSolids=e.getCollisionZoneRects(['solid']),p=g.player.rect;const wreckOverlap=wreckSolids.some(r=>p.x<r.x+r.w&&p.x+p.w>r.x&&p.y<r.y+r.h&&p.y+p.h>r.y);
  return {stanceSamples,componentContacts,recording,finalFrame:g.canvas.toDataURL(),video,wreckOverlap,wreckSolids:wreckSolids.length,onGround:g.player.onGround,startHealth,playerHits,playerAlive:!g.player.dead,endHealth:g.player.health,events,crossings,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');fs.writeFileSync(out+'/conduit-survival-canvas.png',Buffer.from(result.finalFrame.split(',')[1],'base64'));delete result.finalFrame;if(result.video){fs.writeFileSync(out+'/conduit-survival-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/conduit-survival-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const recordedHits=result.playerHits??result.hits;assert(Array.isArray(recordedHits),'Survival route records player damage');assert(recordedHits.every(hit=>hit.after>0),'Survival cannot pass after death and respawn');
 assert(!result.playerHits.some(h=>h.after<=0),'Encounter must not hide death behind respawn');assert(result.componentContacts.length>0,'Encounter has actual component saw damage');assert(result.componentContacts.every(s=>s.confirmed&&s.bladeError<.5&&s.clippedError<.5&&s.renderedComponents.includes(s.component)),'Visible blade reaches every component damaged by chainsaw');
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/conduit-survival-game.png',Buffer.from(shot.data,'base64'));

 assert(result.events.some(e=>e.id==='control'&&e.downward>0),'Control assembly reached by downward cutting');
 assert(result.playerAlive);assert.equal(result.wreckSolids,7);assert.equal(result.wreckOverlap,false);assert(result.dead);assert(result.components['front-link'].failed);assert(result.components['rear-link'].failed);assert(result.components.control.failed);const firstCore=result.events.findIndex(e=>e.id==='control'),lastLink=result.events.findLastIndex(e=>e.id.endsWith('-link'));assert(firstCore>lastLink&&lastLink>=0,'Control damage follows link failure');assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
