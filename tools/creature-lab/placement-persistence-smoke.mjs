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
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{applyCreatureHit}=await import('/src/creatures/CreatureCombat.js');
  const area=createCreatureLabLevel();area.creatureProgressScope='persistence-test-a';g.enterEditor();g.applyWorldData(area);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const w=g.enemies.find(e=>e.creatureId==='watcher');applyCreatureHit(w.creatureState,{weapon:'flamethrower',componentId:'optics',power:100});w.persist();
  // Damage state fixture; ordinary game gravity settles the released mount.
  for(let i=0;i<240;i++){g.player.invulnTimer=1;g.update(1/60);}
  w.facing=-1;const before={x:w.x,y:w.y,facing:w.facing},key=w.creatureEncounterKey;
  const other=createCreatureLabLevel();other.creatureProgressScope='persistence-test-b';g.applyWorldData(other);g.resetRun({playtest:true});
  const fresh=g.enemies.find(e=>e.creatureId==='watcher'),otherFailed=fresh.creatureState.components.optics.failed;
  g.applyWorldData(area);g.resetRun({playtest:true});const restored=g.enemies.find(e=>e.creatureEncounterKey===key);
  const after={x:restored.x,y:restored.y,facing:restored.facing},changed=structuredClone(area),tx=Math.floor(after.x/32),ty=Math.floor(after.y/32),row=changed.tiles[ty].split('');row[tx]='#';changed.tiles[ty]=row.join('');
  g.applyWorldData(changed);g.resetRun({playtest:true});const displaced=g.enemies.find(e=>e.creatureEncounterKey===key),spawn=area.enemies.find(e=>e.type==='creature-prototype:watcher');
  return {before,after,failed:restored.creatureState.components.optics.failed,hang:restored.watcherMotion.hang,otherFailed,changedTerrain:{x:displaced.x,y:displaced.y,expectedX:(spawn.x+.5)*32,expectedY:(spawn.y+.5)*32,failed:displaced.creatureState.components.optics.failed,placement:displaced.creatureState.placement||null},errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/creature-placement-persistence.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));assert.deepEqual(report.after,report.before);assert(report.failed);assert.equal(report.hang,0);assert.equal(report.otherFailed,false);assert.equal(report.errors.length,0);assert.equal(report.changedTerrain.x,report.changedTerrain.expectedX);assert.equal(report.changedTerrain.y,report.changedTerrain.expectedY);assert(report.changedTerrain.failed);assert.equal(report.changedTerrain.placement,null);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
