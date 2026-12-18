import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import Creature from '../../src/creatures/CreatureEntity.js';import {humanoidCreatureTurnTargets,humanoidCreatureTurnStep} from '../../src/creatures/HumanoidCreatureTurn.js';import {leggedTurnCenterShift} from '../../src/creatures/ExcavatorTurn.js';import {jointMatrices} from '../../src/model3d/ModelRig.js';import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
for(const id of ['scroller','display'])for(const from of [-1,1])test(`${id} turn ${from} maintains foot support, separated ankles and valid knees`,()=>{
 const e=new Creature(id,300,200);e.facing=from;e.creatureState.phase='idle';const delta=-from*Math.PI;
 for(let step=0;step<7;step++){
  let previous;
  for(const fraction of [.1,.3,.5,.7,.9]){
   const progress=.1+.8*(step+fraction)/7;e.pivotTurn={from,to:-from,progress,angle:humanoidCreatureTurnStep(progress,delta).angle};e.x=300+leggedTurnCenterShift(e,e.pivotTurn.angle);
   const v=e.getModelSceneVisual(),mat=jointMatrices(e.inspectionModel,v.pose),targets=humanoidCreatureTurnTargets(e,progress,delta),positions=[];
   for(const f of targets){
    const actual=new T.Vector3().setFromMatrixPosition(mat.get(f.foot.id));positions.push(actual);assert(actual.distanceTo(f.position)<.001);
    const knee=e.inspectionModel.joints.find(j=>j.name==='leg'+f.side+'Tip'),q=v.pose[knee.id].rotation,angle=2*Math.atan2(q[0],q[3]);assert(angle>=-1e-9&&angle<=1.8);
    const ankle=new T.Euler().setFromQuaternion(new T.Quaternion().fromArray(v.pose[f.foot.id].rotation));assert(Math.abs(ankle.x)<=1.4&&Math.abs(ankle.y)<=.35&&Math.abs(ankle.z)<=.35);
    if(!f.planted)continue;const p=creatureSocketPoint(e.inspectionModel,v,{joint:f.foot.id,position:[0,0,0]});if(previous)assert(Math.hypot(p.x-previous.x,p.y-previous.y)<.03);previous=p;
   }
   assert(positions[0].distanceTo(positions[1])>.14);
   const leg=side=>['leg'+side,'leg'+side+'Tip','leg'+side+'Foot'].map(name=>new T.Vector3().setFromMatrixPosition(mat.get(e.inspectionModel.joints.find(j=>j.name===name).id))),left=leg('L'),right=leg('R');
   // Twenty intervals bound sampling error to less than .02 model units;
   // .20 center clearance keeps the .085-radius thigh envelopes apart.
   for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let u=0;u<=20;u++)for(let w=0;w<=20;w++)assert(left[a].clone().lerp(left[a+1],u/20).distanceTo(right[b].clone().lerp(right[b+1],w/20))>.20,'leg envelopes overlap');
  }
 }
});
test('Display finishes activation without turning; an idle turn blocks attacks until complete',()=>{
 const e=new Creature('display',300,200),p={x:100,y:200},context={canSeePlayer:()=>true,creaturePositionClear:()=>true};e.facing=1;
 e.update(1/60,p,context);assert.equal(e.creatureState.phase,'dormant');assert.equal(e.facing,1);assert(!e.pivotTurn);
 e.disturbance=1;e.update(1/60,p,context);assert.equal(e.creatureState.phase,'activation');e.update(1/60,p,context);assert.equal(e.facing,1);assert(!e.pivotTurn);
 e.creatureState.phase='idle';let started=false;
 for(let i=0;i<125;i++){e.update(1/60,p,context);assert.equal(e.creatureState.attack,null);if(e.pivotTurn)started=true;else if(started)break;}
 assert(started);assert.equal(e.facing,-1);
});
