import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {createCreatureState,saveCreatureState,restoreCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import {sampleAnimation,jointMatrices} from '../../src/model3d/ModelRig.js';
test('Unfinished does not repeat while Rob stays nearby, and preserves its encounter across reload',()=>{
 const s=createCreatureState('unfinished'),near={encounterAuthorized:true,distance:200};tickCreatureBehavior(s,.1,near);assert.equal(s.phase,'observe');assert.equal(s.encounter.observations,1);
 let manifests=drainCreatureEvents(s).filter(e=>e.type==='manifest').length;
 for(let i=0;i<1000;i++){tickCreatureBehavior(s,.1,near);manifests+=drainCreatureEvents(s).filter(e=>e.type==='manifest').length;}
 assert.equal(manifests,1);assert.equal(s.phase,'dormant');
 const restored=restoreCreatureState(saveCreatureState(s));tickCreatureBehavior(restored,.1,near);assert.notEqual(restored.phase,'observe');
 tickCreatureBehavior(restored,.1,{encounterAuthorized:true,distance:650});tickCreatureBehavior(restored,.1,near);assert.equal(restored.phase,'observe');assert.equal(restored.encounter.observations,2);
});
test('Unfinished emergence reaches idle continuously and its departure follows the fade',()=>{
 let saved;const e=new Creature('unfinished',0,0,{onStateChange:s=>saved=s}),player={x:200,y:0};e.update(.1,player,{canSeePlayer:()=>true});assert.equal(e.getModelSceneVisual().model.clip,'activation');assert.equal(saved.encounter.armed,false);
 for(let i=0;i<6;i++)e.update(.1,player,{canSeePlayer:()=>true});assert.equal(e.getModelSceneVisual().model.clip,'idle');
 const m=e.inspectionModel,a=jointMatrices(m,sampleAnimation(m,'activation',.6,{loop:false})),b=jointMatrices(m,sampleAnimation(m,'idle',0));for(const j of m.joints)assert.deepEqual(a.get(j.id).elements,b.get(j.id).elements);
 e.update(.1,{x:40,y:0},{canSeePlayer:()=>true});assert.equal(e.getModelSceneVisual().model.clip,'vanish');for(let i=0;i<9;i++)e.update(.1,{x:40,y:0},{canSeePlayer:()=>true});assert.equal(e.getModelSceneVisual(),null);assert(!e.window);
});
