// Explicit boot pairing regression in the existing renderer. Normal attack
// selection can now choose another eligible finisher; input is covered by survival routes.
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
  const {tickFinisher,tryFinisher}=await import('/src/combat/CombatRuntime.js'),{planGroundedCreatureBoot}=await import('/src/creatures/CreatureBootRuntime.js'),{creaturePositionClear}=await import('/src/creatures/CreaturePlacement.js');
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
  const original=g.enemies.find(e=>e.creatureId==='display'),p=g.player,rows=[],frames=[];
  const targetX=original.x;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  for(const phase of ['idle','recovery'])for(const facing of [1,-1]){
   const e=new Creature('display',targetX,21*32-original.height/2);
   e.creatureState.components.exterior.failed=true;e.creatureState.components.exterior.health=0;e.creatureState.components.joints.health=.75;e.creatureState.phase='idle';e.onGround=true;e.facing=-facing;e.animationClock=0;
   g.enemies=[e];p.x=e.x-facing*.58*85;p.y=21*32-p.height/2;p.facing=facing;p.onGround=true;p.flameMode=false;p.dead=false;p.combatAnimation=null;g.combatFinisher=null;
   for(const phase of ['anticipation','active']){e.creatureState.phase=phase;e.creatureState.attack='lunge';if(planGroundedCreatureBoot(g,e)!==null)throw Error('Boot interrupted '+phase);}
   e.creatureState.phase=phase;e.creatureState.attack=phase==='recovery'?'lunge':null;
   const origin={x:e.x,y:e.y},plan=planGroundedCreatureBoot(g,e);tryFinisher(g,e,'boot');const started=g.combatFinisher?.id==='boot';
   const row={phase,facing,plan,started,heldGround:true,dead:false};rows.push(row);if(!started)continue;
   for(let i=1;i<=120;i++){
    tickFinisher(g,.01);
    if(i<23&& (e.x!==origin.x||e.y!==origin.y))row.heldGround=false;
    if(e.dead)e.updateDeath(.01,p,{creaturePositionClear:(actor,x,y)=>creaturePositionClear(g.world,g.abilities,actor,x,y)});
    if([20,23,110].includes(i)){
     g.camera.x=targetX-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();frames.push({name:phase+'-'+facing+'-'+i,png:g.canvas.toDataURL()});
    }
   }
   row.dead=e.dead;row.displacement=(e.x-origin.x)*facing;row.finalY=e.y;row.initialY=origin.y;
  }
  return {rows,frames,errors:__creatureErrors};
 });
 for(const f of result.frames)fs.writeFileSync(out+'/display-boot-paired-'+f.name+'.png',Buffer.from(f.png.split(',')[1],'base64'));delete result.frames;
 fs.writeFileSync(out+'/display-boot-paired-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.errors.length,0);for(const r of result.rows){assert(r.started,'Boot did not start');assert(r.heldGround);assert(r.dead);assert(r.displacement>20&&r.displacement<29);assert.equal(r.finalY,r.initialY);}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
