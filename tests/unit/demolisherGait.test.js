import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {demolisherFootTarget} from '../../src/creatures/DemolisherGait.js';import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';import CreatureEntity from '../../src/creatures/CreatureEntity.js';
const m=creatureInspectionModel('demolisher'),bounds=new T.Box3();for(const v of m.vertices)bounds.expandByPoint(new T.Vector3(...v.position));const size=bounds.getSize(new T.Vector3()),definition=creatureDefinition('demolisher'),projectedScale=Math.min(definition.size[0]*46/size.z,definition.size[1]*46/size.y)*Math.cos(.25);
const foot=(clip,side,time)=>new T.Vector3().setFromMatrixPosition(jointMatrices(m,sampleAnimation(m,clip,time,{loop:false})).get(m.joints.find(j=>j.name==='sole'+side).id));
test('healthy and damaged walk loops close and keep feet above the floor',()=>{
 for(const name of ['locomotion','damaged-left-locomotion','damaged-right-locomotion']){
  const duration=m.animations.find(c=>c.id===name).duration;
  for(const side of ['L','R']){assert(foot(name,side,0).distanceTo(foot(name,side,duration))<1e-6);for(let t=0;t<duration;t+=1/144)assert(foot(name,side,t).y>=.27);}
 }
});
test('stance moves backward at travel speed while the lifted foot returns forward',()=>{
 for(const failed of [null,'L','R'])for(const side of ['L','R']){
  const duration=failed?2.4:2,speed=24/projectedScale*(failed?.675:1),name=failed?'damaged-'+(failed==='L'?'left':'right')+'-locomotion':'locomotion';
  const start=side==='L'?.2:duration*.5+.2,a=foot(name,side,start),b=foot(name,side,start+.1);
  assert(Math.abs((b.z-a.z)+speed*.1)<.003);assert(Math.abs(a.y-.28)<.005);
  const duty=failed===side?.83:.65,offset=side==='L'?0:duration*.5,t=offset+duration*(duty+(1-duty)*.5),target=demolisherFootTarget(t,side,failed);
  assert(!target.planted);assert(target.y>.30);
 }
});
test('each broken actuator selects its own limp and lowers that foot clearance',()=>{
 for(const failed of ['L','R']){
  const name='damaged-'+(failed==='L'?'left':'right')+'-locomotion',peak=side=>{let max=0;for(let t=0;t<2.4;t+=.02)max=Math.max(max,foot(name,side,t).y);return max;};
  assert(peak(failed)<.33);assert(peak(failed==='L'?'R':'L')>.45);
  const e=new CreatureEntity('demolisher',100,100);e.moving=true;e.creatureState.phase='idle';e.creatureState.components[failed==='L'?'left-actuator':'right-actuator'].failed=true;assert.equal(e.getModelSceneVisual().model.clip,name);
 }
});

test('Demolisher walking uses collision-checked movement and stops its gait at a wall',()=>{
 const e=new CreatureEntity('demolisher',0,0);e.creatureState.phase='idle';const p={x:500,y:0};
 e.update(.2,p,{canSeePlayer:()=>true,creaturePositionClear:()=>true});assert.equal(e.x,0,'outside vision range');p.x=350;
 e.update(.2,p,{canSeePlayer:()=>true,creaturePositionClear:(_e,x)=>x<2});assert.equal(e.x,0);assert(!e.moving);
 e.update(.2,p,{canSeePlayer:()=>true,creaturePositionClear:()=>true});assert(e.x>0);assert(e.moving);
});

test('Demolisher gait phase follows partial accepted travel and pauses at a blocked step',()=>{
 const e=new CreatureEntity('demolisher',100,200),p={x:440,y:200};e.facing=1;e.creatureState.phase='idle';
 e.animationClock=200;
 e.update(.25,p,{canSeePlayer:()=>true,creaturePositionClear:(_e,x)=>x<=104});
 assert.equal(e.x,103);assert(e.moving);assert(Math.abs(e.getModelSceneVisual().time-3/24)<1e-9);
 const phase=e.demolisherGaitCycle;
 e.update(.25,p,{canSeePlayer:()=>true,creaturePositionClear:()=>false});assert.equal(e.demolisherGaitCycle,phase);assert(!e.moving);
 e.creatureState.components['left-actuator'].failed=true;
 e.update(.1,p,{canSeePlayer:()=>true,creaturePositionClear:()=>true});
 assert(e.moving);assert(Math.abs(e.demolisherGaitCycle-phase-.1/2.4)<1e-9);
 assert.equal(e.getModelSceneVisual().model.clip,'damaged-left-locomotion');
});
test('support feet cancel rendered forward travel for healthy and damaged strides',async()=>{
 const {creatureSocketPoint}=await import('../../src/creatures/CreatureContacts.js');
 for(const from of [-1,1])for(const failed of [null,'L','R']){
  const e=new CreatureEntity('demolisher',300,200);e.facing=from;e.moving=true;e.creatureState.phase='idle';
  if(failed)e.creatureState.components[failed==='L'?'left-actuator':'right-actuator'].failed=true;
  const duration=failed?2.4:2,speed=24*(failed?.675:1),sole=m.joints.find(j=>j.name==='soleL');
  e.demolisherGaitCycle=.2/duration;const a=creatureSocketPoint(m,e.getModelSceneVisual(),{joint:sole.id,position:[0,0,0]});
  e.x+=from*speed*.1;e.demolisherGaitCycle=.3/duration;const b=creatureSocketPoint(m,e.getModelSceneVisual(),{joint:sole.id,position:[0,0,0]});
  assert(Math.hypot(a.x-b.x,a.y-b.y)<.15,`support drift ${from}/${failed}`);
 }
});
