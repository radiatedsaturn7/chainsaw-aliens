import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,skinVertices,jointMatrices} from '../../src/model3d/ModelRig.js';
import Creature from '../../src/creatures/CreatureEntity.js';
test('Scroller falls onto the floor and holds the same settled pose at every LOD',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('scroller',lod),body=m.joints.find(j=>j.name==='body');
  for(let i=0;i<=120;i++){
   const t=1.8*i/120,pose=sampleAnimation(m,'defeat',t,{loop:false});let floor=Infinity;
   for(const v of skinVertices(m,pose)){assert(v.position.every(Number.isFinite));floor=Math.min(floor,v.position[1]);}
   assert(floor>=-.002,`LOD${lod} t=${t} floor=${floor}`);assert(floor<.012);
  }
  const end=sampleAnimation(m,'defeat',1.8,{loop:false});
  const matrices=jointMatrices(m,end);
  assert(Math.abs(matrices.get(body.id).elements[5])<.001,'torso rests horizontally');
  for(const side of ['L','R']){const hand=m.joints.find(j=>j.name==='arm'+side+'Hand'),point=matrices.get(hand.id).elements;assert(point[13]<.22,'resting hand should not remain raised');assert(Math.abs(point[12])>.2,'resting hand stays beside the torso');}
  for(const time of [0,.4,1.8,2,8])assert.deepEqual(sampleAnimation(m,'post-defeat',time),end);
  assert.deepEqual(sampleAnimation(m,'defeat',20),end);
 }
});
test('ordinary Scroller core defeat uses the collapse and saved corpses resume settled',()=>{
 const e=new Creature('scroller',100,100);e.contactComponents=e.componentRects().filter(r=>r.component==='screen');e.damage(100,'flamethrower');
 e.contactComponents=e.componentRects().filter(r=>r.component==='body');e.damage(100,'chainsaw');assert(e.dead);assert.equal(e.getModelSceneVisual().model.clip,'defeat');assert.equal(e.animationClock,0);
 const saved=e.snapshot(),restored=new Creature('scroller',100,100,{saved});assert(restored.dead);assert.equal(restored.getModelSceneVisual().time,1.8);assert.equal(restored.solid,false);
});
