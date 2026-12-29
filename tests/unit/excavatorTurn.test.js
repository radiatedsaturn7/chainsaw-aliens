import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {excavatorTurnTargets,excavatorTurnStep,leggedTurnCenterShift} from '../../src/creatures/ExcavatorTurn.js';
import {jointMatrices} from '../../src/model3d/ModelRig.js';
import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
for(const from of [-1,1])test('Excavator turn keeps three feet planted from '+from,()=>{
 const e=new Creature('excavator',300,200);e.facing=from;const delta=-from*Math.PI;
 for(let step=0;step<27;step++){
  const previous=new Map();
  for(const fraction of [.15,.5,.85]){
   const progress=.08+.84*(step+fraction)/27;e.pivotTurn={from,to:-from,progress,angle:excavatorTurnStep(progress,delta).angle};
   e.x=300+leggedTurnCenterShift(e,e.pivotTurn.angle);
   const v=e.getModelSceneVisual(),matrices=jointMatrices(e.inspectionModel,v.pose),targets=excavatorTurnTargets(e.inspectionModel,progress,delta);
   assert.equal(targets.filter(f=>f.planted).length,3);
   for(const f of targets){
    const actual=new T.Vector3().setFromMatrixPosition(matrices.get(f.foot.id));assert(actual.distanceTo(f.position)<.004,'foot target unreachable');
    assert(new T.Quaternion().setFromRotationMatrix(matrices.get(f.foot.id)).angleTo(new T.Quaternion())<1e-6,'pad must remain level');
    if(!f.planted)continue;const p=creatureSocketPoint(e.inspectionModel,v,{joint:f.foot.id,position:[0,0,0]});
    if(previous.has(f.foot.id)){const old=previous.get(f.foot.id);assert(Math.hypot(p.x-old.x,p.y-old.y)<.25,'support foot slides');}previous.set(f.foot.id,p);
   }
  }
 }
});
test('Excavator braces then turns before attacking and waits for terrain clearance',()=>{
 const e=new Creature('excavator',300,200),p={x:100,y:200};e.facing=1;const clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};
 e.update(1/60,p,{...clear,creaturePositionClear:()=>false});assert.equal(e.pivotTurn.progress,0);
 let started=false,frames=0,previous=Math.PI/2-.25;
 for(;frames<230;frames++){
  e.update(1/60,p,clear);const v=e.getModelSceneVisual(),yaw=e.facing*Math.PI/2+v.model.rotation[1];assert(Math.abs(yaw-previous)<.06);previous=yaw;
  assert(Number.isFinite(e.x));assert.equal(e.creatureState.attack,null);
  if(e.pivotTurn){started=true;if(e.pivotTurn.progress<.08)assert(Math.abs(e.pivotTurn.angle)<1e-9);}else if(started)break;
 }
 assert.equal(e.facing,-1);assert(Math.abs((frames+1)/60-3.6)<.025);
});
