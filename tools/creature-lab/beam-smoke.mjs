import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const w=g.enemies.find(e=>e.creatureId==='watcher');g.player.x=w.x+180;g.player.y=w.y;g.player.vx=g.player.vy=0;
  const tx=Math.floor(w.x/32)+2,ty=Math.floor(w.y/32);g.world.setTile(tx,ty,'#',{persist:false});
  w.creatureState.phase='active';w.creatureState.phaseTime=.05;w.creatureState.attack='track-beam';g.update(.001);
  const blocked={...w.watcherMotion.beam},expected=tx*32;
  g.camera.x=w.x-200;g.camera.y=w.y-150;g.draw();
  g.world.setTile(tx,ty,'.',{persist:false});g.update(.001);
  return {blocked,expected,unblocked:w.watcherMotion.beam,playerX:g.player.x,errors:__creatureErrors};
 });
 assert(Math.abs(result.blocked.x-result.expected)<.001);assert(result.unblocked.x>result.expected);assert.equal(result.errors.length,0);
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/beam-smoke.json',JSON.stringify(result,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
