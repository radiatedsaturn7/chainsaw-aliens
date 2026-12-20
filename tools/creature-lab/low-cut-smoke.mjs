// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const report=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const element of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))element.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='employee');g.player.x=e.x-70;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');
  for(let i=0;i<5;i++)g.update(1/60);g.draw();await new Promise(r=>setTimeout(r,500));
  const before=structuredClone(e.creatureState.components),isDown=g.input.isDown;g.input.isDown=action=>action==='attack'||action==='down';
  for(let i=0;i<90;i++){g.player.invulnTimer=1;g.update(1/60);g.draw();}
  g.input.isDown=isDown;g.camera.x=e.x-220;g.camera.y=300;g.draw();
  const {getBuiltInActorLowSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  return {before,after:e.creatureState.components,weight:g.player.mechanicalCutWeight,segment:getBuiltInActorLowSawSegment(g.player),rects:e.componentRects(),errors:__creatureErrors};
 });
 console.log(JSON.stringify(report));fs.writeFileSync(out+'/low-cut-smoke.json',JSON.stringify(report,null,2));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/low-cut-contact.png',Buffer.from(shot.data,'base64'));
 assert.equal(report.errors.length,0);assert.equal(report.weight,1);assert(report.segment);assert(report.after.wheels.health<report.before.wheels.health,'low saw reaches wheels');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
