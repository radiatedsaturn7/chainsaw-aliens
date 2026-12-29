import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 await page.evaluate(value=>{window.caitOnly=value;},!!process.env.CAIT_ONLY);
 const result=await page.evaluate(async()=>{
 const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js'),{EXTENDED_FINISHERS}=await import('/src/combat/ExtendedFinishers.js'),{tryFinisher}=await import('/src/combat/CombatRuntime.js');
 const definitions=await(await fetch('/src/content/combat-test-actors.json')).json();for(const d of definitions)g.registerRuntimeActorDefinition(d);
 const results=[];
 for(const clip of EXTENDED_FINISHERS.filter(f=>!window.caitOnly||f.caitStylized)){
  const level=createCombatTestLevel();level.enemies=[];level.combatTest.enabled=false;
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const p=g.player;p.x=450;p.y=21*32-p.height/2-1;p.onGround=true;p.invulnTimer=0;
  const e=g.spawnEnemyByType('custom:husk',p.x+60,21*32-33,{preferRuntimeDefinition:true});e.health=1;
  const c=g.spawnFriendlyCompanion(p.x-70,p.y,{modelRef:'Cait Winter'});c.onGround=true;
  if(!tryFinisher(g,e,clip.id))throw Error('Not admitted '+clip.id);const selected=g.combatFinisher.id;
  for(let i=0;i<Math.ceil((clip.duration+.12)*60);i++)g.update(1/60);
  results.push({id:clip.id,selected,dead:e.dead,mode:e.combatDeath?.mode,released:!g.combatFinisher,companionReleased:!c.finisherLocked&&!c.finisherUnarmed,finite:[p.x,p.y,c.x,c.y,e.x,e.y].every(Number.isFinite)});
 }
 return {results,errors:__creatureErrors};
 });fs.writeFileSync(out+'/extended-finisher-runtime.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 for(const r of result.results){assert.equal(r.id,r.selected);assert(r.dead&&r.released&&r.companionReleased&&r.finite,r.id);}assert.deepEqual(result.errors,[]);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
