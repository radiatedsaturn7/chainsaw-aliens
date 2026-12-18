import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices} from '../../src/model3d/ModelRig.js';
import {moveRosterToward} from '../../src/creatures/RosterMotion.js';
const durations={caretaker:.9,broadcaster:1.1,assembler:1.2,compactor:1.4};
const clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};
for(const [id,duration]of Object.entries(durations)){
 test(id+' turns its powered base continuously before attacking, preserving wheel phase',()=>{
  for(const from of [-1,1]){
   const e=new Creature(id,300,200),p={x:300-from*200,y:200,width:22,height:34};e.facing=from;
   const m=e.inspectionModel,bind=jointMatrices(m,{}),wheels=m.joints.filter(j=>j.name.startsWith('wheel'));let started=false,frames=0,previous=from*Math.PI/2-.25;
   for(;frames<100;frames++){
    e.update(1/60,p,clear);const v=e.getModelSceneVisual(),yaw=e.facing*Math.PI/2+v.model.rotation[1];assert(Math.abs(yaw-previous)<.1);previous=yaw;
    if(e.pivotTurn){started=true;assert.equal(e.creatureState.attack,null);assert.equal(e.window,null);assert.equal(e.x,300);const matrices=jointMatrices(m,v.pose);for(const j of wheels)assert(Math.abs(matrices.get(j.id).elements[13]-bind.get(j.id).elements[13])<1e-8);
     if(frames===15){const l=wheels.find(j=>j.name.startsWith('wheelL')),r=wheels.find(j=>j.name.startsWith('wheelR'));assert(Math.abs(v.pose[l.id].rotation[0]+v.pose[r.id].rotation[0])<1e-8);assert(Math.abs(v.pose[l.id].rotation[0])>.01);}
    }else if(started)break;
   }
   assert(started);assert(Math.abs((frames+1)/60-duration)<.025);assert.equal(e.facing,-from);assert(Math.abs(e.wheelPivotYaw+from*Math.PI)<1e-8);
   const pose=e.getModelSceneVisual().pose;e.creatureState.attack=e.creatureDefinition.attacks[0].id;e.attackClock=0;const after=e.getModelSceneVisual().pose;for(const j of wheels)assert.deepEqual(pose[j.id].rotation,after[j.id].rotation);
  }
 });
 test(id+' waits for clearance and routes sound investigation through the turn',()=>{
  const e=new Creature(id,300,200),p={x:100,y:200,width:22,height:34};e.facing=1;
  moveRosterToward(e,{direction:-1,mobility:1},1/60,clear);assert.equal(e.x,300);assert.equal(e.requestedTurnFacing,-1);
  for(let i=0;i<15;i++)e.update(1/60,p,{...clear,creaturePositionClear:()=>false});assert.equal(e.pivotTurn.progress,0);assert.equal(e.creatureState.attack,null);
  e.update(1/60,p,clear);assert(e.pivotTurn.progress>0);
 });
}
test('close player causes a short swept clearance movement, then a turn instead of permanent waiting',()=>{
 const e=new Creature('caretaker',300,200),p={x:250,y:200,width:22,height:34};e.facing=1;let moved=false,turned=false;
 for(let i=0;i<180;i++){e.update(1/60,p,clear);moved ||=e.x>300;turned ||=!!e.pivotTurn?.progress;if(turned&&!e.pivotTurn)break;}
 assert(moved);assert(turned);assert.equal(e.facing,-1);assert(e.x<350);
 const blocked=new Creature('caretaker',300,200);blocked.facing=1;blocked.update(.1,p,{...clear,creaturePositionClear:()=>false});assert.equal(blocked.x,300);assert.equal(blocked.pivotTurn.progress,0);
});
test('Compactor can turn beside Rob outside its chassis without reserving empty appendage space',async()=>{
 const {creatureBodyRects}=await import('../../src/creatures/CreatureSeparation.js');
 const e=new Creature('compactor',300,200),p={x:210,y:200,width:22,height:34};e.facing=1;let started=false;
 for(let i=0;i<100;i++){
  e.update(1/60,p,clear);
  for(const b of creatureBodyRects(e)){const dx=Math.min(b.x+b.w,p.x+11)-Math.max(b.x,p.x-11),dy=Math.min(b.y+b.h,p.y+17)-Math.max(b.y,p.y-17);assert(dx<=1e-6||dy<=1e-6);}
  if(e.pivotTurn)started=true;else if(started)break;
 }
 assert(started);assert.equal(e.facing,-1);assert.equal(e.x,300);assert.equal(p.x,210);
});
