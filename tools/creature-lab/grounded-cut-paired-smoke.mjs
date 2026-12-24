// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9237';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const {tickFinisher,tryFinisher,cancelFinisher}=await import('/src/combat/CombatRuntime.js'),{planGroundedCreatureCut}=await import('/src/creatures/GroundedCutRuntime.js'),{creaturePositionClear}=await import('/src/creatures/CreaturePlacement.js');
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
  const original=g.enemies.find(e=>e.creatureId==='display'),p=g.player,rows=[],frames=[];
  const targetX=original.x;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');p.gameplayWeaponMode='chainsaw';p.visualTime=0;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');for(let i=0;i<100&&!getBuiltInActorMechanicalSawSegment(p);i++)await new Promise(r=>setTimeout(r,20));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  for(const id of ['scroller','display'])for(const facing of [1,-1]){
   const phase='idle';
   const e=new Creature(id,targetX,0);
   e.y=672-e.height/2;const shell=id==='display'?'exterior':'screen',core=id==='display'?'joints':'body';e.creatureState.components[shell].failed=true;e.creatureState.components[shell].health=0;e.creatureState.components[core].health=.75;
   // Use production eligibility.
   e.creatureState.phase='idle';e.onGround=true;e.facing=-facing;e.animationClock=0;
   g.enemies=[e];p.x=e.x-facing*60;p.y=21*32-p.height/2;p.facing=facing;p.onGround=true;p.flameMode=false;p.dead=false;p.combatAnimation=null;g.combatFinisher=null;
   for(const phase of ['anticipation','active']){e.creatureState.phase=phase;e.creatureState.attack='lunge';if(planGroundedCreatureCut(g,e)!==null)throw Error('Boot interrupted '+phase);}
   e.creatureState.phase=phase;e.creatureState.attack=phase==='recovery'?'lunge':null;
   const origin={x:e.x,y:e.y},plan=planGroundedCreatureCut(g,e);tryFinisher(g,e,'overhead-slash');const started=g.combatFinisher?.id==='overhead-slash';
   const row={id,phase,facing,bladeReady:!!getBuiltInActorMechanicalSawSegment(p),plan,started,heldGround:true,dead:false};rows.push(row);if(!started)continue;
   for(let i=1;i<=180;i++){
    tickFinisher(g,.01);
    if(i<105&& (e.x!==origin.x||e.y!==origin.y))row.heldGround=false;
    if(e.dead)e.updateDeath(.01,p,{creaturePositionClear:(actor,x,y)=>creaturePositionClear(g.world,g.abilities,actor,x,y)});
    if([45,105,127,180].includes(i)){
     g.camera.x=targetX-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();frames.push({name:id+'-'+facing+'-'+i,png:g.canvas.toDataURL()});
    }
   }
   row.released=!g.combatFinisher&&!p.combatAnimation&&!e.groundedCutReaction;row.nativeDeath=!e.combatDeath;row.dead=e.dead;row.displacement=(e.x-origin.x)*facing;row.finalY=e.y;row.initialY=origin.y;
  }
  const guards=[];
  for(const id of ['scroller','display'])for(const mode of ['target-moved','lost-support','player-death','release']){
   const e=new Creature(id,targetX,0);e.y=672-e.height/2;const shell=id==='display'?'exterior':'screen',core=id==='display'?'joints':'body';e.creatureState.components[shell].failed=true;e.creatureState.components[shell].health=0;e.creatureState.components[core].health=.75;e.creatureState.phase='idle';e.onGround=true;e.facing=-1;e.animationClock=0;
   g.enemies=[e];p.x=e.x-60;p.y=672-p.height/2;p.facing=1;p.onGround=true;p.dead=false;p.combatAnimation=null;g.combatFinisher=null;
   if(!tryFinisher(g,e,'overhead-slash')||g.combatFinisher?.id!=='overhead-slash')throw Error('Guard setup '+id+mode);
   const solid=g.world.isSolid,isDown=g.input.isDown,pressed=g.input.wasPressed;
   try{
    if(mode==='release'){
     for(let i=0;i<126;i++)tickFinisher(g,.01);
     if(!e.dead||!g.combatFinisher)throw Error('Must finish blade exit before release');
     g.input.isDown=a=>a==='left';g.input.wasPressed=()=>false;tickFinisher(g,.01);
    }else{
     if(mode==='target-moved')e.x+=2;
     if(mode==='lost-support')g.world.isSolid=()=>false;
     if(mode==='player-death')p.dead=true;
     tickFinisher(g,.01);
    }
    guards.push({id,mode,released:!g.combatFinisher&&!p.combatAnimation&&!e.groundedCutReaction&&!e.finisherLocked,health:e.creatureState.components[core].health,dead:e.dead});
   }finally{g.world.isSolid=solid;g.input.isDown=isDown;g.input.wasPressed=pressed;cancelFinisher(g);p.dead=false;}
  }
  return {rows,guards,frames,errors:__creatureErrors};
 });
 for(const f of result.frames)fs.writeFileSync(out+'/grounded-cut-paired-'+f.name+'.png',Buffer.from(f.png.split(',')[1],'base64'));delete result.frames;
 fs.writeFileSync(out+'/grounded-cut-paired-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.errors.length,0);for(const r of result.guards){assert(r.released,r.id+r.mode);if(r.mode==='release')assert(r.dead);else{assert.equal(r.health,.75);assert(!r.dead);}}for(const r of result.rows){assert(r.started,'Cut did not start');assert(r.heldGround);assert(r.dead);assert.equal(r.displacement,0);assert(r.released);assert(r.nativeDeath);assert.equal(r.finalY,r.initialY);}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
