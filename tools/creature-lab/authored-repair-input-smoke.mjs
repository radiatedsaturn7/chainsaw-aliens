import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const results=[];
 for(const interrupt of [false,true]){
 const result=await page.evaluate(async interrupt=>{
  const g=__game,{createCreatureLabEncounter,prepareCreatureLabEncounter}=await import('/src/creatures/CreatureLabEncounters.js');
  const level=createCreatureLabEncounter('repair');level.creatureEncounters=level.creatureLab;delete level.creatureLab;delete level.creatureEncounters.enabled;level.enemies=level.enemies.map(e=>({...e,type:e.type.replace('creature-prototype:','creature:')}));
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  prepareCreatureLabEncounter(g,'repair'); // Initial damaged-machine fixture only, before simulation.
  const owner=g.enemies.find(e=>e.creatureId==='assembler'),target=g.enemies.find(e=>e.creatureId==='loader'),p=g.player;
  p.x=owner.x-350;p.y=672-p.height/2-2;p.facing=1;p.invulnTimer=0;p.armor=0;p.unlocks['cheat.ignore']=false;
  const original=g.input.isDown,pressed=g.input.wasPressed;g.input.isDown=()=>false;g.activeWeaponIndex=g.weaponSlots.findIndex(w=>w.id==='chainsaw');
  g.input.wasPressed=action=>action==='nextWeapon';g.update(1/60);g.input.wasPressed=()=>false;
  if(g.getActiveWeapon()?.id!=='flamethrower')throw Error('Select must equip flame');
  const {getBuiltInActorWeaponMuzzle}=await import('/src/entities/BuiltInActorVisuals.js');
  for(let i=0;i<100&&!getBuiltInActorWeaponMuzzle(p,'flamethrower',{x:1,y:0});i++)await new Promise(r=>setTimeout(r,20));
  let started=false,heated=false,maxContact=0,interrupted=false,workStart=null,heatFrame=null;const hits=[],damage=owner.damage;
  owner.damage=function(...args){const before=this.creatureState.phase,attack=this.creatureState.attack,result=damage.apply(this,args);if(['fire','flamethrower'].includes(args[1])){hits.push({before,after:this.creatureState.phase,attack});heated=true;}return result;};
  const initialFailed=target.creatureState.components.lift.failed,startHealth=p.health;
  g.input.isDown=action=>interrupt&&started&&(action==='attack'||(action==='right'&&owner.x-p.x>100));
  for(let frame=0;frame<1200&&!p.dead;frame++){
   g.update(1/60);maxContact=Math.max(maxContact,owner.repairContactTime||0);
   if(owner.creatureState.attack==='assemble'&&owner.creatureState.phase==='active'&&!started){started=true;workStart=frame;}
   if(heated&&heatFrame===null)heatFrame=frame;
   if(hits.some(h=>h.attack==='assemble'&&['active','anticipation'].includes(h.before)&&h.after==='stagger'))interrupted=true;
   if(!target.creatureState.components.lift.failed||interrupted)break;
  }
  g.input.isDown=original;g.input.wasPressed=pressed;
  for(const n of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))n.style.display='none';g.camera.x=owner.x-400;g.camera.y=280;g.draw();
  return {interrupt,noLab:!g.world.data.creatureLab,types:g.enemies.filter(e=>e.creatureId).map(e=>e.type),initialFailed,started,workStart,heatFrame,heated,interrupted,maxContact,hits,repairTarget:owner.creatureState.repairTargetId,repairReady:owner.creatureState.repairReady,repaired:!target.creatureState.components.lift.failed,phase:owner.creatureState.phase,startHealth,endHealth:p.health,playerAlive:!p.dead,frame:g.canvas.toDataURL(),errors:__creatureErrors};
 },interrupt);
 fs.writeFileSync(out+'/authored-repair-'+(interrupt?'interrupted':'completed')+'.png',Buffer.from(result.frame.split(',')[1],'base64'));delete result.frame;results.push(result);
 }
 fs.writeFileSync(out+'/authored-repair-input.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 for(const r of results){assert(r.noLab);assert(r.initialFailed);assert(r.started);assert(r.playerAlive);assert.equal(r.errors.length,0);assert(r.types.every(t=>t.startsWith('creature:')));}
 assert(results[0].repaired);assert(results[0].maxContact>=.75);assert(results[1].heated);assert(results[1].interrupted);assert(!results[1].repaired);assert.equal(results[1].repairTarget,null);assert.equal(results[1].repairReady,false);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
