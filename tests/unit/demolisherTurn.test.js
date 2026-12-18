import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {demolisherTurnTargets,demolisherTurnStep} from '../../src/creatures/DemolisherTurn.js';
import {leggedTurnCenterShift} from '../../src/creatures/ExcavatorTurn.js';
import {jointMatrices} from '../../src/model3d/ModelRig.js';
import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
for(const failed of [null,'L','R'])for(const from of [-1,1])test(`Demolisher turn support and knee limits ${from}/${failed}`,()=>{
 const e=new Creature('demolisher',300,200);e.facing=from;
 if(failed)e.creatureState.components[failed==='L'?'left-actuator':'right-actuator'].failed=true;
 const delta=-from*Math.PI;
 for(let step=0;step<13;step++){
  let previous;
  for(const fraction of [.15,.5,.85]){
   const progress=.1+.8*(step+fraction)/13;e.pivotTurn={from,to:-from,progress,angle:demolisherTurnStep(progress,delta).angle};e.x=300+leggedTurnCenterShift(e,e.pivotTurn.angle);
   const v=e.getModelSceneVisual(),mat=jointMatrices(e.inspectionModel,v.pose),targets=demolisherTurnTargets(e,progress,delta);assert.equal(targets.filter(f=>f.planted).length,1);
   for(const f of targets){
    const actual=new T.Vector3().setFromMatrixPosition(mat.get(f.foot.id));assert(actual.distanceTo(f.position)<.001);
    const knee=e.inspectionModel.joints.find(j=>j.name==='actuator'+f.side),rotation=v.pose[knee.id].rotation,angle=2*Math.atan2(rotation[0],rotation[3]);assert(angle<=1e-9&&angle>=-2.35);
    if(!f.planted)continue;const p=creatureSocketPoint(e.inspectionModel,v,{joint:f.foot.id,position:[0,0,0]});if(previous)assert(Math.hypot(p.x-previous.x,p.y-previous.y)<.03);previous=p;
   }
  }
 }
});
test('Demolisher turns before attacking, slows after actuator failure and stops after both fail',()=>{
 const e=new Creature('demolisher',300,200),p={x:100,y:200},clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};e.facing=1;e.creatureState.phase='idle';
 e.update(1/60,p,{...clear,creaturePositionClear:()=>false});assert.equal(e.pivotTurn.progress,0);
 e.update(1/60,p,clear);const initial=e.pivotTurn.progress;e.creatureState.components['left-actuator'].failed=true;e.update(1/60,p,clear);assert(e.pivotTurn.progress-initial<initial);assert.equal(e.creatureState.attack,null);
 const before=e.pivotTurn.progress;e.creatureState.components['right-actuator'].failed=true;e.update(1/60,p,clear);assert.equal(e.pivotTurn.progress,before);assert.equal(e.facing,1);
});
test('Demolisher noise investigation requests a turn instead of instantly flipping',()=>{
 const e=new Creature('demolisher',300,200),p={x:100,y:200},context={canSeePlayer:()=>false,chainsawNoiseActive:()=>true,creaturePositionClear:()=>true};e.facing=1;e.creatureState.phase='idle';
 e.update(1/60,p,context);assert.equal(e.facing,1);assert.equal(e.x,300);assert.equal(e.requestedTurnFacing,-1);
 e.update(1/60,p,context);assert(e.pivotTurn);assert.equal(e.facing,1);assert.equal(e.creatureState.attack,null);
});
