import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,skinVertices,jointMatrices} from '../../src/model3d/ModelRig.js';
test('Watcher shutdown folds its chassis without sending contact rails through the floor',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('watcher',lod),hub=m.joints.find(j=>j.name==='hub'),rails=new Set(m.vertices.filter(v=>v.position[1]<=.010001).map(v=>v.id));
  for(let i=0;i<=54;i++){
   const pose=sampleAnimation(m,'defeat',i/30,{loop:false}),vertices=skinVertices(m,pose),points=vertices.filter(v=>rails.has(v.id));
   assert(Math.min(...vertices.map(v=>v.position[1]))>=0,`mesh penetrates floor at LOD${lod} frame ${i}`);
   const low=Math.min(...points.map(v=>v.position[1]));assert(low>.006,`LOD${lod} frame ${i}: ${low}`);
   assert(Math.max(...points.map(v=>v.position[1]))<.014,`planted rails frame ${i}`);
  }
  const final=sampleAnimation(m,'defeat',1.8,{loop:false}),rest=sampleAnimation(m,'post-defeat',0);
  assert.deepEqual(jointMatrices(m,final).get(hub.id).elements,jointMatrices(m,rest).get(hub.id).elements);
  assert(jointMatrices(m,final).get(hub.id).elements[13]<.34);
  assert.deepEqual(sampleAnimation(m,'post-defeat',0),sampleAnimation(m,'post-defeat',1));
 }
});
