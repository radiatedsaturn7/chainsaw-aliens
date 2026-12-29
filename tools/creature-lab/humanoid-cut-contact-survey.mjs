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
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js'),{streamTouchesRect}=await import('/src/creatures/CreatureContacts.js'),{clipCreatureBeam}=await import('/src/creatures/CreatureBeam.js'),{FINISHERS}=await import('/src/combat/CombatChoreography.js');
  const p=g.player,rows=[];p.x=1000;p.y=672-p.height/2;p.onGround=true;p.gameplayWeaponMode='chainsaw';p.visualTime=0;
  for(let i=0;i<100&&!getBuiltInActorMechanicalSawSegment(p);i++)await new Promise(r=>setTimeout(r,20));
  const enemies=[...g.enemies];
  for(const e of enemies){
   g.enemies=[e];e.creatureState.phase='idle';e.creatureState.attack=null;e.animationClock=0;e.y=672-e.height/2;
   const core=e.creatureDefinition.components.find(c=>c.role==='core').id;
   for(const clip of FINISHERS.filter(c=>['overhead-slash','diagonal-split','vertical-split','slow-split'].includes(c.id)))for(const facing of [1,-1]){
    p.facing=facing;e.facing=-facing;const samples=[];
    for(let gap=30;gap<=100;gap+=5){
     e.x=p.x+facing*gap;p.combatAnimation={id:clip.id,time:clip.impact};const raw=getBuiltInActorMechanicalSawSegment(p);if(!raw)throw Error('Native blade unavailable');
     const end=clipCreatureBeam(g.world,g.abilities,raw.start,raw.end),rects=e.componentRects().filter(r=>r.component===core);
     const contacts=rects.filter(r=>streamTouchesRect([raw.start,end],raw.radius,r));
     samples.push({gap,contact:contacts.length>0,joints:contacts.map(r=>e.inspectionModel.joints.find(j=>j.id===r.joint)?.name),segment:raw});
    }
    rows.push({id:e.creatureId,clip:clip.id,facing,impact:clip.impact,samples});
   }
  }
  return {scope:'Static impact geometry only; no choreography approval, animation transitions or world-path clearance',rows};
 });fs.writeFileSync('artifacts/creature-lab/humanoid-cut-contact-survey.json',JSON.stringify(result,null,2));
 for(const r of result.rows)console.log(JSON.stringify({id:r.id,clip:r.clip,facing:r.facing,contacts:r.samples.filter(s=>s.contact).map(s=>({gap:s.gap,joints:s.joints}))}));
}finally{page.close();await fetch(cdp+'/json/close/'+target.id);}
