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
  const watcher=g.enemies.find(e=>e.creatureId==='watcher'),loader=g.enemies.find(e=>e.creatureId==='loader'),p=g.player;
  // Static mixed-encounter fixture isolates actual GameCore input/stance routing.
  // It deliberately does not claim AI or full synchronized contact validation.
  for(const e of [watcher,loader]){e.update=()=>{};e.solid=false;}
  watcher.creatureState.components.optics.failed=true;watcher.creatureState.components.optics.health=0;watcher.creatureState.posture='grounded';
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.input.isDown=action=>action==='attack';
  const cases=[];
  for(const order of [[watcher,loader],[loader,watcher]])for(const facing of [1,-1]){
   g.enemies=order;p.x=1200;p.y=21*32-p.height/2-.01;p.vx=0;p.vy=0;p.facing=facing;p.aimX=facing;p.aimY=0;p.onGround=true;p.combatAnimation=null;
   watcher.x=p.x-80;watcher.y=p.y;loader.x=p.x+70;loader.y=p.y;
   g.attackHoldTimer=1;p.mechanicalCutWeight=0;p.mechanicalSustainedWeight=0;p.mechanicalOverheadWeight=0;
   for(let i=0;i<12;i++){p.invulnTimer=1;g.update(1/60);}
   cases.push({order:order.map(e=>e.creatureId),facing:p.facing,low:p.mechanicalCutWeight,sustained:p.mechanicalSustainedWeight,grounded:p.onGround});
  }
  return {cases,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/mixed-stance-game.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 assert.equal(report.errors.length,0);assert.equal(report.cases.length,4);
 for(const c of report.cases){assert(c.grounded);assert.equal(c.low,c.facing===-1?1:0);assert.equal(c.sustained,c.facing===1?1:0);}
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
