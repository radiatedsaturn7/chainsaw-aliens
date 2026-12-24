import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const variant=process.env.KEEP_NOZZLE==='1'?'-intact-nozzle':'';
 const result=await page.evaluate(async(keepNozzle)=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{beginCreatureRestraint,releaseCreatureRestraint}=await import('/src/creatures/CreatureRestraint.js'),{gameplayLocomotion}=await import('/src/characters/GameplayCharacterCatalog.js');
 g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const owner=g.enemies.find(e=>e.creatureId==='extinguisher');g.player.x=owner.x+85;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;g.player.invulnTimer=3;
 for(let i=0;i<5;i++)g.update(1/60);owner.facing=1;
 const hits=[];
 for(const part of (keepNozzle?['joints','core']:['nozzle','joints','core'])){
  owner.creatureState.phase='recovery';owner.creatureState.phaseTime=0;
  const box=owner.componentRects().find(r=>r.component===part);owner.lastPlayer=g.player;owner.contactComponents=[box];owner.lastContact=null;owner.damage(100,'chainsaw');
  hits.push({part,failed:owner.creatureState.components[part].failed});
  if(part!=='core')for(let i=0;i<24;i++)g.update(1/60);
 }
 const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
 const restored=new Creature('extinguisher',owner.x,owner.y,{saved:owner.snapshot()});
 window.__shutdownOwner=owner;window.__drawShutdown=seconds=>{for(let i=0;i<Math.round(seconds*60);i++)g.update(1/60);g.camera.x=owner.x-200;g.camera.y=300;g.draw();return {dead:owner.dead,time:owner.getModelSceneVisual().time,clip:owner.getModelSceneVisual().model.clip,window:owner.window};};
 return {hits,dead:owner.dead,restoredDead:restored.dead,restoredClip:restored.getModelSceneVisual().model.clip,nozzleFailed:owner.creatureState.components.nozzle.failed,errors:__creatureErrors};
 },process.env.KEEP_NOZZLE==='1');
 result.frames=[];
 for(const [name,advance]of [['start',0],['slump',.45],['settled',1.4]]){
  result.frames.push(await page.evaluate(t=>__drawShutdown(t),advance));
  const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/extinguisher-shutdown'+variant+'-'+name+'.png',Buffer.from(capture.data,'base64'));
 }
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/extinguisher-shutdown'+variant+'-game.json',JSON.stringify(result,null,2));
 assert(result.hits.every(h=>h.failed));assert(result.dead);assert(result.restoredDead);assert.equal(result.restoredClip,'defeat');assert(result.frames.every(f=>f.dead&&f.clip==='defeat'&&!f.window));assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
