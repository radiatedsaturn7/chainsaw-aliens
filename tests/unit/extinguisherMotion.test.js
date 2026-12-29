import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
import {tickCreatureSpray} from '../../src/creatures/CreatureSpray.js';
const e=new Creature('extinguisher',0,0),m=e.inspectionModel;
test('Extinguisher attacks keep wheels grounded and barrel level through recoil',()=>{
 for(const attack of e.creatureDefinition.attacks){
  const name='attack-'+attack.id,clip=m.animations.find(c=>c.id===name);let travel=0,previous;
  for(let i=0;i<=120;i++){
   const pose=sampleAnimation(m,name,clip.duration*i/120,{loop:false}),matrices=jointMatrices(m,pose),tip=matrices.get(m.joints.find(j=>j.name==='nozzleTip').id).elements;
   assert(Math.abs(tip[6])<1e-8);assert(Math.abs(tip[9])<1e-8);assert(Math.abs(tip[10]-1)<1e-8);
   for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-.25)<1e-8);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
   if(previous)travel+=Math.hypot(tip[13]-previous[0],tip[14]-previous[1]);previous=[tip[13],tip[14]];
  }
  assert(travel>.05,'arm must visibly move');
 }
});
test('Extinguisher spray origin follows its animated socket in both facings',()=>{
 for(const facing of [-1,1])for(const attack of ['suppress','pressure-blast']){
  e.facing=facing;e.creatureState.attack=attack;e.creatureState.phase='active';
  for(const time of [.81,1.1,1.3]){
   e.attackClock=time;const socket=creatureSocketPoint(m,e.getModelSceneVisual(),m.emissionSockets.spray),window={attack,range:170,damage:1};
   tickCreatureSpray(e,window,.1,{x:10000,y:10000});assert(Math.abs(window.spray.x-socket.x)<1e-8);assert(Math.abs(window.spray.y-socket.y)<1e-8);assert.equal(window.spray.direction,facing);
  }
 }
});

test('Extinguisher hose remains attached to its supply and arm-strike contacts exclude the shoulder',()=>{
 const vertices=new Map(m.vertices.map(v=>[v.id,v])),body=m.joints.find(j=>j.name==='body');
 const ids=new Set(m.faces.filter(f=>f.material==='rubber'&&f.component==='nozzle').flatMap(f=>f.vertices)),bases=[...ids].map(id=>vertices.get(id)).filter(v=>v.position[2]<-.3);
 assert(bases.length>0);for(const v of bases)assert(v.weights.every(w=>w.joint===body.id));assert([...ids].some(id=>vertices.get(id).weights.length===2));
 const pose=sampleAnimation(m,'attack-arm-strike',.85),skin=new Map(skinVertices(m,pose).map(v=>[v.id,v]));
 for(const v of bases)for(let i=0;i<3;i++)assert(Math.abs(v.position[i]-skin.get(v.id).position[i])<1e-8);
 assert(m.attackCollision['arm-strike'].length>0);assert(m.attackCollision['arm-strike'].every(s=>m.joints.find(j=>j.id===s.joint).name==='nozzleTip'));
});

test('Disabled Extinguisher nozzle lowers, blocks all nozzle attacks, and restores already lowered',async()=>{
 const {creatureDamagePose,tickCreatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js'),{tickCreatureBehavior}=await import('../../src/creatures/CreatureBehavior.js');
 const owner=new Creature('extinguisher',0,0);owner.contactComponents=[owner.componentRects().find(r=>r.component==='nozzle')];owner.damage(100,'chainsaw');assert(owner.creatureState.components.nozzle.failed);
 for(let i=0;i<4;i++)tickCreatureDamagePose(owner,.1);assert.equal(owner.failurePoseWeights.nozzle,1);
 const lowered=creatureDamagePose(m,'idle',0,owner.failurePoseWeights),before=jointMatrices(m,sampleAnimation(m,'idle',0)),after=jointMatrices(m,lowered),tip=m.joints.find(j=>j.name==='nozzleTip');assert(after.get(tip.id).elements[13]<before.get(tip.id).elements[13]-.1);
 owner.creatureState.phase='idle';for(let i=0;i<120;i++)tickCreatureBehavior(owner.creatureState,1/60,{visible:true,distance:20,direction:1});assert.equal(owner.creatureState.attack,null);
 const restored=new Creature('extinguisher',0,0,{saved:owner.snapshot()});assert.equal(restored.failurePoseWeights.nozzle,1);
});
test('Extinguisher shutdown settles its arm above the floor and holds the final pose',()=>{
 for(let i=0;i<=120;i++){
  const pose=sampleAnimation(m,'defeat',1.8*i/120,{loop:false}),matrices=jointMatrices(m,pose);
  assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
  for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-.25)<1e-8);
 }
 const end=jointMatrices(m,sampleAnimation(m,'defeat',1.8,{loop:false}));for(const time of [0,.5,1.8]){
  const hold=jointMatrices(m,sampleAnimation(m,'post-defeat',time,{loop:false}));for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(hold.get(j.id).elements[i]-end.get(j.id).elements[i])<1e-8);
 }
});

test('core shutdown starts at the actual nozzle pose with or without prior nozzle failure',()=>{
 for(const disabled of [false,true]){
  const e=new Creature('extinguisher',0,0);e.creatureState.components.joints.health=0;e.creatureState.components.joints.failed=true;e.creatureState.posture='grounded';
  if(disabled){e.creatureState.components.nozzle.health=0;e.creatureState.components.nozzle.failed=true;e.failurePoseWeights.nozzle=.4;}
  e.creatureState.phase='active';e.creatureState.attack='arm-strike';e.attackClock=.86;
  const before=e.getModelSceneVisual().pose;
  e.contactComponents=[e.componentRects().find(r=>r.component==='core')];e.damage(100,'chainsaw');assert(e.dead);
  const initial=e.getModelSceneVisual().pose;
  for(const joint of e.inspectionModel.joints.filter(j=>['nozzle','nozzleTip'].includes(j.name)))assert.deepEqual(initial[joint.id].rotation,before[joint.id].rotation);
  for(let i=0;i<60;i++)e.updateDeath(1/60);
  const settled=jointMatrices(e.inspectionModel,e.getModelSceneVisual().pose),restored=new Creature('extinguisher',0,0,{saved:e.snapshot()}),saved=jointMatrices(restored.inspectionModel,restored.getModelSceneVisual().pose);
  for(const joint of e.inspectionModel.joints.filter(j=>['nozzle','nozzleTip'].includes(j.name)))for(let k=0;k<16;k++)assert(Math.abs(settled.get(joint.id).elements[k]-saved.get(joint.id).elements[k])<1e-8);
 }
});
