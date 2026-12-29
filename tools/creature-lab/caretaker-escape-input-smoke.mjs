// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js'),{getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');const p=g.player,rows=[];g.input.wasPressed=()=>false;let mode='',away=1;
  g.input.isDown=action=>mode==='cut'?action==='attack':mode==='walk'||mode==='jump'?action===(away>0?'right':'left')||(mode==='jump'&&action==='jump'):false;
  for(let i=0;i<100&&!getBuiltInActorMechanicalSawSegment(p);i++)await new Promise(r=>setTimeout(r,20));
  for(const facing of [-1,1])for(const method of ['walk','jump','cut']){
   const e=new Creature('caretaker',512,0);e.y=672-e.height/2;e.facing=facing;g.enemies=[e];p.x=e.x+facing*50;p.y=672-p.height/2;p.vx=p.vy=0;p.facing=-facing;p.onGround=true;p.creatureRestraint=null;p.creatureMoveScale=1;p.creatureEscapeReason=null;mode='';away=facing;
   e.creatureState.phase='anticipation';e.creatureState.phaseTime=0;e.creatureState.attack='restrain';e.attackClock=0;
   let heldAt=null,contactJoint=null;const contacts=[];
   for(let i=0;i<120;i++){p.invulnTimer=1;g.update(1/60);if(e.window&&i%5===0)contacts.push({time:i/60,attack:e.window.attack,player:{x:p.x,y:p.y},hurtbox:e.context.playerCreatureHurtbox(),parts:e.componentRects().filter(r=>r.component==='restraint-arm')});if(p.creatureRestraint){heldAt=i/60;contactJoint=p.creatureRestraint.contactJoint;break;}}
   if(heldAt===null){rows.push({facing,method,heldAt,phase:e.creatureState.phase,contacts});continue;}
   const holdLength=p.creatureRestraint.length;mode=method;let elapsed=0;for(let i=0;i<150&&p.creatureRestraint;i++){p.invulnTimer=1;g.update(1/60);elapsed+=1/60;}
   rows.push({facing,method,heldAt,contactJoint,elapsed,holdLength,releaseDistance:Math.hypot(p.x-e.x,p.y-e.y),released:!p.creatureRestraint,reason:p.creatureEscapeReason,armFailed:e.creatureState.components['restraint-arm'].failed});mode='';
  }
  return {rows,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/caretaker-escape-input.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.errors.length,0);assert.equal(result.rows.length,6);
 for(const r of result.rows){assert(r.heldAt!==null,'authored restraint must connect');assert(r.contactJoint);assert(r.released);assert(r.elapsed<2.2);if(r.method==='cut'){assert(r.armFailed);assert.equal(r.reason,'appendage-disabled');}else if(r.reason==='released'){assert.equal(r.method,'walk');assert(r.releaseDistance>r.holdLength+65,'movement clears tether reach before timeout');}else assert.equal(r.reason,'pulled-free');}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
