import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
import {launchCreatureScrap} from '../../src/creatures/CreatureRanged.js';
const e=new Creature('assembler',0,0),m=e.inspectionModel;
test('Assembler arms articulate during attacks while chassis and wheels remain grounded',()=>{
 for(const attack of e.creatureDefinition.attacks){
  const name='attack-'+attack.id,clip=m.animations.find(c=>c.id===name);let moving=false;
  for(let i=0;i<=120;i++){
   const pose=sampleAnimation(m,name,clip.duration*i/120,{loop:false}),matrices=jointMatrices(m,pose);
   for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-.22)<1e-8);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
   moving ||= Math.abs(pose[m.joints.find(j=>j.name==='fabricatorR').id].rotation[0])>.05;
  }
  assert(moving);assert.deepEqual(clip.events.map(event=>event.time),[attack.anticipation,attack.anticipation+attack.active]);
 }
 assert.equal(m.attackCollision['arm-strike'].length,2);assert(m.attackCollision['arm-strike'].every(s=>s.size.every(n=>n<=.24)));
 assert(m.attackCollision['arm-strike'].every(shape=>m.joints.find(j=>j.id===shape.joint).name.endsWith('Tip')));
});
test('Assembler scrap launches from the animated right tool socket in either facing',()=>{
 for(const facing of [-1,1]){
  e.facing=facing;e.creatureState.attack='launch-scrap';e.creatureState.phase='active';e.attackClock=1;
  const socket=creatureSocketPoint(m,e.getModelSceneVisual(),m.interactionSockets['scrap-launcher']);let fired;
  launchCreatureScrap(e,{attack:'launch-scrap',range:220,damage:1},{x:200*facing,y:0},{spawnProjectile:(...args)=>fired=args});
  assert(fired);assert(Math.abs(fired[0]-socket.x-facing*6)<1e-8);assert(Math.abs(fired[1]-socket.y)<1e-8);assert.equal(Math.sign(fired[2]),facing);
 }
});

test('Assembler melee connects at a tool prong and misses when Rob only touches its shoulder',async()=>{
 const {creatureComponentRects}=await import('../../src/creatures/CreatureContacts.js');
 for(const target of ['tool','shoulder']){
  const owner=new Creature('assembler',100,100);owner.facing=1;owner.creatureState.phase='active';owner.creatureState.attack='arm-strike';owner.attackClock=1;
  owner.window={attack:'arm-strike',remaining:.1,damage:1,range:110,hit:false};
  const shapes=target==='tool'?m.attackCollision['arm-strike']:m.collision.shapes.filter(s=>m.joints.find(j=>j.id===s.joint).name==='fabricatorL');
  const b=creatureComponentRects(m,owner.getModelSceneVisual(),shapes)[0],rect={x:b.x+b.w*.5,y:b.y+b.h*.5,w:1,h:1};let hits=0;
  owner.update(0,{x:rect.x,y:rect.y,rect,takeDamage:()=>hits++},{canSeePlayer:()=>true});assert.equal(hits,target==='tool'?1:0);
 }
});

test('Assembler failed arm lowers independently, stays still and restores its saved failure',async()=>{
 const {creatureDamagePose,tickCreatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const owner=new Creature('assembler',0,0);owner.contactComponents=[owner.componentRects().find(r=>r.component==='arm-left')];owner.damage(100,'chainsaw');
 tickCreatureDamagePose(owner,.1);assert(owner.failurePoseWeights['arm-left']>0&&owner.failurePoseWeights['arm-left']<1);for(let i=0;i<3;i++)tickCreatureDamagePose(owner,.1);
 const time=1,base=sampleAnimation(m,'attack-arm-strike',time),pose=creatureDamagePose(m,'attack-arm-strike',time,owner.failurePoseWeights);
 const left=m.joints.find(j=>j.name==='fabricatorLTip'),right=m.joints.find(j=>j.name==='fabricatorRTip');
 assert.notDeepEqual(pose[left.id],base[left.id]);assert.deepEqual(pose[right.id],base[right.id]);
 const toolIds=new Set(m.vertices.filter(v=>v.position[1]<1.5&&v.position[2]>.7&&v.weights.some(w=>w.joint===left.id)).map(v=>v.id)),height=p=>Math.min(...skinVertices(m,p).filter(v=>toolIds.has(v.id)).map(v=>v.position[1]));assert(toolIds.size>0);assert(height(pose)<height(base)-.1);
 const other=creatureDamagePose(m,'attack-arm-strike',.5,owner.failurePoseWeights);assert.deepEqual(other[left.id].rotation,pose[left.id].rotation);
 const restored=new Creature('assembler',0,0,{saved:owner.snapshot()});assert.equal(restored.failurePoseWeights['arm-left'],1);
});
test('Assembler shutdown matches disabled arms and leaves the wheel base grounded',async()=>{
 const {creatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const failed=creatureDamagePose(m,'idle',0,{'arm-left':1,'arm-right':1}),before=jointMatrices(m,failed);
 for(const name of ['defeat','post-defeat'])for(const time of [0,.5,1.8]){
  const pose=sampleAnimation(m,name,time,{loop:false}),matrices=jointMatrices(m,pose);assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(matrices.get(j.id).elements[i]-before.get(j.id).elements[i])<1e-8);
 }
});

test('Assembler shutdown tools settle outside the chassis sides instead of folding inside it',()=>{
 const skin=skinVertices(m,sampleAnimation(m,'defeat',1.8,{loop:false})),byId=new Map(skin.map(v=>[v.id,v]));
 for(const side of ['L','R']){
  const joint=m.joints.find(j=>j.name==='fabricator'+side+'Tip'),tools=m.vertices.filter(v=>v.position[1]<1.4&&v.position[2]>.8&&v.weights.some(w=>w.joint===joint.id));assert(tools.length>0);
  for(const v of tools)assert(Math.abs(byId.get(v.id).position[0])>.58,'lowered prong intersects body side');
 }
});

test('Assembler grasping fingers articulate during work and settle after arm failure',async()=>{
 const {creatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const e=new Creature('assembler',0,0),model=e.inspectionModel,grips=model.joints.filter(j=>j.name.startsWith('gripL'));assert.equal(grips.length,3);
 const attack=e.creatureDefinition.attacks.find(a=>a.id==='assemble'),time=attack.anticipation+.13;
 const idle=sampleAnimation(model,'idle',0),working=sampleAnimation(model,'attack-assemble',time,{loop:false}),failed=creatureDamagePose(model,'attack-assemble',time,{'arm-left':1});
 for(const grip of grips){assert.notDeepEqual(working[grip.id].rotation,idle[grip.id].rotation);assert.deepEqual(failed[grip.id].rotation,[0,0,0,1]);}
 const end=sampleAnimation(model,'attack-assemble',model.animations.find(c=>c.id==='attack-assemble').duration,{loop:false});
 for(const grip of grips)for(let i=0;i<4;i++)assert(Math.abs(end[grip.id].rotation[i]-idle[grip.id].rotation[i])<1e-8);
});

test('Assembler chamber opens during fabrication and stays exposed only after both arms fail',async()=>{
 const {creatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const e=new Creature('assembler',0,0),model=e.inspectionModel,doors=model.joints.filter(j=>j.name.startsWith('chamberDoor'));assert.equal(doors.length,2);
 const work=sampleAnimation(model,'attack-assemble',1.5,{loop:false}),closed=sampleAnimation(model,'idle',0);
 const one=creatureDamagePose(model,'idle',0,{'arm-left':1}),both=creatureDamagePose(model,'idle',0,{'arm-left':1,'arm-right':1});
 for(const door of doors){
  const sign=door.name.endsWith('L')?-1:1;
  assert(Math.abs(work[door.id].position[0]-door.position[0]-sign*.30)<1e-8);
  assert.deepEqual(one[door.id].position,closed[door.id].position);
  assert(Math.abs(both[door.id].position[0]-door.position[0]-sign*.30)<1e-8);
 }
 const end=sampleAnimation(model,'attack-assemble',model.animations.find(c=>c.id==='attack-assemble').duration,{loop:false});for(const door of doors)assert.deepEqual(end[door.id].position,closed[door.id].position);
});

test('interrupted fabrication closes chamber continuously and complete arm failure holds it open',async()=>{
 const {tickAssemblerChamber}=await import('../../src/creatures/AssemblerChamberPose.js');
 const e=new Creature('assembler',0,0);e.creatureState.attack='assemble';e.creatureState.phase='active';e.attackClock=1.6;
 const before=e.getModelSceneVisual().pose,door=e.inspectionModel.joints.find(j=>j.name==='chamberDoorL');
 e.contactComponents=[e.componentRects().find(r=>r.component==='arm-left')];e.damage(100,'chainsaw');assert.equal(e.creatureState.attack,null);
 assert.deepEqual(e.getModelSceneVisual().pose[door.id].position,before[door.id].position);
 tickAssemblerChamber(e,1/60);const first=e.getModelSceneVisual().pose[door.id].position[0];assert(first>before[door.id].position[0]&&first<door.position[0]);
 for(let i=0;i<30;i++)tickAssemblerChamber(e,1/60);assert.equal(e.getModelSceneVisual().pose[door.id].position[0],door.position[0]);
 e.creatureState.components['arm-right'].failed=true;e.creatureState.components['arm-right'].health=0;
 for(let i=0;i<30;i++)tickAssemblerChamber(e,1/60);assert.equal(e.getModelSceneVisual().pose[door.id].position[0],door.position[0]-.30);
 const restored=new Creature('assembler',0,0,{saved:e.snapshot()});assert.deepEqual(restored.getModelSceneVisual().pose[door.id].position,e.getModelSceneVisual().pose[door.id].position);
});
