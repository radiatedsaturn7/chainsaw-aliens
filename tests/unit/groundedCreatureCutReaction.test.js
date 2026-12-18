import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,jointMatrices,clampJointRotation} from '../../src/model3d/ModelRig.js';
import {groundedCutReaction} from '../../tools/creature-lab/grounded-cut-reaction.js';
for(const creatureId of ['scroller','display'])test(`${creatureId} cut brace preserves planted legs and torso contact while moving arms`,()=>{
 const model=creatureInspectionModel(creatureId),pose=sampleAnimation(model,'idle',0),before=JSON.stringify(pose),base=jointMatrices(model,pose);
 for(const time of [0,.1,.2,.4,1.05]){
  const result=groundedCutReaction(model,pose,{creatureId,time}),matrices=jointMatrices(model,result);
  for(const joint of model.joints.filter(j=>/^(body|leg)/.test(j.name)))assert.deepEqual(matrices.get(joint.id).elements,base.get(joint.id).elements,joint.name);
  for(const joint of model.joints.filter(j=>/^(head|arm)/.test(j.name))){
   const rotation=result[joint.id]?.rotation;if(!rotation)continue;
   const clamped=clampJointRotation(rotation,joint.rotationLimits,joint.name);assert(rotation.every((v,i)=>Math.abs(v-clamped[i])<1e-8),joint.name+' stays within limits');
  }
  if(time===.4){const arm=model.joints.find(j=>j.name==='armL');assert.notDeepEqual(result[arm.id].rotation,pose[arm.id]?.rotation);}
 }
 assert.equal(JSON.stringify(pose),before,'input animation remains intact');
 assert.equal(groundedCutReaction(model,pose,{creatureId,time:1.06,dead:true}),pose,'native death owns pose after damage');
});
test('unsupported creatures and invalid clocks receive no paired brace',()=>{
 const pose={},model={joints:[]};for(const options of [{creatureId:'demolisher',time:1},{creatureId:'scroller',time:NaN},{creatureId:'display',time:1,impact:0}])assert.equal(groundedCutReaction(model,pose,options),pose);
});
