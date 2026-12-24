import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
const e=new Creature('display',0,0),m=e.inspectionModel;
test('dormant Display remains a stationary mannequin without tracking distant passersby',()=>{
 const start=jointMatrices(m,sampleAnimation(m,'dormant',0));
 for(const t of [.2,.6,1,1.9,4]){const at=jointMatrices(m,sampleAnimation(m,'dormant',t));for(const j of m.joints)assert.deepEqual(at.get(j.id).elements,start.get(j.id).elements);}
 e.facing=1;for(const x of [-200,200,-120]){e.update(.1,{x,y:0},{canSeePlayer:()=>true});assert.equal(e.facing,1);assert.equal(e.creatureState.phase,'dormant');assert.equal(e.x,0);}
});
test('Display activates on approach, moves its head before arms, and reaches its idle pose',()=>{
 const e=new Creature('display',0,0);e.facing=1;e.update(.01,{x:-40,y:0},{canSeePlayer:()=>true});assert.equal(e.creatureState.phase,'activation');assert(!e.window);
 e.update(.1,{x:-40,y:0},{canSeePlayer:()=>true});assert.equal(e.facing,1);assert(!e.pivotTurn);assert(!e.window);
 const head=m.joints.find(j=>j.name==='head'),arm=m.joints.find(j=>j.name==='armL'),a=sampleAnimation(m,'activation',0,{loop:false}),b=sampleAnimation(m,'activation',.28,{loop:false});assert.notDeepEqual(a[head.id],b[head.id]);assert.deepEqual(a[arm.id],b[arm.id]);
 const end=jointMatrices(m,sampleAnimation(m,'activation',.6,{loop:false})),idle=jointMatrices(m,sampleAnimation(m,'idle',0));for(const j of m.joints)assert.deepEqual(end.get(j.id).elements,idle.get(j.id).elements);
});

test('Display short steps keep stance planted, feet level and exposed frame attached to ankles',async()=>{
 const {displayFootCycle}=await import('../../src/creatures/DisplayMotion.js'),{skinVertices}=await import('../../src/model3d/ModelRig.js');
 for(const name of ['locomotion','damaged-locomotion']){const duration=m.animations.find(c=>c.id===name).duration;
  for(let i=0;i<=90;i++){const phase=i/90,pose=sampleAnimation(m,name,phase*duration,{loop:false}),matrices=jointMatrices(m,pose);
   for(const side of ['L','R']){const foot=m.joints.find(j=>j.name==='leg'+side+'Foot'),p=matrices.get(foot.id).elements,cycle=displayFootCycle(phase+(side==='L'?0:.5));assert(Math.abs(p[13]-.08-cycle.lift)<.002);assert(Math.abs(p[14]-cycle.z)<.002);assert(Math.abs(p[5]-1)<1e-8);}
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
  }
 }
 const {moveCreature}=await import('../../src/creatures/RosterMotion.js'),e=new Creature('display',0,0);e.facing=1;e.moving=true;e.creatureState.phase='idle';moveCreature(e,5,{});const t=e.getModelSceneVisual().time;assert.equal(t,5/32);moveCreature(e,10,{creaturePositionClear:()=>false});assert.equal(e.getModelSceneVisual().time,t);
});

test('Display gait loops cleanly and its stance foot stays planted in world space',()=>{
 for(const name of ['locomotion','damaged-locomotion']){
  const duration=m.animations.find(c=>c.id===name).duration;
  const start=jointMatrices(m,sampleAnimation(m,name,0,{loop:false})),end=jointMatrices(m,sampleAnimation(m,name,duration,{loop:false}));
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(start.get(j.id).elements[i]-end.get(j.id).elements[i])<1e-8);
  const ys=m.vertices.map(v=>v.position[1]),fit=e.creatureDefinition.size[1]*46/(Math.max(...ys)-Math.min(...ys)),foot=m.joints.find(j=>j.name==='legLFoot');
  let planted;
  for(let i=0;i<=54;i++){
   const t=duration*i/90,mat=jointMatrices(m,sampleAnimation(m,name,t,{loop:false})).get(foot.id),worldZ=32*t+fit*mat.elements[14];
   if(planted===undefined)planted=worldZ;
   assert(Math.abs(worldZ-planted)<.1,`${name} stance slid ${worldZ-planted}px`);
  }
 }
});

test('Display attack anticipation plants feet, reaches at contact and keeps geometry above the floor',async()=>{
 const {skinVertices}=await import('../../src/model3d/ModelRig.js');
 for(const attack of e.creatureDefinition.attacks){
  const name='attack-'+attack.id,clip=m.animations.find(c=>c.id===name),wrist=m.joints.find(j=>j.name==='armLTip');
  const reachAt=t=>{
   const mat=jointMatrices(m,sampleAnimation(m,name,t,{loop:false})).get(wrist.id).elements;
   return mat[14];
  };
  assert(reachAt(attack.anticipation+attack.active*.5)>reachAt(attack.anticipation)+.15);
  for(let i=0;i<=120;i++){
   const t=clip.duration*i/120,pose=sampleAnimation(m,name,t,{loop:false}),matrices=jointMatrices(m,pose);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=-.001,`${name} penetrates floor at ${t}`);
   if(t<=attack.anticipation)for(const side of ['L','R']){
    const foot=m.joints.find(j=>j.name==='leg'+side+'Foot'),p=matrices.get(foot.id).elements;
    assert(Math.abs(p[13]-.08)<.002);assert(Math.abs(p[14]-.06)<.002);
   }
  }
 }
 assert(m.attackCollision.grab.length>=12);
 for(const shape of m.attackCollision.grab){assert(/Hand|Finger|Thumb/.test(m.joints.find(j=>j.id===shape.joint).name));}
});

test('Display grab requires animated wrist contact and cannot restrain through its torso',async()=>{
 const {creatureComponentRects}=await import('../../src/creatures/CreatureContacts.js');
 for(const touching of [false,true]){
  const owner=new Creature('display',100,100);owner.facing=1;owner.creatureState.phase='active';owner.creatureState.attack='grab';owner.attackClock=.85;
  owner.window={attack:'grab',remaining:.15,damage:1,range:65,hit:false};
  const contacts=creatureComponentRects(owner.inspectionModel,owner.getModelSceneVisual(),owner.inspectionModel.attackCollision.grab),wrist=contacts[0];
  const rect=touching?{x:wrist.x+wrist.w*.4,y:wrist.y+wrist.h*.4,w:1,h:1}:{x:owner.x-1,y:owner.y-1,w:1,h:1};
  let hits=0;const player={x:rect.x,y:rect.y,rect,takeDamage:()=>hits++};
  owner.update(0,player,{canSeePlayer:()=>true});
  assert.equal(hits,touching?1:0);assert.equal(!!player.creatureRestraint,touching);
  if(touching)assert.equal(player.creatureRestraint.contactJoint,wrist.joint);
 }
});

test('Display fingers close on a grab and retain an articulated inner frame after shell removal',()=>{
 const vertices=new Map(m.vertices.map(v=>[v.id,v]));
 for(const side of ['L','R']){
  const hand=m.joints.find(j=>j.name==='arm'+side+'Hand');assert(hand);
  for(const digit of ['Hand','Finger0','Finger1','Finger2','Finger3','Thumb']){
   const j=m.joints.find(j=>j.name==='arm'+side+digit);assert(j);
   const parts=m.faces.filter(f=>f.vertices.every(id=>vertices.get(id).weights.some(w=>w.joint===j.id)));
   assert(parts.some(f=>f.component==='exterior'));assert(parts.some(f=>f.component==='joints'));
   if(digit==='Hand')continue;
   assert.equal(j.parent,hand.id);assert.equal(j.rotationLimits.min[0],0);
   const open=sampleAnimation(m,'attack-grab',.7,{loop:false})[j.id],closed=sampleAnimation(m,'attack-grab',.95,{loop:false})[j.id],released=sampleAnimation(m,'attack-grab',1.9,{loop:false})[j.id];
   assert(closed.rotation[0]>open.rotation[0]+.05);assert(Math.abs(released.rotation[0])<1e-8);
  }
 }
});

test('Display falls onto the floor and holds an identical stationary defeated pose',async()=>{
 const {skinVertices}=await import('../../src/model3d/ModelRig.js');
 for(let i=0;i<=216;i++){
  const pose=sampleAnimation(m,'defeat',i/120,{loop:false}),ys=skinVertices(m,pose).map(v=>v.position[1]);
  assert(Math.min(...ys)>=-.002,`collapse penetrates floor at ${i/120}`);
 }
 const fallen=sampleAnimation(m,'defeat',1.8,{loop:false}),ys=skinVertices(m,fallen).map(v=>v.position[1]);
 assert(Math.max(...ys)<.65,'defeated mannequin must lie down');
 const end=jointMatrices(m,fallen);
 for(const t of [0,.5,1.4,2]){
  const held=jointMatrices(m,sampleAnimation(m,'post-defeat',t,{loop:false}));
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(held.get(j.id).elements[i]-end.get(j.id).elements[i])<1e-8);
 }
});

test('Explicit flamethrower and legacy fire damage both use fire resistance on Display exterior',()=>{
 for(const kind of ['fire','flamethrower','chainsaw']){
  const e=new Creature('display',0,0);e.contactComponents=[e.componentRects().find(r=>r.component==='exterior')];
  e.damage(1,kind);const exterior=e.creatureState.components.exterior;
  assert(Math.abs(exterior.health-(kind==='chainsaw'?3.95:3))<1e-8);
  assert.equal(exterior.heat,kind==='chainsaw'?0:1);
 }
});
