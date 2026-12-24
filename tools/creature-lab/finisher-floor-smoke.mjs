import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.bringToFront');await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js'),{FINISHERS}=await import('/src/combat/CombatChoreography.js'),{tryFinisher,tickFinisher,cancelFinisher}=await import('/src/combat/CombatRuntime.js');
  const actors=(await import('/src/content/combat-test-actors.json',{with:{type:'json'}})).default;
  const level=createCombatTestLevel();level.enemies=[];g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  for(const actor of actors)g.registerRuntimeActorDefinition(actor);
  g.activeWeaponIndex=g.weaponSlots.findIndex(w=>w.id==='chainsaw');const rows=[];
  for(const facing of [-1,1])for(const clip of FINISHERS){
   cancelFinisher(g);g.enemies=[];const p=g.player;p.x=512;p.y=672-p.height/2-2;p.vx=p.vy=0;p.facing=facing;p.onGround=true;p.dead=false;p.flameMode=false;g.sawAnchor.active=false;
   const e=g.spawnEnemyByType('custom:'+actors[0].id,512+facing*60,672-actors[0].size.height/2-2,{preferRuntimeDefinition:true});e.health=1;e.onGround=true;
   if(clip.id==='carry'){const second=g.spawnEnemyByType('custom:'+actors[1].id,512+facing*128,672-actors[1].size.height/2-2,{preferRuntimeDefinition:true});second.health=1;second.onGround=true;}
   const began=tryFinisher(g,e,clip.id),selected=g.combatFinisher?.id;let time=0;
   while(g.combatFinisher&&time<clip.duration+.1){tickFinisher(g,1/60);time+=1/60;}
   rows.push({facing,id:clip.id,began,selected,time,dead:e.dead,locked:e.finisherLocked});
  }
  cancelFinisher(g);g.enemies=[];const p=g.player;p.x=512;p.y=672-p.height/2-2;p.facing=1;p.onGround=true;
  const e=g.spawnEnemyByType('custom:'+actors[0].id,572,672-actors[0].size.height/2-2,{preferRuntimeDefinition:true});e.health=1;e.onGround=true;
  const began=tryFinisher(g,e,'eye-poke');tickFinisher(g,.7);const before=[p.x,p.y,e.x,e.y],old=g.world.getTile(18,20);g.world.setTile(18,20,'#');
  const continued=tickFinisher(g,.3),blocked={began,continued,active:!!g.combatFinisher,dead:e.dead,locked:e.finisherLocked,before,after:[p.x,p.y,e.x,e.y]};g.world.setTile(18,20,old);
  return {rows,blocked};
 });
 fs.writeFileSync('artifacts/creature-lab/finisher-floor-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.rows.length,32);assert(result.blocked.began);assert(!result.blocked.continued);assert(!result.blocked.active);assert(!result.blocked.dead);assert(!result.blocked.locked);assert.deepEqual(result.blocked.before,result.blocked.after);
 for(const row of result.rows){assert(row.began,row.id);assert.equal(row.selected,row.id);assert(row.dead,row.id+' must reach impact on a clear level floor');assert(!row.locked);}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
