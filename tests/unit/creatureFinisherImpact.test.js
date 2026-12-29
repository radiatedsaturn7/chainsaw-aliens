import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureFinisherHealth,applyCreatureFinisherImpact} from '../../src/creatures/CreatureFinisherImpact.js';
const ready=()=>{const e=new Creature('scroller',100,100);e.creatureState.components.screen.failed=true;e.creatureState.components.screen.health=0;e.creatureState.components.body.health=.75;
 // Deliberate synthetic adapter declaration, not validation of production art.
 e.inspectionModel={...e.inspectionModel,validatedFinishers:['boot']};e.interactionSockets={...e.interactionSockets,abdomen:{joint:e.inspectionModel.joints[0].id,position:[0,0,0],component:'body'}};return e;};
test('creature finisher impact uses exposed core health, never the legacy health floor',()=>{
 const e=ready();e.health=2;assert.equal(creatureFinisherHealth(e),.75);e.creatureState.components.screen.failed=false;assert.equal(creatureFinisherHealth(e),Infinity);assert(!applyCreatureFinisherImpact(e,'boot'));assert(!e.dead);
});
test('validated impact preserves creature model, component death and saved defeat',()=>{
 const e=ready(),ref=e.modelRef,model=e.inspectionModel;let saved;e.onStateChange=s=>saved=s;e.window={attack:'grab'};assert(applyCreatureFinisherImpact(e,'boot'));assert.equal(e.modelRef,ref);assert.equal(e.inspectionModel,model);assert.equal(e.combatDeath,undefined);assert.equal(e.health,0);assert.equal(e.solid,false);assert.equal(e.window,null);assert(saved.neutralized);assert(saved.components.body.failed);assert(e.creatureState.events.some(event=>event.type==='defeated'));
 const restored=new Creature('scroller',100,100,{saved});assert(restored.dead);assert(restored.creatureState.components.body.failed);assert.equal(restored.getModelSceneVisual().model.clip,'defeat');assert(!applyCreatureFinisherImpact(e,'boot'));
});
test('unvalidated rigs, missing sockets and healthy targets reject finisher impact without mutation',()=>{
 for(const change of [e=>e.inspectionModel={...e.inspectionModel,validatedFinishers:[]},e=>e.interactionSockets={},e=>e.creatureState.components.body.health=2,e=>e.creatureState.restrained=true,e=>e.creatureState.physical=false]){
  const e=ready();change(e);const before=e.snapshot();assert(!applyCreatureFinisherImpact(e,'boot'));assert.deepEqual(e.snapshot(),before);assert(!e.dead);
 }
 const machine=new Creature('watcher',0,0);assert.equal(creatureFinisherHealth(machine),Infinity);assert(!applyCreatureFinisherImpact(machine,'boot'));
});

test('runtime impact commits creature damage once without creating legacy replacement death assets',async()=>{
 const {tickFinisher}=await import('../../src/combat/CombatRuntime.js');
 for(const approved of [true,false]){
  const e=ready();if(!approved)e.inspectionModel.validatedFinishers=[];e.finisherLocked=true;
  let awards=0;const g={player:{x:0,y:100,facing:1},enemies:[e],awardLoot:()=>awards++,combatFinisher:{id:'boot',enemy:e,time:0,originX:0,originY:100,enemyY:100,facing:1,hit:false}};
  tickFinisher(g,.3);
  if(approved){assert(e.dead);assert.equal(awards,1);assert.equal(e.combatDeath,undefined);tickFinisher(g,.1);assert.equal(awards,1);}
  else{assert(!e.dead);assert.equal(awards,0);assert.equal(g.combatFinisher,null);assert.equal(e.creatureState.components.body.health,.75);}
 }
});

test('Display production boot preserves exposed frame defeat and rejects other finishers',()=>{
 const e=new Creature('display',100,100);assert.deepEqual(e.inspectionModel.validatedFinishers,['boot','overhead-slash']);
 assert(!applyCreatureFinisherImpact(e,'boot'));
 e.creatureState.components.exterior.failed=true;e.creatureState.components.exterior.health=0;e.creatureState.components.joints.health=.75;
 for(const id of ['ddt','impaleCarry','shoulderToss'])assert(!applyCreatureFinisherImpact(e,id));
 const model=e.inspectionModel;let saved;e.onStateChange=s=>saved=s;
 assert(applyCreatureFinisherImpact(e,'boot'));assert.equal(e.inspectionModel,model);assert.equal(e.combatDeath,undefined);assert(saved.neutralized);assert(saved.components.joints.failed);
 const restored=new Creature('display',100,100,{saved});assert(restored.dead);assert.equal(restored.getModelSceneVisual().model.clip,'defeat');assert(!applyCreatureFinisherImpact(e,'boot'));
});

for(const id of ['scroller','display'])test(`${id} overhead cut uses native component defeat and persists it`,()=>{
 const e=new Creature(id,100,100),shell=id==='scroller'?'screen':'exterior',core=id==='scroller'?'body':'joints';
 assert(!applyCreatureFinisherImpact(e,'overhead-slash'),'intact protection rejects the cut');
 e.creatureState.components[shell].failed=true;e.creatureState.components[shell].health=0;e.creatureState.components[core].health=.75;
 let saved;e.onStateChange=s=>saved=s;const model=e.inspectionModel;
 assert(applyCreatureFinisherImpact(e,'overhead-slash'));assert.equal(e.inspectionModel,model);assert(!e.combatDeath);assert(saved.neutralized);assert(saved.components[core].failed);
 const restored=new Creature(id,100,100,{saved});assert(restored.dead);assert(!applyCreatureFinisherImpact(restored,'overhead-slash'),'cannot execute a corpse again');
});
