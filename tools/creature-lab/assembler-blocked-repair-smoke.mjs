import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabEncounter,prepareCreatureLabEncounter}=await import('/src/creatures/CreatureLabEncounters.js');
 const {creatureBodyRects}=await import('/src/creatures/CreatureSeparation.js');
 g.enterEditor();g.applyWorldData(createCreatureLabEncounter('repair'));g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;prepareCreatureLabEncounter(g,'repair');
 const source=g.enemies.find(e=>e.creatureId==='assembler'),target=g.enemies.find(e=>e.creatureId==='loader');target.facing=1;g.player.x=source.x-350;g.player.invulnTimer=100;
 for(let i=0;i<900;i++)g.update(1/60);
 return {source:{x:source.x,phase:source.creatureState.phase,attack:source.creatureState.attack,body:creatureBodyRects(source)},target:{x:target.x,failed:target.creatureState.components.lift.failed,body:creatureBodyRects(target)},contact:source.context.creatureRepairTarget(source)};
 });console.log(JSON.stringify(result));fs.writeFileSync(out+'/assembler-blocked-repair-game.json',JSON.stringify(result,null,2));assert(result.target.failed);assert.equal(result.contact,null);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
