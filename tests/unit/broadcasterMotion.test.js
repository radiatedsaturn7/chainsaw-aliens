import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {moveCreature} from '../../src/creatures/RosterMotion.js';
const e=new Creature('broadcaster',0,0),m=e.inspectionModel;
test('Broadcaster sound attacks keep wheels planted and move diaphragms only during emission',()=>{
 for(const attack of e.creatureDefinition.attacks){
  const name='attack-'+attack.id,clip=m.animations.find(c=>c.id===name),end=attack.anticipation+attack.active;let excursion=0;
  for(let i=0;i<=240;i++){
   const time=clip.duration*i/240,pose=sampleAnimation(m,name,time,{loop:false}),matrices=jointMatrices(m,pose);
   for(const joint of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(joint.id).elements[13]-.18)<1e-8);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
   for(const side of ['L','R']){
    const cone=m.joints.find(j=>j.name==='diaphragm'+side),z=pose[cone.id].position[2]-cone.position[2];
    if(time<attack.anticipation-.01||time>end+.01)assert(Math.abs(z)<1e-8);else excursion=Math.max(excursion,Math.abs(z));
   }
  }
  assert(excursion>.01);assert.deepEqual(clip.events.map(e=>e.time),[attack.anticipation,end]);
 }
});
test('Broadcaster roller rotation follows accepted travel and is held across attack changes',()=>{
 const e=new Creature('broadcaster',0,0);e.facing=1;moveCreature(e,18,{});const angle=e.wheelAngle;assert(angle>0);
 const wheel=m.joints.find(j=>j.name==='wheelL0'),rotation=e.getModelSceneVisual().pose[wheel.id].rotation;
 e.creatureState.attack='sonic-pulse';assert.deepEqual(e.getModelSceneVisual().pose[wheel.id].rotation,rotation);
 moveCreature(e,10,{creaturePositionClear:()=>false});assert.equal(e.wheelAngle,angle);moveCreature(e,-18,{});assert(Math.abs(e.wheelAngle)<1e-8);
});

test('Broadcaster horn lips and reversing cone profiles do not bridge across their openings',()=>{
 const vertices=new Map(m.vertices.map(v=>[v.id,v]));
 for(const side of ['L','R']){
  const y=side==='L'?1.6:2,ids=new Set(m.joints.filter(j=>j.name==='speaker'+side||j.name==='diaphragm'+side).map(j=>j.id));
  const faces=m.faces.filter(f=>f.vertices.every(id=>vertices.get(id).weights.every(w=>ids.has(w.joint))));assert(faces.length>0);
  for(const f of faces){const ys=f.vertices.map(id=>vertices.get(id).position[1]-y);assert(!(Math.min(...ys)<-.1&&Math.max(...ys)>.1),'twisted ring bridges speaker mouth');}
 }
});

test('Failed Broadcaster speaker settles independently and stops its diaphragm while the other keeps emitting',async()=>{
 const {creatureDamagePose,tickCreatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const e=new Creature('broadcaster',0,0);e.creatureState.components['speaker-left'].failed=true;e.creatureState.components['speaker-left'].health=0;
 tickCreatureDamagePose(e,.1);assert(e.failurePoseWeights['speaker-left']>0&&e.failurePoseWeights['speaker-left']<1);
 for(let i=0;i<4;i++)tickCreatureDamagePose(e,.1);
 const time=1.11,base=sampleAnimation(m,'attack-sonic-pulse',time),pose=creatureDamagePose(m,'attack-sonic-pulse',time,e.failurePoseWeights);
 const left=m.joints.find(j=>j.name==='speakerL'),right=m.joints.find(j=>j.name==='speakerR'),cone=m.joints.find(j=>j.name==='diaphragmL'),liveCone=m.joints.find(j=>j.name==='diaphragmR');
 assert.notDeepEqual(pose[left.id].rotation,base[left.id].rotation);assert.deepEqual(pose[right.id],base[right.id]);assert.deepEqual(pose[cone.id].position,cone.position);assert.deepEqual(pose[liveCone.id],base[liveCone.id]);assert(Math.abs(pose[liveCone.id].position[2]-liveCone.position[2])>.005);
 const restored=new Creature('broadcaster',0,0,{saved:e.snapshot()});assert.equal(restored.failurePoseWeights['speaker-left'],1);
 const settled=creatureDamagePose(m,'idle',.3,restored.failurePoseWeights);assert.deepEqual(settled[left.id].rotation,pose[left.id].rotation);
 e.creatureState.components['speaker-left'].failed=false;for(let i=0;i<4;i++)tickCreatureDamagePose(e,.1);assert.equal(e.failurePoseWeights['speaker-left'],0);
});

test('Broadcaster speaker cable bases remain attached to the amplifier during speaker failure',async()=>{
 const {creatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const body=m.joints.find(j=>j.name==='body'),vertices=new Map(m.vertices.map(v=>[v.id,v]));
 const cables=new Set(m.faces.filter(f=>f.material==='rubber'&&['speaker-left','speaker-right'].includes(f.component)).flatMap(f=>f.vertices));
 const bases=[...cables].map(id=>vertices.get(id)).filter(v=>v.position[1]<.7);assert(bases.length>0);
 for(const v of bases)assert(v.weights.every(w=>w.joint===body.id));
 assert([...cables].some(id=>vertices.get(id).weights.length===2));
 const pose=creatureDamagePose(m,'idle',0,{'speaker-left':1,'speaker-right':1}),skinned=new Map(skinVertices(m,pose).map(v=>[v.id,v]));
 for(const v of bases)for(let i=0;i<3;i++)assert(Math.abs(skinned.get(v.id).position[i]-v.position[i])<1e-8);
});

test('Broadcaster amplifier shutdown holds the failed speakers without moving grounded wheels',async()=>{
 const {creatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const failed=creatureDamagePose(m,'idle',0,{'speaker-left':1,'speaker-right':1}),before=jointMatrices(m,failed);
 for(const name of ['defeat','post-defeat'])for(const time of [0,.15,.6,1.2,1.8]){
  const pose=sampleAnimation(m,name,time,{loop:false}),matrices=jointMatrices(m,pose);
  assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(matrices.get(j.id).elements[i]-before.get(j.id).elements[i])<1e-8);
 }
});

test('Broadcaster vocal tissue strains and sounds without detaching either anchor, and silences on bank failure',async()=>{
 const {creatureDamagePose}=await import('../../src/creatures/CreatureDamagePose.js');
 const vocal=m.joints.find(j=>j.name==='vocalFold'),body=m.joints.find(j=>j.name==='body');
 // Surface identity survives packing flesh into the shared material atlas.
 const ids=new Set(m.faces.filter(f=>f.surface==='skin').flatMap(f=>f.vertices));
 const tissue=m.vertices.filter(v=>ids.has(v.id));
 const anchored=tissue.filter(v=>v.weights.every(w=>w.joint===body.id));
 assert(anchored.length>20);assert(tissue.some(v=>v.weights.some(w=>w.joint===vocal.id)));
 for(const attack of e.creatureDefinition.attacks){
  const name='attack-'+attack.id,time=attack.anticipation+attack.active*.5,pose=sampleAnimation(m,name,time,{loop:false});
  assert(pose[vocal.id].position[2]-vocal.position[2]>.02);
  const skinned=new Map(skinVertices(m,pose).map(v=>[v.id,v]));
  for(const v of anchored)for(let i=0;i<3;i++)assert(Math.abs(skinned.get(v.id).position[i]-v.position[i])<1e-8);
  const single=creatureDamagePose(m,name,time,{'speaker-left':1});assert.deepEqual(single[vocal.id],pose[vocal.id]);
  const silent=creatureDamagePose(m,name,time,{'speaker-left':1,'speaker-right':1});assert.deepEqual(silent[vocal.id].position,vocal.position);
  for(const t of [0,attack.anticipation+attack.active,m.animations.find(c=>c.id===name).duration])assert(Math.abs(sampleAnimation(m,name,t,{loop:false})[vocal.id].position[2]-vocal.position[2])<1e-8);
 }
});
