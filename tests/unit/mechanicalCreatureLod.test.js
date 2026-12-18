import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {skinVertices} from '../../src/model3d/ModelRig.js';
import {applyCreatureTrackPose,TRACK_LENGTH,TRACK_LINKS} from '../../src/creatures/CreatureTracks.js';
const rig=m=>{const names=new Map(m.joints.map(j=>[j.id,j.name]));return m.joints.map(j=>[j.name,names.get(j.parent)||null,j.position]);};
for(const id of ['extinguisher','assembler'])test(id+' LODs meet absolute budgets without changing the articulated rig',()=>{
 const models=[0,1,2].map(lod=>creatureInspectionModel(id,lod));
 for(const [lod,m]of models.entries()){
  validateModelDocument(m);assert(m.faces.reduce((n,f)=>n+f.vertices.length-2,0)<=[30000,12000,4000][lod]);assert(m.materials.length<=4);assert(m.joints.length<=64);
  assert.deepEqual(rig(m),rig(models[0]));assert.deepEqual(Object.keys(m.interactionSockets).sort(),Object.keys(models[0].interactionSockets).sort());
 }
});
test('Extinguisher low-detail shoes retain all articulated links and clear the floor throughout a damaged belt cycle',()=>{
 const model=creatureInspectionModel('extinguisher',2),joints=new Set(model.joints.filter(j=>j.name.startsWith('tread')).map(j=>j.id));assert.equal(joints.size,TRACK_LINKS*2);
 const ids=new Set(model.vertices.filter(v=>v.weights.some(w=>joints.has(w.joint))).map(v=>v.id));let minimum=Infinity;
 for(const damage of [0,1])for(let i=0;i<=100;i++){
  const pose={};applyCreatureTrackPose(model,pose,TRACK_LENGTH*i/100,damage);
  for(const v of skinVertices(model,pose))if(ids.has(v.id))minimum=Math.min(minimum,v.position[1]);
 }
 assert(minimum>=-.001,`Low-detail track penetrates floor: ${minimum}`);
});
