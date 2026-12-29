import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
const e=new Creature('compactor',100,100),m=e.inspectionModel,jaw=m.joints.find(j=>j.name==='jaw'),bind=jointMatrices(m,{});
test('Compactor crush closes toward opposing teeth, opens before recovery and keeps chassis planted',()=>{
 const h=t=>jointMatrices(m,sampleAnimation(m,'attack-crush',t,{loop:false})).get(jaw.id).elements[13]-bind.get(jaw.id).elements[13];
 assert.equal(h(1.29),0);assert(h(1.46)>.61);assert(Math.abs(h(1.65))<1e-8);assert.equal(h(2),0);
 for(let t=0;t<3.15;t+=1/120){const pose=sampleAnimation(m,'attack-crush',t,{loop:false}),matrices=jointMatrices(m,pose);for(const wheel of m.joints.filter(j=>j.name.startsWith('wheel')))assert.deepEqual(matrices.get(wheel.id).elements,bind.get(wheel.id).elements);assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=-1e-8);}
});
test('Compactor outer casing resists both weapons, while recovery exposes only the internal assembly',()=>{
 for(const weapon of ['chainsaw','fire'])for(const phase of ['active','recovery'])for(const part of ['shell','chamber']){
  const e=new Creature('compactor',100,100);e.creatureState.phase=phase;e.creatureState.attack='crush';e.attackClock=phase==='active'?1.45:2;
  const before=e.creatureState.components[part].health;e.contactComponents=e.componentRects().filter(r=>r.component===part);assert(e.contactComponents.length);e.damage(1,weapon);
  assert.equal(e.creatureState.components[part].health<before,part==='chamber'&&phase==='recovery');
 }
 const core=m.joints.find(j=>j.name==='core');assert(m.collision.shapes.filter(s=>s.component==='chamber').every(s=>s.joint===core.id));
});

test('Compactor pursuit and ram keep wheels grounded, brace before movement and use actual travel',async()=>{
 for(const name of ['locomotion','damaged-locomotion','attack-ram'])for(let t=0;t<m.animations.find(c=>c.id===name).duration;t+=1/60){
  const matrices=jointMatrices(m,sampleAnimation(m,name,t,{loop:false}));for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-bind.get(j.id).elements[13])<1e-8);
 }
 const j=m.joints.find(j=>j.name==='jaw');assert(jointMatrices(m,sampleAnimation(m,'attack-ram',1)).get(j.id).elements[13]-bind.get(j.id).elements[13]>.49);
 assert(Math.abs(jointMatrices(m,sampleAnimation(m,'attack-ram',1.6)).get(j.id).elements[13]-bind.get(j.id).elements[13])<1e-8,'chamber opens before recovery');
 const {moveCreature}=await import('../../src/creatures/RosterMotion.js'),entity=new Creature('compactor',0,0);entity.facing=1;
 moveCreature(entity,12,{});const angle=entity.wheelAngle;assert(angle>0);moveCreature(entity,12,{creaturePositionClear:()=>false});assert.equal(entity.wheelAngle,angle);
 moveCreature(entity,-12,{});assert(Math.abs(entity.wheelAngle)<1e-8);
 const wheel=m.joints.find(j=>j.name.startsWith('wheel'));entity.moving=true;const rotation=entity.getModelSceneVisual().pose[wheel.id].rotation;entity.creatureState.attack='ram';entity.attackClock=1.2;assert.deepEqual(entity.getModelSceneVisual().pose[wheel.id].rotation,rotation,'changing clips cannot restart wheels');
});

test('Compactor collection claws spread before reaching forward; only claws can grab',()=>{
 const names=new Map(m.joints.map(j=>[j.id,j.name]));assert(m.attackCollision.collect.length>=2);assert(m.attackCollision.collect.every(s=>names.get(s.joint).endsWith('Claw')));
 for(const side of [-1,1]){
  const j=m.joints.find(j=>j.name==='collector'+side+'Claw'),at=t=>jointMatrices(m,sampleAnimation(m,'attack-collect',t,{loop:false})).get(j.id).elements;
  const wind=at(.8),reach=at(1.15);assert(reach[14]>wind[14]+.2);assert(Math.abs(reach[12])<Math.abs(wind[12])-.15);assert(Math.abs(reach[13]-1)<.03);
 }
 for(let t=0;t<2.35;t+=1/60){const pose=sampleAnimation(m,'attack-collect',t,{loop:false}),matrices=jointMatrices(m,pose);assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);for(const wheel of m.joints.filter(j=>j.name.startsWith('wheel')))assert.deepEqual(matrices.get(wheel.id).elements,bind.get(wheel.id).elements);}
});

test('Compactor ejection opens the jaw and advances its internal piston at projectile release',()=>{
 const core=m.joints.find(j=>j.name==='core'),pose=sampleAnimation(m,'attack-eject',.8,{loop:false}),matrices=jointMatrices(m,pose);
 assert(Math.abs(matrices.get(jaw.id).elements[13]-bind.get(jaw.id).elements[13])<1e-8);
 assert(matrices.get(core.id).elements[14]-bind.get(core.id).elements[14]>.119);
 for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert.deepEqual(matrices.get(j.id).elements,bind.get(j.id).elements);
 const end=jointMatrices(m,sampleAnimation(m,'attack-eject',2,{loop:false}));assert.deepEqual(end.get(core.id).elements,bind.get(core.id).elements);
});

test('Compactor defeat lowers its arms, holds the chassis and remains still after shutdown',()=>{
 const claws=m.joints.filter(j=>j.name.endsWith('Claw'));
 for(let t=0;t<=1.8;t+=1/120){const pose=sampleAnimation(m,'defeat',t,{loop:false}),matrices=jointMatrices(m,pose);
  for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert.deepEqual(matrices.get(j.id).elements,bind.get(j.id).elements);
  assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
 }
 const final=jointMatrices(m,sampleAnimation(m,'defeat',1.8,{loop:false}));for(const j of claws){assert(final.get(j.id).elements[13]<bind.get(j.id).elements[13]-.2);assert(final.get(j.id).elements[13]>.4);}
 for(const time of [0,.4,1.5]){const held=jointMatrices(m,sampleAnimation(m,'post-defeat',time));for(const j of m.joints)assert.deepEqual(held.get(j.id).elements,final.get(j.id).elements);}
});
