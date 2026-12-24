import fs from 'node:fs';
import assert from 'node:assert/strict';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const {createCombatTestLevel,COMBAT_ARENA_NAME}=await import('/src/combat/CombatTestArena.js');
  const {saveProjectFileAndConfirm}=await import('/src/ui/projectFiles.js');
  const level=createCombatTestLevel();await saveProjectFileAndConfirm('levels',COMBAT_ARENA_NAME,level,{createVersion:true});
  return {name:COMBAT_ARENA_NAME,width:level.width,creatures:level.enemies.map(e=>e.type),combatTest:level.combatTest,duct:level.creatureLab.ductPaths[0]};
 });assert.equal(result.creatures.filter(type=>type.startsWith('creature-prototype:')).length,15);assert(result.combatTest.enabled);
 fs.writeFileSync('artifacts/creature-lab/installed-animation-level.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
