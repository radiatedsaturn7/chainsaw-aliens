import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);


 const results=[];
 for(const [id,attack]of [['broadcaster','sonic-pulse'],['scroller','disorient']]){
  const result=await page.evaluate(async({id,attack})=>{
   const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
   await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
   const cues=[],originalCue=g.audio.creatureCue;g.audio.creatureCue=function(kind,cue,options){cues.push({kind,cue});return originalCue.call(this,kind,cue,options);};
   const e=g.enemies.find(e=>e.creatureId===id);e.y=21*32-e.height/2-.1;e.facing=1;
   g.player.x=e.x+80;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;g.activeWeaponIndex=0;
   e.creatureState.phase='anticipation';e.creatureState.phaseTime=.99;e.creatureState.attack=attack;e.attackClock=.99;
   for(let i=0;i<40;i++){g.player.invulnTimer=1;g.update(1/60);}
   const effect=g.player.creatureSensory?{...g.player.creatureSensory}:null;
   const original=g.input.isDown,startX=g.player.x;g.input.isDown=k=>k==='right';for(let i=0;i<10;i++)g.update(1/60);g.input.isDown=original;
   const moved=g.player.x>startX;g.camera.x=e.x-300;g.camera.y=240;g.draw();g.audio.creatureCue=originalCue;return {id,effect,moved,cues,errors:__creatureErrors};
  },{id,attack});
  if(id==='broadcaster')assert.equal(result.cues.filter(c=>c.kind===id&&c.cue==='sonic-pulse-contact').length,1,'one emission sound, no duplicate on player hit');
  assert(result.effect);assert(result.moved,'Sensory disturbance must leave movement available');assert.equal(result.errors.length,0);
  await new Promise(r=>setTimeout(r,200));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+id+'-sensory.png',Buffer.from(image.data,'base64'));results.push(result);
 }
 console.log(JSON.stringify(results));fs.writeFileSync(out+'/sensory-smoke.json',JSON.stringify(results,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
