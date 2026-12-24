import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,skinVertices,jointMatrices} from '../../src/model3d/ModelRig.js';
test('Demolisher collapse stays above the floor and inside hinge limits at every LOD',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('demolisher',lod),railIds=new Set(m.vertices.filter(v=>v.position[1]<.021).map(v=>v.id));
  for(let i=0;i<=108;i++){
   const pose=sampleAnimation(m,'defeat',i/60,{loop:false}),vertices=skinVertices(m,pose);
   assert(Math.min(...vertices.map(v=>v.position[1]))>=.015,`LOD${lod} frame${i}`);
   for(const p of vertices.filter(v=>railIds.has(v.id)))assert(Math.abs(p.position[1]-.02)<.003);
   for(const j of m.joints.filter(j=>/^(drive|actuator|sole)/.test(j.name))){const x=new T.Euler().setFromQuaternion(new T.Quaternion().fromArray(pose[j.id].rotation)).x;assert(x>=j.rotationLimits.min[0]-1e-6&&x<=j.rotationLimits.max[0]+1e-6,j.name+' '+x);}
  }
  const end=jointMatrices(m,sampleAnimation(m,'defeat',1.8,{loop:false})),rest=jointMatrices(m,sampleAnimation(m,'post-defeat',1));
  for(const j of m.joints)assert.deepEqual(end.get(j.id).elements,rest.get(j.id).elements);
 }
});
test('grounded Demolisher plays collapse instead of snapping, and restored collapse stays settled',()=>{
 const e=new Creature('demolisher',0,0),s=e.creatureState;
 s.phase='recovery';for(const componentId of ['left-actuator','right-actuator'])applyCreatureHit(s,{weapon:'chainsaw',componentId,power:100});assert.equal(s.posture,'grounded');
 assert.equal(e.getModelSceneVisual().time,0);e.update(.1,{x:1000,y:0},{});assert.equal(e.getModelSceneVisual().time,.1);
 e.damage(100);assert(e.dead);e.updateDeath(.1);assert.equal(e.getModelSceneVisual().time,.2);
 const restored=new Creature('demolisher',0,0,{saved:e.snapshot()});assert.equal(restored.getModelSceneVisual().time,1.8);
});

test('actuator failure captures the live pose and blends without foot penetration or a repeated start',async()=>{
 const {beginDemolisherCollapse,demolisherCollapsePose}=await import('../../src/creatures/DemolisherCollapsePose.js');
 const e=new Creature('demolisher',0,0),m=e.inspectionModel;
 for(const clip of ['locomotion','damaged-left-locomotion','attack-ball-sweep','attack-overhead-impact','attack-pendulum','attack-stomp'])for(const time of [.47,m.animations.find(a=>a.id===clip).duration*.7]){
  assert(m.animations.some(a=>a.id===clip),clip);
  const initial=sampleAnimation(m,clip,time),visual={pose:initial,model:{clip},time};
  e.demolisherCollapseStart=null;e.creatureState.posture='grounded';beginDemolisherCollapse(e,visual);
  const first=demolisherCollapsePose(e,sampleAnimation(m,'defeat',0));
  for(const j of m.joints.filter(j=>!j.name.startsWith('coreDoor')))assert.deepEqual(first[j.id].rotation,(initial[j.id]||j).rotation,clip+' '+j.name);
  for(let frame=0;frame<=54;frame++){
   e.demolisherCollapseTime=frame/60;const pose=demolisherCollapsePose(e,sampleAnimation(m,'defeat',frame/60));
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=-.001,clip+' frame '+frame);
  }
  const saved=e.demolisherCollapseStart;beginDemolisherCollapse(e,{...visual,pose:{}});assert.equal(e.demolisherCollapseStart,saved);assert.equal(e.demolisherCollapseTime,.9);
  e.creatureState.posture='standing';beginDemolisherCollapse(e,visual);assert.equal(e.demolisherCollapseStart,null);
  e.creatureState.posture='grounded';beginDemolisherCollapse(e,visual);assert.equal(e.demolisherCollapseTime,0);
 }
 // Actual contact path captures the source pose before component state cancels it.
 const live=new Creature('demolisher',0,0);live.creatureState.phase='recovery';live.animationClock=.47;
 for(const component of ['left-actuator','right-actuator']){live.contactComponents=[{component,x:0,y:0,w:1,h:1}];live.damage(100);}
 assert(live.demolisherCollapseStart);assert.equal(live.demolisherCollapseTime,0);assert.equal(live.creatureState.posture,'grounded');
});
