import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:broadcaster');
  level.enemies.push({type:'creature-prototype:employee',x:level.enemies[0].x+6,y:19,respawnOnRoomEntry:false});
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const source=g.enemies.find(e=>e.creatureId==='broadcaster'),listener=g.enemies.find(e=>e.creatureId==='employee');
  g.player.x=source.x-350;g.player.y=672-g.player.height/2;g.player.invulnTimer=100;
  const {creatureBodyRects}=await import('/src/creatures/CreatureSeparation.js');
  let maxBodyOverlap=0;const inspectSeparation=()=>{for(const a of creatureBodyRects(source))for(const b of creatureBodyRects(listener)){const vertical=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(vertical>2)maxBodyOverlap=Math.max(maxBodyOverlap,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x));}};
  const start=listener.x,count=g.enemies.length;let heard=null;
  for(let i=0;i<240;i++){g.update(1/60);inspectSeparation();if(!heard&&listener.creatureState.noiseMemory>0)heard={frame:i,sourceX:source.x,position:{...listener.creatureState.noisePosition}};}
  const approached=listener.x,phase=listener.creatureState.phase;
  for(const component of ['speaker-left','speaker-right']){source.contactComponents=source.componentRects().filter(r=>r.component===component);source.damage(100,'chainsaw');}
  let calledAfterFailure=false;for(let i=0;i<300;i++){g.update(1/60);inspectSeparation();if(source.creatureState.attack==='call')calledAfterFailure=true;}
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  g.camera.x=source.x-200;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();
  return {start,approached,phase,heard,count,maxBodyOverlap,finalCount:g.enemies.length,calledAfterFailure,speakers:[source.creatureState.components['speaker-left'].failed,source.creatureState.components['speaker-right'].failed],errors:__creatureErrors};
 });
 const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/broadcaster-alert-game.png',Buffer.from(capture.data,'base64'));
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/broadcaster-alert-game.json',JSON.stringify(result,null,2));
 assert(result.maxBodyOverlap<1,"Investigating bodies must not pass through each other");assert(result.heard);assert.equal(result.heard.position.x,result.heard.sourceX);assert(result.approached<result.start-10);assert.equal(result.finalCount,result.count);assert(result.speakers.every(Boolean));assert(!result.calledAfterFailure);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
