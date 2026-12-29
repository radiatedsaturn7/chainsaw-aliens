// Real GameCore projectile release/contact, both facings, cover and evasion.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const cdp=process.env.CDP_URL,base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(cdp+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id),rows=[],jumpOnly=process.argv.includes('--jump-only');
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 for(const id of ['assembler','compactor'])for(const facing of [1,-1])for(const mode of jumpOnly?['evade']:['contact','cover','evade','disabled']){
  const result=await page.evaluate(async({id,facing,mode})=>{
   const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
   const e=g.enemies.find(e=>e.creatureId===id),p=g.player;g.enemies=[e];g.projectiles=[];
   e.x=1000;e.y=672-e.height/2-.1;e.facing=facing;p.x=e.x+160*facing;p.y=672-p.height/2-1;p.vx=p.vy=0;p.invulnTimer=0;p.armor=0;p.unlocks['cheat.ignore']=false;
   const attack=e.creatureDefinition.attacks.find(a=>a.id===(id==='assembler'?'launch-scrap':'eject'));
   e.creatureState.phase='anticipation';e.creatureState.phaseTime=attack.anticipation-.04;e.creatureState.attack=attack.id;e.attackClock=attack.anticipation-.04;
   if(mode==='disabled'){const part=id==='assembler'?'arm-right':'chamber';e.creatureState.components[part].failed=true;e.creatureState.components[part].health=0;}
   const hits=[],original=p.takeDamage,inputDown=g.input.isDown,inputPressed=g.input.wasPressed,startY=p.y;let lowestY=p.y;let frame=0;p.takeDamage=function(n,...args){const before=this.health;const value=original.call(this,n,...args);hits.push({frame,damage:n,before,after:this.health});return value;};
   try{
    for(;frame<4;frame++)g.update(1/60);
    const shots=g.projectiles.filter(p=>p.creatureScrap),shot=shots[0],released=shots.map(p=>({x:p.x,y:p.y,vx:p.vx,vy:p.vy})),hitsAtRelease=hits.length;
    let wallX=null;
    if(mode==='cover'&&shot){const tx=Math.floor((shot.x+p.x)/2/32);wallX=tx*32;for(let ty=14;ty<=20;ty++)g.world.setTile(tx,ty,'#',{persist:false});}
    if(mode==='evade'){g.input.wasPressed=a=>a==='jump'&&frame===4;g.input.isDown=a=>a==='jump'&&frame<10;}
    let image=null;const velocities=[];for(;frame<64;frame++){if(shot&&!shot.dead)velocities.push(shot.vx);g.update(1/60);lowestY=Math.min(lowestY,p.y);if(frame===8&&mode==='contact'){g.camera.x=e.x-400;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,150));g.draw();image=g.canvas.toDataURL();}}
    return {id,facing,mode,image,startY,lowestY,released,hitsAtRelease,hits,wallX,dead:shot?.dead,finalX:shot?.x,velocities,errors:__creatureErrors};
   }finally{p.takeDamage=original;g.input.isDown=inputDown;g.input.wasPressed=inputPressed;}
  },{id,facing,mode});if(result.image)fs.writeFileSync(out+'/ranged-'+id+'-'+facing+'.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;rows.push(result);
  fs.writeFileSync(out+(jumpOnly?'/ranged-jump-review.json':'/ranged-contact-review.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(result));
  assert.equal(result.errors.length,0);assert.equal(result.hitsAtRelease,0);
  if(mode==='disabled'){assert.equal(result.released.length,0);assert.equal(result.hits.length,0);continue;}
  assert.equal(result.released.length,1);assert.equal(Math.sign(result.released[0].vx),facing);assert(result.velocities.every(v=>v===result.released[0].vx),'Committed flight does not home');
  if(mode==='contact'){assert.equal(result.hits.length,1);assert(result.hits[0].after<result.hits[0].before,'Actual health damage');}
  else assert.equal(result.hits.length,0,'Cover/evasion avoids damage');
  if(mode==='evade')assert(result.lowestY<result.startY-20,'Ordinary jump moved Rob above the shot');
  if(mode==='cover')assert(result.dead,'Cover consumes the projectile');
 }
}finally{page.close();await fetch(cdp+'/json/close/'+target.id);}
