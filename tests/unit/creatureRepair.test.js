import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureComponentRects} from '../../src/creatures/CreatureContacts.js';
import {findCreatureRepairTarget,performCreatureRepair} from '../../src/creatures/CreatureRepair.js';
import {createCreatureState,drainCreatureEvents,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
function fixture(gap=0){
 const source=new Creature('assembler',0,0);source.facing=1;
 const tip=creatureComponentRects(source.inspectionModel,source.getModelSceneVisual(),source.inspectionModel.attackCollision['arm-strike'])[0];
 const state=createCreatureState('loader');state.components.lift.failed=true;state.components.lift.health=0;
 const box={component:'lift',x:tip.x+tip.w+gap,y:tip.y,w:8,h:tip.h};let saves=0;
 const target={id:'target',x:50,y:0,dead:false,creatureDefinition:creatureDefinition('loader'),creatureState:state,componentRects:()=>[box],persist:()=>saves++};
 return {source,target,box,saves:()=>saves};
}
test('Assembler finds reachable failed components and rejects cover, wrong height and dead machines',()=>{
 const {source,target,box}=fixture();assert(findCreatureRepairTarget(source,[target])?.reachable);
 assert.equal(findCreatureRepairTarget(source,[target],{clipCreatureBeam:start=>({x:start.x-30,y:start.y})}),null);
 box.y+=100;assert.equal(findCreatureRepairTarget(source,[target]),null);box.y-=100;target.dead=true;assert.equal(findCreatureRepairTarget(source,[target]),null);
});
test('Assembler approaches a repair component and can start work independently of player distance',()=>{
 const {source,target}=fixture(50),candidate=findCreatureRepairTarget(source,[target]);assert(candidate&&!candidate.reachable);
 tickCreatureBehavior(source.creatureState,.1,{repairTarget:candidate,repairTargetId:target.id,visible:false,distance:1000});assert(drainCreatureEvents(source.creatureState).some(e=>e.type==='move'));assert.equal(source.creatureState.attack,null);
 tickCreatureBehavior(source.creatureState,.1,{repairTarget:{...candidate,reachable:true},repairTargetId:target.id,visible:false,distance:1000});assert.equal(source.creatureState.attack,'assemble');assert.equal(source.creatureState.repairComponentId,'lift');
});
test('Completed fabrication rechecks contact and repairs only its committed component',()=>{
 const {source,target,box,saves}=fixture();Object.assign(source.creatureState,{phase:'recovery',attack:'assemble',repairReady:true,repairTargetId:target.id,repairComponentId:'lift'});
 source.attackClock=4.6;source.repairContactTime=1;box.x+=100;assert.equal(performCreatureRepair(source,[target],target.id),false);assert(target.creatureState.components.lift.failed);
 box.x-=100;assert.equal(performCreatureRepair(source,[target],target.id,{clipCreatureBeam:start=>({x:start.x-30,y:start.y})}),false);
 assert(performCreatureRepair(source,[target],target.id));assert.equal(saves(),1);assert(!target.creatureState.components.lift.failed);assert.equal(performCreatureRepair(source,[target],target.id),false);
});

test('Fabrication requires sustained contact and loses progress when the connection breaks',()=>{
 const {source,target}=fixture();Object.assign(source.creatureState,{phase:'active',phaseTime:0,attack:'assemble',repairTargetId:target.id,repairComponentId:'lift'});source.attackClock=1.2;
 const context={canSeePlayer:()=>false,creatureRepairContact:()=>({reachable:true})};
 for(let i=0;i<8;i++)source.update(.1,{x:1000,y:0},context);assert(source.repairContactTime>=.75);
 source.update(.1,{x:1000,y:0},{...context,creatureRepairContact:()=>null});assert.equal(source.repairContactTime,0);
 Object.assign(source.creatureState,{phase:'recovery',repairReady:true});assert.equal(performCreatureRepair(source,[target],target.id),false);
});

test('Assembler withdraws after persistent lost contact without repairing or switching targets mid-action',async()=>{
 const {tickAssemblerRepairContact}=await import('../../src/creatures/CreatureRepair.js');
 for(const dt of [1/30,1/60,1/144]){
  const {source,target}=fixture();Object.assign(source.creatureState,{phase:'active',phaseTime:0,attack:'assemble',repairTargetId:target.id,repairComponentId:'lift'});source.attackClock=1.2;
  const valid={creatureRepairContact:()=>({reachable:true})},missing={creatureRepairContact:()=>null};
  tickAssemblerRepairContact(source,.1,valid);tickAssemblerRepairContact(source,.1,missing);assert.equal(source.creatureState.phase,'active');assert.equal(source.repairContactTime,0);
  tickAssemblerRepairContact(source,.1,valid);assert.equal(source.repairContactLost,0);
  for(let t=0;t<.3;t+=dt)tickAssemblerRepairContact(source,dt,missing);
  assert.equal(source.creatureState.phase,'recovery');assert.equal(source.creatureState.repairReady,false);assert.equal(source.creatureState.repairTargetId,null);assert.equal(source.repairContactTime,0);
  assert.equal(drainCreatureEvents(source.creatureState).filter(e=>e.type==='attack-window-end').length,1);assert(!performCreatureRepair(source,[target],target.id));
  for(let t=0;t<1.5;t+=dt)tickCreatureBehavior(source.creatureState,dt,{visible:false,distance:1000});assert.equal(source.creatureState.attack,null);
 }
});

test('flame contact interrupts exposed fabrication before arm failure and cancels its repair',()=>{
 for(const phase of ['anticipation','active']){
  const {source,target}=fixture();Object.assign(source.creatureState,{phase,attack:'assemble',repairReady:true,repairTargetId:target.id,repairComponentId:'lift'});source.repairContactTime=1;
  const hit=applyCreatureHit(source.creatureState,{weapon:'flamethrower',componentId:'arm-left',power:.1});assert(hit.damage>0);assert(!hit.failed);
  assert.equal(source.creatureState.phase,'stagger');assert.equal(source.creatureState.attack,null);assert.equal(source.creatureState.repairTargetId,null);assert.equal(source.creatureState.repairComponentId,null);assert.equal(source.creatureState.repairReady,false);
  assert.equal(drainCreatureEvents(source.creatureState).filter(e=>e.type==='attack-window-end').length,1);
  assert(!performCreatureRepair(source,[target],target.id));assert(target.creatureState.components.lift.failed);
 }
});
test('ineffective fire and ordinary contacts do not interrupt fabrication or unrelated attacks',()=>{
 for(const [weapon,componentId,power,attack] of [['flamethrower','arm-left',0,'assemble'],['flamethrower','core',1,'assemble'],['chainsaw','arm-left',.1,'assemble'],['flamethrower','arm-left',.1,'arm-strike']]){
  const state=createCreatureState('assembler');Object.assign(state,{phase:'active',attack,repairTargetId:'target'});
  applyCreatureHit(state,{weapon,componentId,power});assert.equal(state.phase,'active');assert.equal(state.attack,attack);
 }
});

test('Assembler rejects repairs whose approach crosses a solid body or terrain',()=>{
 const {source,target}=fixture(50);const probes=[];
 assert.equal(findCreatureRepairTarget(source,[target],{creaturePositionClear:(e,x,y)=>{probes.push(x);return x<20;}}),null);
 assert(probes.length>0);assert(probes.every(x=>x<=25));
 assert(findCreatureRepairTarget(source,[target],{creaturePositionClear:()=>true}));
 const reachable=fixture();assert(findCreatureRepairTarget(reachable.source,[reachable.target],{creaturePositionClear:()=>false})?.reachable);
});
