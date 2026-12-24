import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,skinVertices,jointMatrices} from '../../src/model3d/ModelRig.js';
test('Excavator shutdown keeps pads grounded, settles its bucket and stops moving',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('excavator',lod),body=m.joints.find(j=>j.name==='body'),bucket=m.joints.find(j=>j.name==='bucket');
  const pads=m.joints.filter(j=>j.name.startsWith('strut')&&j.name.endsWith('Foot')).map(j=>new Set(m.vertices.filter(v=>v.position[1]<.2&&v.weights.some(w=>w.joint===j.id&&w.weight>0)).map(v=>v.id)));
  const bucketIds=new Set(m.vertices.filter(v=>v.weights.some(w=>w.joint===bucket.id&&w.weight>0)).map(v=>v.id));
  for(let i=0;i<=120;i++){
   const t=i*1.8/120,pose=sampleAnimation(m,'defeat',t,{loop:false}),vertices=skinVertices(m,pose);
   assert(Math.min(...vertices.map(v=>v.position[1]))>=-.002,`LOD${lod} floor t=${t}`);
   for(const ids of pads){const min=Math.min(...vertices.filter(v=>ids.has(v.id)).map(v=>v.position[1]));assert(Math.abs(min-.01)<.008,`pad LOD${lod} t=${t}: ${min}`);}
   if(i===120)assert(Math.min(...vertices.filter(v=>bucketIds.has(v.id)).map(v=>v.position[1]))<.02,'bucket rests on floor');
  }
  const end=sampleAnimation(m,'defeat',1.8),matrix=jointMatrices(m,end).get(body.id).elements;assert(Math.abs(matrix[13]-(body.position[1]-.14))<.001);assert.equal(matrix[5],1);
  for(const t of [0,.4,2,8])assert.deepEqual(sampleAnimation(m,'post-defeat',t),end);
 }
});
test('Excavator core destruction enters shutdown and saved wrecks load settled',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');const e=new Creature('excavator',100,100);
 for(const part of ['digging-arm','drive','core']){e.creatureState.phase='recovery';e.contactComponents=e.componentRects().filter(r=>r.component===part);e.damage(100,'chainsaw');}
 assert(e.dead);assert.equal(e.getModelSceneVisual().model.clip,'defeat');assert.equal(e.getModelSceneVisual().time,0);
 const restored=new Creature('excavator',100,100,{saved:e.snapshot()});assert(restored.dead);assert.equal(restored.getModelSceneVisual().time,1.8);assert.equal(restored.solid,false);
});
