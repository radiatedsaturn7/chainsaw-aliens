import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {beginCreatureContactReaction,tickCreatureContactReaction,creatureContactReactionPose} from '../../src/creatures/CreatureContactReaction.js';
import {clampJointRotation,sampleAnimation} from '../../src/model3d/ModelRig.js';
function contact(e,component){return e.componentRects().find(r=>r.component===component);}
test('real damaging Caretaker contact reacts locally without resetting attack timing',()=>{
 const e=new Creature('caretaker',100,100),r=contact(e,'treatment-arm');e.creatureState.phase='anticipation';e.creatureState.attack='arm-sweep';e.creatureState.phaseTime=.3;e.attackClock=.3;
 e.contactComponents=[r];e.lastPlayer={x:r.x,y:r.y};e.damage(1);assert.equal(e.contactReactions.length,1);tickCreatureContactReaction(e,.06);
 const base=sampleAnimation(e.inspectionModel,'attack-arm-sweep',.3),pose=creatureContactReactionPose(e,'attack-arm-sweep',.3,base);
 const joint=e.inspectionModel.joints.find(j=>j.id===r.joint);assert(new T.Quaternion().fromArray(pose[r.joint].rotation).angleTo(new T.Quaternion().fromArray(base[r.joint]?.rotation||joint.rotation))>.005);
 assert(pose[r.joint].rotation.every((v,i)=>Math.abs(v-clampJointRotation(pose[r.joint].rotation,joint.rotationLimits,joint.name)[i])<1e-12));
 for(const [id,value]of Object.entries(base))if(id!==r.joint)assert.deepEqual(pose[id],value);
 assert.equal(e.creatureState.phaseTime,.3);assert.equal(e.attackClock,.3);assert.equal(e.creatureState.attack,'arm-sweep');
 tickCreatureContactReaction(e,.4);assert.equal(e.contactReactions.length,0);assert.equal(creatureContactReactionPose(e,'idle',0,base),base);
});
test('repeated contact completes its recoil instead of resetting every damage tick',()=>{
 const e=new Creature('caretaker',0,0),r=contact(e,'treatment-arm');
 assert(beginCreatureContactReaction(e,{damage:.75},'chainsaw',r));tickCreatureContactReaction(e,.1);
 assert(!beginCreatureContactReaction(e,{damage:.75},'chainsaw',r));assert.equal(e.contactReactions[0].time,.1);
 tickCreatureContactReaction(e,.13);assert(beginCreatureContactReaction(e,{damage:.75},'chainsaw',r));assert.equal(e.contactReactions.length,1);
});
test('heavy and flame contacts have distinct strength and motion, failures retain ownership',()=>{
 const e=new Creature('caretaker',0,0),r=contact(e,'treatment-arm');
 beginCreatureContactReaction(e,{damage:.75},'chainsaw',r);const light=e.contactReactions[0].amplitude;e.contactReactions=[];
 beginCreatureContactReaction(e,{damage:1.5},'chainsaw',r);assert(e.contactReactions[0].heavy);assert(e.contactReactions[0].amplitude>light);e.contactReactions=[];
 beginCreatureContactReaction(e,{damage:.2},'flamethrower',r);assert(e.contactReactions[0].amplitude<light);
 e.creatureState.components['treatment-arm'].failed=true;tickCreatureContactReaction(e,.01);assert.equal(e.contactReactions.length,0);
 for(const result of [{damage:0},{damage:.75,failed:true}])assert(!beginCreatureContactReaction(e,result,'chainsaw',r));
 e.dead=true;assert(!beginCreatureContactReaction(e,{damage:1},'chainsaw',r));
});
test('support joints and their parent chassis cannot displace planted feet',()=>{
 const e=new Creature('excavator',0,0);
 for(const joint of e.inspectionModel.joints.filter(j=>/^(root|body|strut)/.test(j.name)))assert(!beginCreatureContactReaction(e,{damage:1},'chainsaw',{joint:joint.id,component:'drive'}),joint.name);
 assert(beginCreatureContactReaction(e,{damage:1},'chainsaw',contact(e,'digging-arm')));
});
test('Conduit keeps its specialized segment-contact animation',()=>{
 const e=new Creature('conduit',0,0);assert(!beginCreatureContactReaction(e,{damage:1},'chainsaw',e.componentRects()[0]));
});

test('every physical roster rig has a reacting articulated surface or its specialized Conduit response',async()=>{
 const {CREATURE_CATALOG}=await import('../../src/creatures/CreatureCatalog.js');
 for(const d of Object.values(CREATURE_CATALOG)){
  if(!d.physical||d.id==='conduit')continue;
  const e=new Creature(d.id,0,100);let changed=false;
  for(const r of e.componentRects()){
   e.contactReactions=[];if(!beginCreatureContactReaction(e,{damage:.75},'chainsaw',r))continue;
   tickCreatureContactReaction(e,.06);const base=sampleAnimation(e.inspectionModel,'idle',0),pose=creatureContactReactionPose(e,'idle',0,base),joint=e.inspectionModel.joints.find(j=>j.id===r.joint);
   assert(pose[r.joint].rotation.every(Number.isFinite),d.id);
   const angle=new T.Quaternion().fromArray(pose[r.joint].rotation).angleTo(new T.Quaternion().fromArray(base[r.joint]?.rotation||joint.rotation));
   changed||=angle>.001;
  }
  assert(changed,d.id+' must visibly react on at least one non-support surface');
 }
});
