import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
test('Display contacts stay on the exposed inner frame across LODs and poses',()=>{
 const reference=new Map();
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('display',lod);
  for(const name of ['head','neck','chest','abdomen','pelvis','shoulder']){
   const s=m.interactionSockets[name];assert(s,name);assert.equal(s.component,'joints');assert(s.position.every(Number.isFinite));
   assert(m.collision.shapes.some(box=>box.component==='joints'&&box.joint===s.joint&&s.position.every((v,i)=>Math.abs(v-box.center[i])<=box.size[i]/2+.005)),name+' outside exposed frame LOD'+lod);
   for(const clip of ['idle','locomotion','attack-grab','defeat'])for(const time of [0,.35,.8]){
    const point=new T.Vector3(...s.position).applyMatrix4(jointMatrices(m,sampleAnimation(m,clip,time)).get(s.joint)),key=name+clip+time;
    assert(point.toArray().every(Number.isFinite));if(lod===0)reference.set(key,point);else assert(point.distanceTo(reference.get(key))<1e-6,key);
   }
  }
 }
});
