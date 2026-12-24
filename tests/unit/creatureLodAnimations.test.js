import test from 'node:test';
import assert from 'node:assert/strict';
import {copyCreatureLodAnimations} from '../../src/creatures/CreatureLodAnimations.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
const fixture=prefix=>({joints:[{id:prefix+'root',name:'root',parent:null,position:[0,0,0],rotation:[0,0,0,1],scale:[1,1,1]},{id:prefix+'arm',name:'arm',parent:prefix+'root',position:[1,0,0],rotation:[0,0,0,1],scale:[1,1,1],rotationLimits:{min:[0,0,0],max:[1,1,1]}}],animations:[{id:'attack',duration:1,events:[{time:.5,type:'attack-window-open'}],tracks:{[prefix+'arm']:[{time:0,position:[1,0,0],rotation:[0,0,0,1]}]}}]});
test('remaps joint IDs without sharing editable keys or events',()=>{
 const source=fixture('a'),target=fixture('b');
 assert(copyCreatureLodAnimations(source,target));
 assert.deepEqual(target.animations[0].tracks.barm,source.animations[0].tracks.aarm);
 target.animations[0].tracks.barm[0].position[0]=5;
 target.animations[0].events[0].time=.8;
 assert.equal(source.animations[0].tracks.aarm[0].position[0],1);
 assert.equal(source.animations[0].events[0].time,.5);
});
test('incompatible rigs and unknown tracks leave the target unchanged',()=>{
 for(const mutate of [m=>m.joints[1].position[0]=2,m=>m.joints[1].parent=null,m=>m.joints[1].name='root',m=>m.joints[1].rotationLimits.max[0]=2,m=>m.joints.pop()]){
  const target=fixture('b');mutate(target);const before=structuredClone(target);
  assert.equal(copyCreatureLodAnimations(fixture('a'),target),false);assert.deepEqual(target,before);
 }
 const source=fixture('a'),target=fixture('b'),before=structuredClone(target);
 source.animations[0].tracks.missing=[];
 assert.equal(copyCreatureLodAnimations(source,target),false);assert.deepEqual(target,before);
});
test('every roster LOD preserves full-rig animation tracks and event timing',()=>{
 for(const id of Object.keys(CREATURE_CATALOG)){
  const source=creatureInspectionModel(id,0);
  for(const lod of [1,2]){
   const target=creatureInspectionModel(id,lod),probe={joints:target.joints,animations:[]};
   assert(copyCreatureLodAnimations(source,probe),id+' compatible rig '+lod);
   assert.deepEqual(target.animations,probe.animations,id+' clips '+lod);
   assert.notEqual(target.animations[0].events,source.animations[0].events);
  }
 }
});
