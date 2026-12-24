import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';import {watcherFootTarget} from '../../src/creatures/WatcherGait.js';import Creature from '../../src/creatures/CreatureEntity.js';import {tickWatcherMotion} from '../../src/creatures/WatcherMotion.js';
const m=creatureInspectionModel('watcher'),bounds=new T.Box3();for(const v of m.vertices)bounds.expandByPoint(new T.Vector3(...v.position));const size=bounds.getSize(new T.Vector3()),fit=Math.min(1.8*46/size.z,.85*46/size.y),speed=34/fit;
test('ceiling tripod gait retains support and reaches targets with level pads',()=>{
 for(let t=0;t<1;t+=1/120){let support=0;const mat=jointMatrices(m,sampleAnimation(m,'locomotion',t));for(const side of ['L','R'])for(let n=0;n<3;n++){
  const target=watcherFootTarget(t,side,n,speed),j=m.joints.find(j=>j.name==='pad'+side+n),p=new T.Vector3().setFromMatrixPosition(mat.get(j.id));
  assert(p.distanceTo(new T.Vector3(...target.position))<.002);assert(p.y>=.298);if(target.planted)support++;
  assert(new T.Quaternion().setFromRotationMatrix(mat.get(j.id)).angleTo(new T.Quaternion())<.035);
 }assert(support>=3);}
});
test('ceiling gait closes and its grounded stance cancels forward world travel',()=>{
 for(const side of ['L','R'])for(let n=0;n<3;n++){
  const j=m.joints.find(j=>j.name==='pad'+side+n),pos=t=>new T.Vector3().setFromMatrixPosition(jointMatrices(m,sampleAnimation(m,'locomotion',t,{loop:false})).get(j.id));assert(pos(0).distanceTo(pos(1))<1e-6);
  const start=(n+(side==='L'?0:1))%2?.6:.1;assert(Math.abs((pos(start+.02).z-pos(start).z)*fit+34*.02)<.02);
 }
});
test('heat-release tuck follows mount rotation and stops ceiling locomotion',()=>{
 const e=new Creature('watcher',150,100,{ceilingPath:{minX:100,maxX:200,y:80}});e.moving=true;e.creatureState.posture='grounded';tickWatcherMotion(e,.2,{x:300,y:200});
 const v=e.getModelSceneVisual();assert(!e.moving);assert.equal(v.model.clip,'overheated');assert.equal(v.time,.2);
 const pose=sampleAnimation(m,'overheated',.2),j=m.joints.find(j=>j.name==='socketL0');assert(new T.Quaternion(...pose[j.id].rotation).angleTo(new T.Quaternion())>.4);
 tickWatcherMotion(e,.2,{x:300,y:200});assert.notEqual(e.getModelSceneVisual().model.clip,'overheated');
});

test('runtime ceiling gait advances only by accepted travel, including a partial blocked step',()=>{
 const e=new Creature('watcher',150,100,{ceilingPath:{minX:100,maxX:500,y:80}}),p={x:600,y:250};
 e.animationClock=27;
 tickWatcherMotion(e,.25,p,{creaturePositionClear:(_e,x)=>x<156});
 assert.equal(e.x,154.25);assert(e.moving);
 assert.equal(e.getModelSceneVisual().time,4.25/34);
 const phase=e.watcherMotion.travel;
 tickWatcherMotion(e,.1,p,{creaturePositionClear:()=>false});
 assert(!e.moving);assert.equal(e.watcherMotion.travel,phase);
 e.animationClock=900;
 tickWatcherMotion(e,.1,p);
 assert(e.moving);assert(Math.abs(e.getModelSceneVisual().time-(4.25+3.4)/34)<1e-9);
 // Traversal in either direction advances the same physically facing gait.
 tickWatcherMotion(e,.1,{x:0,y:250});
 assert.equal(e.facing,-1);assert(Math.abs(e.getModelSceneVisual().time-(4.25+6.8)/34)<1e-9);
});
