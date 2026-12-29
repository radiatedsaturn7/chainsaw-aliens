import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);

 const results=[];
 for(const [id,attack,anticipation]of [['assembler','launch-scrap',1],['compactor','eject',.8]]){
  const result=await page.evaluate(async({id,attack,anticipation})=>{
   const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
   await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
   for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
   const e=g.enemies.find(e=>e.creatureId===id);e.y=21*32-e.height/2-.1;e.facing=1;
   g.player.x=e.x+160;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;g.activeWeaponIndex=0;
   e.creatureState.phase='anticipation';e.creatureState.phaseTime=anticipation-.04;e.creatureState.attack=attack;e.attackClock=anticipation-.04;
   const hits=[],original=g.player.takeDamage;let frame=0;g.player.takeDamage=n=>hits.push({frame,damage:n});
   for(;frame<4;frame++)g.update(1/60);
   const released=g.projectiles.filter(p=>p.creatureScrap).map(p=>({x:p.x,y:p.y,vx:p.vx,vy:p.vy})),hitsAtRelease=hits.length;
   for(;frame<12;frame++)g.update(1/60);
   g.camera.x=e.x-300;g.camera.y=240;g.draw();
   window.__scrapProbe={hits,original,advance:()=>{g.update(1/60);frame++;}};return {id,released,hitsAtRelease,errors:__creatureErrors};
  },{id,attack,anticipation});
  assert.equal(result.released.length,1);assert.equal(result.hitsAtRelease,0);
  await new Promise(r=>setTimeout(r,200));await page.evaluate(()=>__game.draw());const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+id+'-scrap.png',Buffer.from(shot.data,'base64'));
  const impact=await page.evaluate(()=>{const g=__game,probe=__scrapProbe;for(let i=0;i<48;i++)probe.advance();g.player.takeDamage=probe.original;return {hits:probe.hits,errors:__creatureErrors};});
  assert(impact.hits.length>0,'Committed shot should eventually contact the stationary target');assert.equal(impact.errors.length,0);results.push({...result,...impact});
 }
 console.log(JSON.stringify(results));fs.writeFileSync(out+'/ranged-smoke.json',JSON.stringify(results,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
