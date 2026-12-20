// Recorded ordinary-input Residual encounter; assertions mirror the authored input fixture.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');
  const area=()=>{const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:residual');level.creatureProgressScope='authored-residual-input';level.creatureEncounters=level.creatureLab;delete level.creatureLab;delete level.creatureEncounters.enabled;level.enemies=level.enemies.map(e=>({...e,type:'creature:residual'}));return level;};
  const load=()=>{g.applyWorldData(area());g.resetRun({playtest:true,startWithEverything:true});g.transitionTo('playing');g.spawnPauseTimer=0;};load();
  const e=g.enemies.find(e=>e.creatureId==='residual'),anchor=g.enemies.find(e=>e.type==='creature-prototype-anchor');
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');for(let i=0;i<100&&!getBuiltInActorMechanicalSawSegment(g.player);i++)await new Promise(r=>setTimeout(r,20));
  g.player.x=anchor.x-45;g.player.y=672-g.player.height/2;g.player.facing=1;
  g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;const startHealth=g.player.health;
  const contacts=[],damage=anchor.damage;anchor.damage=function(...args){const before=this.health,result=damage.apply(this,args);if(this.health<before)contacts.push({kind:args[1],low:g.player.mechanicalCutWeight,before,after:this.health});return result;};
  let attack=true,switchWeapon=false,move=false;const original=g.input.isDown,pressed=g.input.wasPressed;
  g.input.isDown=a=>a==='attack'&&attack||a==='right'&&move;g.input.wasPressed=a=>a==='nextWeapon'&&switchWeapon;
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  g.camera.x=anchor.x-300;g.camera.y=280;
  const recorder=await import('/tools/creature-lab/frame-recorder.js').then(m=>m.createReviewRecorder(g.canvas));let frame=0;
  const tick=async n=>{for(let i=0;i<n;i++){g.update(1/60);if(frame++%3===0){g.camera.x=anchor.x-300;g.camera.y=280;g.draw();await recorder.capture();}}};
  await tick(45);const hiddenHealth=e.creatureState.anchor.health;
  switchWeapon=true;await tick(1);switchWeapon=false;const flameWeapon=g.getActiveWeapon().id;await tick(60);
  const revealed=e.creatureState.anchor.revealedFor,flameHealth=e.creatureState.anchor.health;
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';g.camera.x=anchor.x-300;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();const image=g.canvas.toDataURL('image/png');
  switchWeapon=true;await tick(1);switchWeapon=false;const sawWeapon=g.getActiveWeapon().id;
  for(let i=0;i<180&&!anchor.dead;i++){move=anchor.x-g.player.x>30;await tick(1);}attack=false;move=false;await tick(90);
  g.input.isDown=original;g.input.wasPressed=pressed;
  const endHealth=g.player.health,playerAlive=!g.player.dead,neutralized=e.creatureState.neutralized,anchorDead=anchor.dead,health=e.creatureState.anchor.health;
  g.draw();await recorder.capture();const finalFrame=g.canvas.toDataURL(),{blob,...recording}=await recorder.finish();const video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});
  const snapshot=JSON.parse(JSON.stringify(captureCreatureProgress(g)));restoreCreatureProgress(g,snapshot);load();const restored=g.enemies.find(e=>e.creatureId==='residual'),restoredAnchor=g.enemies.find(e=>e.type==='creature-prototype-anchor');
  return {recording,video,finalFrame,noLab:!g.world.data.creatureLab,type:restored.type,startHealth,endHealth,playerAlive,image,contacts,anchorBottom:anchor.y+anchor.height/2,restoredBottom:restoredAnchor.y+restoredAnchor.height/2,hiddenHealth,flameWeapon,revealed,flameHealth,sawWeapon,neutralized,anchorDead,health,restored:restored.creatureState.neutralized,restoredAnchor:restoredAnchor.dead,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/residual-survival-game.webm',Buffer.from(result.video.split(',')[1],'base64'));delete result.video;fs.writeFileSync(out+'/residual-survival-canvas.png',Buffer.from(result.finalFrame.split(',')[1],'base64'));delete result.finalFrame;
 fs.writeFileSync(out+'/residual-review-revealed.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/residual-survival-game.json',JSON.stringify(result,null,2));
 assert(result.noLab);assert.equal(result.type,'creature:residual');assert(result.playerAlive);assert.equal(result.startHealth,result.endHealth);assert.equal(result.anchorBottom,672);assert.equal(result.restoredBottom,672);assert(result.contacts.some(c=>c.low>0));assert.equal(result.hiddenHealth,3);assert.equal(result.flameWeapon,'flamethrower');assert(result.revealed>0);assert.equal(result.flameHealth,3);assert.equal(result.sawWeapon,'chainsaw');assert(result.neutralized&&result.anchorDead&&result.restored&&result.restoredAnchor);assert.equal(result.health,0);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
