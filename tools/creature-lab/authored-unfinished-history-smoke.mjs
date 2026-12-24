import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{captureCreatureProgress,restoreCreatureProgress}=await import('/src/creatures/CreatureProgress.js');
  const area=scope=>{const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:unfinished');level.creatureEncounters=level.creatureLab;delete level.creatureLab;delete level.creatureEncounters.enabled;level.enemies=level.enemies.map(e=>({...e,type:'creature:unfinished'}));return {...level,creatureProgressScope:scope};};
  const load=(scope,startDistance=700)=>{g.applyWorldData(area(scope));g.resetRun({playtest:true,startWithEverything:true});g.transitionTo('playing');g.spawnPauseTimer=0;const e=g.enemies.find(e=>e.creatureId==='unfinished');g.player.x=e.x-startDistance;g.player.y=672-g.player.height/2-1;g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;return e;};
  const original=g.input.isDown,journeys=[];
  const tick=(e,distance,frames)=>{let steps=0;g.input.isDown=action=>{const dx=e.x-distance-g.player.x;return Math.abs(dx)>3&&action===(dx>0?'right':'left');};for(;steps<900&&Math.abs(e.x-distance-g.player.x)>3&&!g.player.dead;steps++)g.update(1/60);if(steps===900)throw Error('Approach blocked at '+g.player.x+' toward '+(e.x-distance));g.input.isDown=()=>false;for(let i=0;i<frames;i++)g.update(1/60);journeys.push({distance,steps,health:g.player.health,phase:e.creatureState.phase,count:e.creatureState.encounter.observations});};
  const first=load('unfinished-history-a');
  for(let i=0;i<3;i++){tick(first,200,2);tick(first,40,2);tick(first,200,190);tick(first,700,2);}
  const firstCount=first.creatureState.encounter.observations;
  const later=load('unfinished-history-b');tick(later,200,2);tick(later,200,330);const longer=later.creatureState.phase,longerTime=later.creatureState.phaseTime;
  tick(later,80,2);const closer=later.creatureState.phase;tick(later,60,2);const departed=later.creatureState.phase;
  const prior=later.priorObservations,snapshot=JSON.parse(JSON.stringify(captureCreatureProgress(g)));restoreCreatureProgress(g,snapshot);
  const restored=load('unfinished-history-b',200);tick(restored,200,2);
  const restoredCount=restored.creatureState.encounter.observations,restoredPhase=restored.creatureState.phase;tick(restored,700,2);tick(restored,200,2);
  for(const n of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))n.style.display='none';g.camera.x=restored.x-500;g.camera.y=280;await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));g.draw();await new Promise(r=>setTimeout(r,500));g.draw();
  g.input.isDown=original;return {frame:g.canvas.toDataURL(),rearmedCount:restored.creatureState.encounter.observations,rearmedPhase:restored.creatureState.phase,noLab:!g.world.data.creatureLab,type:restored.type,journeys,playerAlive:!g.player.dead,firstCount,prior,longer,longerTime,closer,departed,restoredPrior:restored.priorObservations,restoredCount,restoredPhase,window:restored.window,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/authored-unfinished-history.png',Buffer.from(result.frame.split(',')[1],'base64'));delete result.frame;console.log(JSON.stringify(result));fs.writeFileSync(out+'/authored-unfinished-history.json',JSON.stringify(result,null,2));
 assert(result.noLab);assert.equal(result.type,'creature:unfinished');assert(result.playerAlive);assert.equal(result.firstCount,3);assert.equal(result.prior,3);assert.equal(result.longer,'observe');assert(result.longerTime>6);assert.equal(result.closer,'observe');assert.equal(result.departed,'vanish');assert.equal(result.restoredPrior,3);assert.equal(result.restoredCount,1);assert.notEqual(result.restoredPhase,'observe');assert.equal(result.rearmedCount,2);assert.equal(result.rearmedPhase,'observe');assert.equal(result.window,null);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
