import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const e of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))e.style.display='none';
  const c=g.enemies.find(e=>e.creatureId==='caretaker');c.y=21*32-c.height/2-.1;c.facing=-1;c.creatureState.phase='active';c.creatureState.attack='restrain';c.creatureState.phaseTime=.15;c.attackClock=.95;c.window={attack:'restrain',damage:1,range:75,remaining:.2,hit:false};
  const r=c.componentRects().filter(r=>r.component==='restraint-arm').sort((a,b)=>(b.y+b.h)-(a.y+a.h))[0];g.player.x=r.x-8;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;g.player.invulnTimer=1;g.player.facing=1;g.activeWeaponIndex=0;
  g.update(.016);for(let i=0;i<10;i++){g.player.invulnTimer=1;g.update(1/60);}const held=!!g.player.creatureRestraint,initial={player:{x:g.player.x,y:g.player.y},component:r};g.camera.x=c.x-500;g.camera.y=240;g.draw();
  window.__restraintSubject=c;return {held,initial,errors:__creatureErrors};
 });console.log(JSON.stringify(result));assert(result.held,'Actual appendage contact should restrain the player');
 await new Promise(r=>setTimeout(r,200));await page.evaluate(()=>__game.draw());const screenshot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/caretaker-restraint.png',Buffer.from(screenshot.data,'base64'));
 const cut=await page.evaluate(()=>{
  const g=__game,c=__restraintSubject,original=g.input.isDown;g.input.isDown=k=>k==='attack';g.player.facing=Math.sign(c.x-g.player.x);g.player.aimX=g.player.facing;g.player.aimY=0;
  let frames=0;while(g.player.creatureRestraint&&frames<130){g.player.invulnTimer=1;g.update(1/60);frames++;}g.input.isDown=original;
  return {state:g.state,holdTimer:g.attackHoldTimer,holdDamage:g.attackHoldDamageTimer,anchor:g.sawAnchor.active,remaining:g.player.creatureRestraint?.remaining,positions:{player:[g.player.x,g.player.y],owner:[c.x,c.y]},parts:c.creatureState.components,frames,released:!g.player.creatureRestraint,reason:g.player.creatureEscapeReason,arm:c.creatureState.components['restraint-arm'],weapons:g.weaponSlots.map(w=>w.id),errors:__creatureErrors};
 });console.log(JSON.stringify(cut));assert(cut.released);assert(cut.arm.failed,'Holding ordinary B with the chainsaw should cut the actual grabbing appendage');assert.equal(cut.reason,'appendage-disabled');
 const demolition=await page.evaluate(()=>{
  const g=__game,d=g.enemies.find(e=>e.creatureId==='demolisher');d.x=23*32-85;d.y=21*32-d.height/2;d.facing=1;d.creatureState.phase='active';d.creatureState.attack='ball-sweep';d.creatureState.phaseTime=.24;d.attackClock=1.34;d.window={attack:'ball-sweep',range:100,damage:2,remaining:.26,hit:false};g.player.x=d.x+300;g.player.y=21*32-g.player.height/2-1;
  for(let i=0;i<12;i++)g.update(1/60);g.camera.x=d.x-350;g.camera.y=240;g.draw();return {destroyed:g.world.data.creatureLab.structures[0].destroyed===true,tiles:[g.world.getTile(23,19),g.world.getTile(23,20)],floor:g.world.getTile(23,21),errors:__creatureErrors};
 });console.log(JSON.stringify(demolition));assert(demolition.destroyed);assert.deepEqual(demolition.tiles,['.','.']);assert.equal(demolition.floor,'#');assert.equal(demolition.errors.length,0);
 await new Promise(r=>setTimeout(r,200));await page.evaluate(()=>__game.draw());const impact=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/demolisher-support.png',Buffer.from(impact.data,'base64'));
 const fabrication=await page.evaluate(async()=>{
  const g=__game,{applyCreatureHit}=await import('/src/creatures/CreatureCombat.js'),a=g.enemies.find(e=>e.creatureId==='assembler'),t=g.enemies.find(e=>e.creatureId==='employee');
  t.x=a.x+80;t.y=21*32-t.height/2-.1;t.vx=t.vy=0;applyCreatureHit(t.creatureState,{weapon:'chainsaw',componentId:'wheels',power:100});
  g.player.x=a.x-140;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;
  a.creatureState.phase='anticipation';a.creatureState.phaseTime=0;a.creatureState.attack='assemble';a.creatureState.repairTargetId=t.id;a.creatureState.repairReady=false;a.attackClock=0;
  for(let i=0;i<180;i++){g.player.invulnTimer=1;g.update(1/60);}const failedBeforeCompletion=t.creatureState.components.wheels.failed;
  for(let i=0;i<18;i++){g.player.invulnTimer=1;g.update(1/60);}const repairedAfterCompletion=!t.creatureState.components.wheels.failed;
  const completedPhase=a.creatureState.phase;
  applyCreatureHit(t.creatureState,{weapon:'chainsaw',componentId:'wheels',power:100});
  a.creatureState.phase='active';a.creatureState.phaseTime=1.8;a.creatureState.attack='assemble';a.creatureState.repairTargetId=t.id;
  applyCreatureHit(a.creatureState,{weapon:'chainsaw',componentId:'arm-left',power:100});
  for(let i=0;i<60;i++){g.player.invulnTimer=1;g.update(1/60);}
  return {failedBeforeCompletion,repairedAfterCompletion,interruptedRepairStayedBroken:t.creatureState.components.wheels.failed,phase:completedPhase,errors:__creatureErrors};
 });console.log(JSON.stringify(fabrication));assert(fabrication.failedBeforeCompletion);assert(fabrication.repairedAfterCompletion);assert(fabrication.interruptedRepairStayedBroken);assert.equal(fabrication.errors.length,0);
 fs.writeFileSync(out+'/behavior-smoke.json',JSON.stringify({restraint:result,cut,demolition,fabrication},null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
