import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureState,drainCreatureEvents,saveCreatureState,restoreCreatureState} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import Creature from '../../src/creatures/CreatureEntity.js';
test('harmless Residual observes and approaches without attacks or machinery disruption',()=>{
 const s=createCreatureState('residual',{harmless:true});const events=[];
 for(let i=0;i<600;i++){tickCreatureBehavior(s,1/60,{encounterAuthorized:true,visible:true,distance:180,direction:-1,machineTargetId:'lift'});events.push(...drainCreatureEvents(s));}
 assert(events.some(e=>e.type==='manifest'));assert(events.some(e=>e.type==='manifestation-approach'&&e.direction===-1));assert(events.some(e=>e.type==='visibility'));
 assert(!events.some(e=>['attack-window','machine-interference','alert-existing'].includes(e.type)));
});
test('ordinary Residual retains authored machinery interference while harmless state survives save',()=>{
 const s=createCreatureState('residual');s.phase='observe';tickCreatureBehavior(s,.1,{distance:50,machineTargetId:'lift'});assert(drainCreatureEvents(s).some(e=>e.type==='machine-interference'));
 const saved=restoreCreatureState(saveCreatureState(createCreatureState('residual',{harmless:true})));assert(saved.harmless);
 assert(!createCreatureState('demolisher',{harmless:true}).harmless);
});
test('harmless approach is slow, terrain checked, and stops close to Rob',()=>{
 const e=new Creature('residual',100,100,{harmless:true});e.creatureState.phase='observe';e.creatureState.phaseTime=1.5;
 e.update(.1,{x:280,y:100},{canSeePlayer:()=>true,creaturePositionClear:()=>true});assert(Math.abs(e.x-100.6)<1e-8);
 e.update(.1,{x:280,y:100},{canSeePlayer:()=>true,creaturePositionClear:()=>false});assert(Math.abs(e.x-100.6)<1e-8);
 e.update(.1,{x:150,y:100},{canSeePlayer:()=>true});assert.equal(e.creatureState.phase,'vanish');assert.equal(e.window,null);
});
