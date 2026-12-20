// Geometry survey only. Does not approve or enable any finisher.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9237';const cdp=process.env.CDP_URL,base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(cdp+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>['creature-prototype:scroller','creature-prototype:display'].includes(e.type));g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js'),{streamTouchesRect,creatureSocketPoint}=await import('/src/creatures/CreatureContacts.js'),{clipCreatureBeam}=await import('/src/creatures/CreatureBeam.js'),{FINISHERS}=await import('/src/combat/CombatChoreography.js');
  const {groundedCutReaction}=await import('/tools/creature-lab/grounded-cut-reaction.js');
  const {planGroundedCut}=await import('/tools/creature-lab/grounded-cut-planner.js'),{creatureBootWorldPathClear}=await import('/src/creatures/CreatureBootContact.js');
  const p=g.player,rows=[],enemies=[...g.enemies],clip=FINISHERS.find(c=>c.id==='overhead-slash');p.y=672-p.height/2;p.onGround=true;p.gameplayWeaponMode='chainsaw';p.visualTime=0;
  for(let i=0;i<100&&!getBuiltInActorMechanicalSawSegment(p);i++)await new Promise(r=>setTimeout(r,20));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  for(const e of enemies)for(const facing of [1,-1]){
   g.enemies=[e];p.x=1000;p.facing=facing;e.x=p.x+facing*60;e.y=672-e.height/2;e.facing=-facing;e.creatureState.phase='idle';e.creatureState.attack=null;e.animationClock=0;
   if(!e.unpairedVisual){e.unpairedVisual=e.getModelSceneVisual.bind(e);e.getModelSceneVisual=()=>{const v=e.unpairedVisual();v.pose=groundedCutReaction(e.inspectionModel,v.pose,{creatureId:e.creatureId,time:e.pairTime||0});return v;};}e.pairTime=clip.impact;
   const core=e.creatureDefinition.components.find(c=>c.role==='core').id;
   const times=[...new Set([0,clip.impact,clip.duration,...Array.from({length:Math.ceil(clip.duration*60)},(_,i)=>i/60)])].sort((a,b)=>a-b);
   const samples=times.map(time=>{p.combatAnimation={id:clip.id,time};return {time,segment:getBuiltInActorMechanicalSawSegment(p)};});
   const torsoRects=['abdomen','chest'].map(name=>creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.interactionSockets[name])).filter(Boolean).map(p=>({x:p.x-3,y:p.y-3,w:6,h:6}));
   let blockedWeapon=0,blockedApproach=0;
   const plan=planGroundedCut({samples,torsoRects,impact:clip.impact,facing,approachClear:plan=>{const clear=creatureBootWorldPathClear(plan,g);if(!clear)blockedApproach++;return clear;},bladeClear:s=>{const end=clipCreatureBeam(g.world,g.abilities,s.start,s.end),clear=Math.hypot(end.x-s.end.x,end.y-s.end.y)<.01;if(!clear)blockedWeapon++;return clear;}});
   const poses=[];if(plan){for(const time of [.45,clip.impact,clip.releaseAt]){p.x=1000+plan.advance*Math.min(1,time/clip.impact)**2*(3-2*Math.min(1,time/clip.impact));p.combatAnimation={id:clip.id,time};e.pairTime=time;g.camera.x=700;g.camera.y=280;g.draw();poses.push({time,image:g.canvas.toDataURL()});}}
   rows.push({id:e.creatureId,facing,plan,blockedWeapon,blockedApproach,poses});
  }
  return {scope:'Grounded approach and full native weapon motion clearance; candidate grounded victim brace; not runtime damage or gameplay approval',rows};
 });for(const row of result.rows){for(const pose of row.poses)fs.writeFileSync(`artifacts/creature-lab/grounded-cut-${row.id}-${row.facing}-${pose.time}.png`,Buffer.from(pose.image.split(',')[1],'base64'));delete row.poses;}
 fs.writeFileSync('artifacts/creature-lab/grounded-cut-preview.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));assert.equal(result.rows.length,4);assert(result.rows.every(r=>r.plan),'Both rigs and facings require a clear supported approach');

}finally{page.close();await fetch(cdp+'/json/close/'+target.id);}
