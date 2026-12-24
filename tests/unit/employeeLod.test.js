import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
const triangles=m=>m.faces.reduce((n,f)=>n+f.vertices.length-2,0);
const rig=m=>{const names=new Map(m.joints.map(j=>[j.id,j.name]));return m.joints.map(j=>[j.name,names.get(j.parent)||null,j.position]);};
test('Employee lower LODs reduce hardware cost while retaining rig, components and sockets',()=>{
 const models=[0,1,2].map(lod=>creatureInspectionModel('employee',lod)),full=models[0];
 for(const [lod,budget]of [[0,30000],[1,12000],[2,4000]])assert(triangles(models[lod])<=budget,`LOD${lod} exceeds ${budget} triangles`);
 assert(triangles(models[1])<triangles(full)*.55);assert(triangles(models[2])<triangles(full)*.32);
 for(const model of models){validateModelDocument(model);assert.deepEqual(rig(model),rig(full));assert.deepEqual([...new Set(model.faces.map(f=>f.component))].sort(),[...new Set(full.faces.map(f=>f.component))].sort());assert.deepEqual(model.emissionSockets,full.emissionSockets);assert.equal(model.joints.filter(j=>j.name.startsWith('wheel')).length,5);}
});
test('Employee reduced models retain grounded tire silhouette and clearance through charge',()=>{
 for(const lod of [1,2]){const model=creatureInspectionModel('employee',lod),wheels=new Set(model.joints.filter(j=>j.name.startsWith('wheel')).map(j=>j.id)),ids=new Set(model.vertices.filter(v=>v.weights.some(w=>wheels.has(w.joint))).map(v=>v.id));
  assert(Math.abs(Math.min(...model.vertices.filter(v=>ids.has(v.id)).map(v=>v.position[1])))<1e-8);
  for(let i=0;i<=30;i++){const vertices=skinVertices(model,sampleAnimation(model,'attack-chair-charge',i/30*2.4,{loop:false})).filter(v=>ids.has(v.id));assert(Math.min(...vertices.map(v=>v.position[1]))>=-1e-8);}
 }
});
