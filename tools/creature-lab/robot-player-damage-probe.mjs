import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js');
 const results=[];
 for(const id of ['demolisher','loader','employee','caretaker']){
 const level=createCombatTestLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:'+id);level.combatTest.enabled=false;
 g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 const e=g.enemies.find(e=>e.creatureId===id),p=g.player;
 p.x=e.x-75;p.y=21*32-p.height/2-2;g.snapCameraToPlayer();
 const calls=[],base=p.takeDamage.bind(p);p.takeDamage=n=>{const before={health:p.health,armor:p.armor,invuln:p.invulnTimer,ignore:p.unlocks?.['cheat.ignore']};const hit=base(n);calls.push({n,before,hit,after:p.health});return hit;};
 const phases=new Set();for(let i=0;i<900&&!p.dead;i++){g.update(1/60);phases.add(e.creatureState.phase+':'+e.creatureState.attack);}
 results.push({id,calls,health:p.health,armor:p.armor,phases:[...phases],positions:{p:[p.x,p.y],e:[e.x,e.y]},dead:p.dead});
 }
 return results;
 });fs.writeFileSync(out+'/robot-player-damage-probe.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 for(const id of ['employee','caretaker']){const r=result.find(r=>r.id===id);assert(r.calls.some(c=>c.before.ignore&&c.hit&&c.after<c.before.health),id+' must damage Rob despite the saved ignore cheat');}
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
