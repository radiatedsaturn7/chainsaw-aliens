// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const {getBuiltInActorBodyPoint}=await import('/src/entities/BuiltInActorVisuals.js'),{creatureSocketPoint}=await import('/src/creatures/CreatureContacts.js'),{sampleFinisher}=await import('/src/combat/CombatChoreography.js');
  const e=g.enemies.find(e=>e.creatureId==='scroller'),p=g.player,rows=[];p.x=e.x-60;p.y=21*32-p.height/2;p.onGround=true;const enemyY=21*32-e.height/2;
  e.creatureState.phase='idle';e.creatureState.attack=null;e.animationClock=0;
  for(const facing of [1,-1])for(const time of [.12,.2,.23,.42]){
   p.facing=facing;p.combatAnimation={id:'boot',time};const pose=sampleFinisher('boot',time);e.x=p.x+facing*pose.enemy[0]*85;e.y=enemyY-pose.enemy[1]*85;e.facing=-facing;
   const foot=getBuiltInActorBodyPoint(p,'foot_R'),support=getBuiltInActorBodyPoint(p,'foot_L'),abdomen=creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.interactionSockets.abdomen);
   rows.push({facing,time,foot,support,abdomen,gap:Math.hypot(foot.x-abdomen.x,foot.y-abdomen.y)});
  }
  const {planCreatureBootContact,creatureBootApproach}=await import('/src/creatures/CreatureBootContact.js'),plans=[];
  for(const facing of [1,-1]){
   p.facing=facing;p.combatAnimation={id:'boot',time:.23};e.facing=-facing;e.x=p.x+facing*.58*85;e.y=enemyY;
   const abdomen=creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.interactionSockets.abdomen),foot=getBuiltInActorBodyPoint(p,'foot_R'),plan=planCreatureBootContact({foot,abdomen,facing}),origin=p.x;
   if(plan)p.x+=creatureBootApproach(plan,.23);const aligned=getBuiltInActorBodyPoint(p,'foot_R');plans.push({facing,plan,gap:Math.hypot(aligned.x-abdomen.x,aligned.y-abdomen.y),enemyY:e.y});p.x=origin;
  }
  return {rows,plans,missing:getBuiltInActorBodyPoint(p,'missing-bone'),invalid:getBuiltInActorBodyPoint(p,'foot_R',[NaN,0,0]),errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/scroller-boot-contact-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.plans.length,2);for(const p of result.plans){assert(p.plan);assert(p.gap<1);}
 assert.equal(result.missing,null);assert.equal(result.invalid,null);assert.equal(result.errors.length,0);
 for(const r of result.rows)assert([r.foot.x,r.foot.y,r.support.x,r.support.y,r.gap].every(Number.isFinite));
 for(let i=0;i<4;i++){assert(Math.abs(result.rows[i].foot.y-result.rows[i+4].foot.y)<.001);assert(Math.abs(result.rows[i].gap-result.rows[i+4].gap)<.01);}
 const a=result.rows[1],b=result.rows[2];assert(b.foot.x>a.foot.x+15,'Kick extends at contact');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
