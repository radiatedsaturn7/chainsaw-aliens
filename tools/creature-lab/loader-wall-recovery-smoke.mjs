import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:loader');
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const e=g.enemies.find(e=>e.creatureId==='loader');g.player.x=e.x+200;g.player.y=672-g.player.height/2;g.player.invulnTimer=100;
  for(let i=0;i<240&&e.creatureState.phase!=='active';i++)g.update(1/60);
  const before={phase:e.creatureState.phase,attack:e.creatureState.attack,clock:e.attackClock,x:e.x};
  const wallX=Math.ceil((e.x+e.width/2+5)/32);g.world.setTile(wallX,20,'#');
  for(let i=0;i<30&&e.creatureState.phase==='active';i++)g.update(1/60);
  const after={phase:e.creatureState.phase,clock:e.attackClock,x:e.x,window:e.window,phaseTime:e.creatureState.phaseTime};
  const attack=e.creatureDefinition.attacks.find(a=>a.id==='charge');
  return {before,after,wallX,recoveryStart:attack.anticipation+attack.active,errors:__creatureErrors};
 });
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/loader-wall-recovery-game.json',JSON.stringify(result,null,2));
 assert.equal(result.before.attack,'charge');assert.equal(result.before.phase,'active');assert.equal(result.after.phase,'recovery');assert.equal(result.after.clock,result.recoveryStart);assert.equal(result.after.window,null);assert.equal(result.after.phaseTime,0);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
