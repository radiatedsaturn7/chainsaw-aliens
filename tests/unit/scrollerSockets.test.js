import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {finisherEligibility} from '../../src/creatures/FinisherEligibility.js';
const position=(m,socket,pose)=>new T.Vector3(...socket.position).applyMatrix4(jointMatrices(m,pose).get(socket.joint));
test('Scroller anatomical sockets bind to real body volumes at every LOD',()=>{
 const reference=new Map();
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('scroller',lod);
  for(const name of ['head','neck','chest','abdomen','pelvis','shoulder','shoulder-left','shoulder-right']){
   const s=m.interactionSockets[name];assert(s,name);assert.equal(s.component,'body');assert(s.position.every(Number.isFinite));
   assert(m.collision.shapes.some(box=>box.component==='body'&&box.joint===s.joint&&s.position.every((v,i)=>Math.abs(v-box.center[i])<=box.size[i]/2+.005)),name+' outside body proxy LOD'+lod);
   for(const clip of ['idle','locomotion','attack-grab','attack-disorient'])for(const time of [0,.35,.8]){
    const p=position(m,s,sampleAnimation(m,clip,time)),key=name+clip+time;assert(p.toArray().every(Number.isFinite));if(lod===0)reference.set(key,p);else assert(p.distanceTo(reference.get(key))<1e-6,key);
   }
  }
 }
});
test('head sockets follow head articulation while torso sockets remain on the body',()=>{
 const m=creatureInspectionModel('scroller'),head=m.joints.find(j=>j.name==='head'),pose={[head.id]:{rotation:new T.Quaternion().setFromEuler(new T.Euler(.6,0,0)).toArray()}};
 assert(position(m,m.interactionSockets.head,pose).distanceTo(position(m,m.interactionSockets.head,{}))>.02);
 assert.equal(position(m,m.interactionSockets.abdomen,pose).distanceTo(position(m,m.interactionSockets.abdomen,{})),0);
 const e=new Creature('scroller',0,0);e.creatureState.components.screen.failed=true;e.creatureState.components.screen.health=0;
 assert.equal(finisherEligibility(e,'boot').reason,'eligible');assert.equal(finisherEligibility(e,'ddt').reason,'unsupported-choreography');
});
