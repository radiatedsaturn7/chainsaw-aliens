import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {skinVertices,sampleAnimation} from '../../src/model3d/ModelRig.js';
test('Demolisher detailed bearings fit mobile LOD budgets and preserve hinge weights and floor clearance',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('demolisher',lod);assert(m.faces.length<=[30000,12000,4000][lod]);assert(m.joints.length<=64);assert(m.materials.length<=4);
  const ids=new Set(m.joints.map(j=>j.id));for(const v of m.vertices){assert(v.position.every(Number.isFinite));for(const influence of v.weights||[])assert(ids.has(influence.joint));}
  for(const clip of ['idle','locomotion','damaged-left-locomotion','damaged-right-locomotion','defeat'])for(const t of [0,.35,.7,1.2,1.8]){
   const points=skinVertices(m,sampleAnimation(m,clip,t));assert(points.every(v=>v.position.every(Number.isFinite)));assert(Math.min(...points.map(v=>v.position[1]))>-.04,`${lod}/${clip}/${t} floor clearance`);
  }
 }
});
