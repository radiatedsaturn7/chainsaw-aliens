import test from 'node:test';import assert from 'node:assert/strict';
import {unfinishedPriorObservations,unfinishedObservationProfile} from '../../src/creatures/UnfinishedHistory.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import {captureCreatureProgress,restoreCreatureProgress,enterCreatureProgress} from '../../src/creatures/CreatureProgress.js';
const key='creature-prototype:unfinished:100,200';
function seen(n){const s=createCreatureState('unfinished');s.encounter.observations=n;return s;}
test('Unfinished history follows saved areas without double-counting the current encounter or leaking into unscoped labs',()=>{
 const game={world:{data:{creatureProgressScope:'first'}},creatureEncounterStates:new Map([[key,seen(3)]])};
 const saved=captureCreatureProgress(game),loaded={world:{data:{creatureProgressScope:'second'}}};restoreCreatureProgress(loaded,JSON.parse(JSON.stringify(saved)));
 loaded.creatureEncounterStates.set(key,seen(1));assert.equal(unfinishedPriorObservations(loaded,key),3);
 const savedAgain=captureCreatureProgress(loaded),fresh={world:{data:{creatureProgressScope:'second'}}};restoreCreatureProgress(fresh,savedAgain);assert.equal(unfinishedPriorObservations(fresh,key),3);
 fresh.world.data={creatureProgressScope:'first'};enterCreatureProgress(fresh);assert.equal(unfinishedPriorObservations(fresh,key),1);
 fresh.world.data={};assert.equal(unfinishedPriorObservations(fresh,key),0);
 restoreCreatureProgress(fresh,undefined);assert.equal(unfinishedPriorObservations(fresh,key),0);
});
test('later authored appearances watch longer and allow a closer approach without damage windows',()=>{
 for(const [prior,stage,distance,seconds]of [[0,0,90,6],[3,1,70,8],[6,2,50,10]]){
  const s=createCreatureState('unfinished'),observation={encounterAuthorized:true,distance:200,priorObservations:prior};tickCreatureBehavior(s,.1,observation);
  assert.deepEqual(unfinishedObservationProfile(s,prior),{stage,approachDistance:distance,watchSeconds:seconds});
  for(let i=0;i<Math.floor((seconds-.2)*10);i++)tickCreatureBehavior(s,.1,observation);assert.equal(s.phase,'observe');
  tickCreatureBehavior(s,.1,{...observation,distance:distance-1});assert.equal(s.phase,'vanish');assert(!drainCreatureEvents(s).some(e=>e.type==='attack-window'));
 }
});
