import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,skinVertices} from '../../src/model3d/ModelRig.js';
import {creatureWheelPose} from '../../src/creatures/CreatureWheels.js';
import {moveRosterToward} from '../../src/creatures/RosterMotion.js';
const context={canSeePlayer:()=>true,creaturePositionClear:()=>true};
test('Employee pivots smoothly in both directions, with grounded casters and no attack',()=>{
 for(const from of [-1,1]){
  const e=new Creature('employee',300,200),p={x:300-from*180,y:200,width:22,height:34};e.facing=from;
  const m=e.inspectionModel,bind=jointMatrices(m,{}),wheels=m.joints.filter(j=>j.name.startsWith('wheel')),tireIds=new Set(m.vertices.filter(v=>v.weights?.some(w=>wheels.some(j=>j.id===w.joint))).map(v=>v.id));
  let started=false,last=from*Math.PI/2-.25,frames=0;
  for(;frames<80;frames++){
   e.update(1/60,p,context);const visual=e.getModelSceneVisual(),yaw=e.facing*Math.PI/2+visual.model.rotation[1];assert(Math.abs(yaw-last)<.13);last=yaw;
   if(e.chairTurn){started=true;assert.equal(e.creatureState.attack,null);assert.equal(e.x,300);assert.equal(e.window,null);
    const matrices=jointMatrices(m,visual.pose);for(const j of wheels)assert(Math.abs(matrices.get(j.id).elements[13]-bind.get(j.id).elements[13])<1e-7);
    if(frames===20){assert.equal(e.casterSteerWeight,1);assert(skinVertices(m,visual.pose).filter(v=>tireIds.has(v.id)).every(v=>v.position[1]>-1e-6));}
   }else if(started)break;
  }
  assert(started);assert(frames>=38&&frames<=40);assert.equal(e.facing,-from);assert.equal(e.casterSteerWeight,0);
  assert(e.casterRollOffsets.some(n=>Math.abs(n)>1));const before=creatureWheelPose(e,'idle',0);assert.deepEqual(creatureWheelPose(e,'idle',0),before);
 }
});
test('Employee requests a turn for investigation and cannot pivot with broken wheels or through terrain',()=>{
 const e=new Creature('employee',300,200);e.facing=1;
 moveRosterToward(e,{direction:-1,mobility:1},1/60,context);assert.equal(e.x,300);assert.equal(e.requestedTurnFacing,-1);
 const p={x:100,y:200,width:22,height:34};e.update(1/60,p,{...context,creaturePositionClear:()=>false});assert.equal(e.chairTurn.progress,0);
 e.creatureState.components.wheels.failed=true;e.chairTurn=null;e.update(1/60,p,context);assert.equal(e.facing,1);assert.equal(e.chairTurn,null);
});
test('caster forks carry their paired wheels and retain identical rig structure across LODs',async()=>{
 const {creatureInspectionModel}=await import('../../src/creatures/CreatureModels.js');
 for(let lod=0;lod<3;lod++){
  const m=creatureInspectionModel('employee',lod);
  for(let i=0;i<5;i++){const fork=m.joints.find(j=>j.name==='casterFork'+i),wheel=m.joints.find(j=>j.name==='wheelCaster'+i);assert(fork);assert.equal(wheel.parent,fork.id);assert.equal(fork.rotationLimits.min[1],-Math.PI);}
 }
});
