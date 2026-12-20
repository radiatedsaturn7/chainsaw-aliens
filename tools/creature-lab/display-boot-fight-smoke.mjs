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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:display');g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='display'),original=g.input.isDown,events=[];
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=e.x-120;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  let weaponReady=false;for(let i=0;i<100;i++){if(getBuiltInActorMechanicalSawSegment(g.player)){weaponReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!weaponReady)throw Error('Chainsaw attachment did not load');
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
  const startHealth=g.player.health,hits=[],takeDamage=g.player.takeDamage;
  g.player.takeDamage=function(...args){const before=this.health,result=takeDamage.apply(this,args);if(this.health<before)hits.push({before,after:this.health,phase:e.creatureState.phase,attack:e.creatureState.attack});return result;};
  const pressed=g.input.wasPressed;const pulse=()=>{g.input.isDown=()=>false;g.input.wasPressed=action=>action==='nextWeapon';g.update(1/60);g.input.wasPressed=()=>false;g.update(1/60);};pulse();if(g.getActiveWeapon()?.id!=='flamethrower')throw Error('Select must equip flamethrower');
  const {getBuiltInActorWeaponMuzzle}=await import('/src/entities/BuiltInActorVisuals.js');
  for(let i=0;i<100&&!getBuiltInActorWeaponMuzzle(g.player,'flamethrower',{x:0,y:-1});i++)await new Promise(r=>setTimeout(r,20));
  const damage=e.damage;e.damage=function(...args){const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health])),phase=this.creatureState.phase,low=g.player.mechanicalCutWeight,sustained=g.player.mechanicalSustainedWeight;const result=damage.apply(this,args);for(const [id,c]of Object.entries(this.creatureState.components))if(c.health!==before[id])events.push({weapon:g.getActiveWeapon()?.id,source:args[1]||'chainsaw',id,before:before[id],after:c.health,phase,low,sustained});return result;};
  g.camera.x=e.x-450;g.camera.y=280;g.draw();const chunks=[],stream=record?g.canvas.captureStream(0):null,recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm'}):null,done=recorder?new Promise(resolve=>recorder.onstop=resolve):null;if(recorder){recorder.ondataavailable=event=>chunks.push(event.data);recorder.start();}
  const capture=async frame=>{if(record&&frame%3===0){g.draw();stream.getVideoTracks()[0].requestFrame();await new Promise(r=>setTimeout(r,50));}};
  let switched=false,frames=0,bootStarted=false,buttons=new Set(),previous=new Set();
  const released=g.input.wasReleased;
  const setButtons=next=>{previous=buttons;buttons=new Set(next);g.input.isDown=a=>buttons.has(a);g.input.wasPressed=a=>buttons.has(a)&&!previous.has(a);g.input.wasReleased=a=>!buttons.has(a)&&previous.has(a);};
  const {planGroundedCreatureBoot}=await import('/src/creatures/CreatureBootRuntime.js');
  let positioned=false;
  const trace=[];let anchorShots=0;const anchorShot=g.handleAnchorShot;g.handleAnchorShot=function(...args){anchorShots++;return anchorShot.apply(this,args);};
  for(;frames<1800&&!e.dead&&!g.player.dead;frames++){
   if(e.creatureState.components.exterior.failed&&!switched){pulse();if(g.getActiveWeapon()?.id!=='chainsaw')throw Error('Select did not switch back to chainsaw: '+g.getActiveWeapon()?.id);switched=true;buttons=new Set();}
   const dx=e.x-g.player.x,dir=dx>0?'right':'left',away=dx>0?'left':'right',gap=Math.abs(dx),weak=switched&&e.creatureState.components.joints.health<=1;
   const next=[];
   if(!weak){next.push('attack');if(gap>(switched?32:95))next.push(dir);}
   else if(!g.combatFinisher){
    if(gap<44)positioned=false;
    if(!positioned){if(gap<62)next.push(away);else{next.push(dir);positioned=true;}}
    else {
     // Brief ordinary B taps: release during a real idle/recovery opportunity.
     if(planGroundedCreatureBoot(g,e)&&!buttons.has('attack'))next.push('attack');
    }
   }
   setButtons(next);g.update(1/60);
   if(g.combatFinisher?.id==='boot')bootStarted=true;
   if(weak&&trace.length<100)trace.push({frame:frames,gap,phase:e.creatureState.phase,attack:e.creatureState.attack,buttons:[...buttons],facing:g.player.facing,health:e.creatureState.components.joints.health});
   await capture(frames);
  }
  g.input.wasReleased=released;
  g.input.isDown=original;g.input.wasPressed=pressed;for(let i=0;i<120;i++){g.update(1/60);await capture(i);}g.camera.x=e.x-450;g.camera.y=280;g.draw();
  let video=null;if(recorder){recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
  return {video,bootStarted,trace,anchorShots,startHealth,endHealth:g.player.health,playerAlive:!g.player.dead,hits,frames,switched,events,dead:e.dead,components:e.creatureState.components,phase:e.creatureState.phase,posture:e.creatureState.posture,player:{x:g.player.x,y:g.player.y},enemy:{x:e.x,y:e.y},errors:__creatureErrors};
 },process.env.RECORD_CREATURE==='1');if(result.video){fs.writeFileSync(out+'/display-boot-fight-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;}fs.writeFileSync(out+'/display-boot-fight-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/display-boot-fight-game.png',Buffer.from(shot.data,'base64'));
 assert(result.bootStarted,'Expected earned grounded boot');assert.equal(result.anchorShots,0,'Finisher input must not fire anchor');assert(result.events.some(e=>e.id==='joints'&&e.source==='chainsaw'));assert.equal(result.events.at(-1).phase,'recovery');assert(result.playerAlive);assert(result.endHealth>0);assert(result.dead);assert(result.components.exterior.failed);assert(result.components.joints.failed);
 const firstJoint=result.events.findIndex(e=>e.id==='joints'),lastExterior=result.events.findLastIndex(e=>e.id==='exterior');assert(firstJoint>lastExterior&&lastExterior>=0);assert(result.switched);assert.equal(result.errors.length,0);


}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
