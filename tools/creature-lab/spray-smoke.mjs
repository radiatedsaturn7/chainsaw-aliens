import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const results=[];
 for(const blocked of [false,true]){
 const result=await page.evaluate(async blocked=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='extinguisher');g.player.x=e.x+100;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;for(let i=0;i<5;i++)g.update(1/60);
  e.facing=1;e.creatureState.phase='active';e.creatureState.phaseTime=.01;e.creatureState.attack='pressure-blast';e.attackClock=1.01;e.window={attack:'pressure-blast',range:120,damage:1,remaining:.3,hit:false};
  const tip=e.componentRects().filter(r=>r.component==='nozzle').sort((a,b)=>(b.x+b.w)-(a.x+a.w))[0],tx=Math.ceil((tip.x+tip.w+8)/32);
  g.player.x=blocked?(tx+1)*32+12:tip.x+tip.w+25;g.player.invulnTimer=0;
  if(blocked)for(let y=17;y<=20;y++)g.world.setTile(tx,y,'#',{persist:false});
  const before=g.player.x;for(let i=0;i<12;i++)g.update(1/60);g.camera.x=e.x-180;g.camera.y=300;g.draw();
  return {blocked,before,after:g.player.x,hit:e.window?.hit,rayEnds:e.window?.spray?.rays.map(p=>p.x),wallX:tx*32,errors:__creatureErrors};
 },blocked);
 assert.equal(result.errors.length,0);if(blocked){assert.equal(result.after,result.before);assert(!result.hit);assert(result.rayEnds.every(x=>x<=result.wallX+.01));}else{assert(result.after>result.before);assert(result.hit);}
 await new Promise(r=>setTimeout(r,250));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/extinguisher-'+(blocked?'cover':'pressure')+'.png',Buffer.from(image.data,'base64'));results.push(result);
 }
 fs.writeFileSync(out+'/spray-smoke.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
