import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
test('quiet Display proximity needs nearby visible contact, not matching horizontal position',()=>{
 for(const [player,visible]of [[{x:20,y:180},true],[{x:20,y:0},false],[{x:180,y:0},true]]){
  const e=new Creature('display',0,0);e.facing=-1;e.update(.1,player,{canSeePlayer:()=>visible});assert.equal(e.creatureState.phase,'dormant');assert.equal(e.facing,-1);
 }
 const e=new Creature('display',0,0);e.update(.1,{x:40,y:20},{canSeePlayer:()=>true});assert.equal(e.creatureState.phase,'activation');assert.equal(e.window,null);
});
test('chainsaw noise and direct disturbance can still wake an occluded Display',()=>{
 for(const noise of [true,false]){const e=new Creature('display',0,0);if(!noise)e.disturbance=1;e.update(.1,{x:40,y:0},{canSeePlayer:()=>false,chainsawNoiseActive:()=>noise});assert.equal(e.creatureState.phase,'activation');assert.equal(e.window,null);}
});
