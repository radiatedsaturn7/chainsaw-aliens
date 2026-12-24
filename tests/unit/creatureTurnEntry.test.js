import test from 'node:test';
import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';

for(const id of ['scroller','display','demolisher','excavator'])test(`${id} settles its moving pose before turning`,()=>{
 const e=new Creature(id,300,200),player={x:600,y:200},context={canSeePlayer:()=>true,creaturePositionClear:()=>true};
 e.facing=1;e.creatureState.phase='idle';
 for(let i=0;i<30;i++)e.update(1/60,player,context);
 const matrices=()=>{const v=e.getModelSceneVisual();return jointMatrices(e.inspectionModel,v.pose||sampleAnimation(e.inspectionModel,v.model.clip,v.time));};
 assert(e.moving);let previous=matrices();player.x=e.x-300;
 for(let frame=0;frame<24;frame++){
  e.update(1/60,player,context);const current=matrices();
  assert(e.pivotTurn?.entryPose,'turn retains the outgoing locomotion pose');
  assert.equal(e.creatureState.attack,null,'settling cannot select an attack');
  if(frame===0)for(const j of e.inspectionModel.joints){
   const a=previous.get(j.id).elements,b=current.get(j.id).elements;
   assert(Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])<.015,`${j.name} snaps at turn entry`);
  }
  for(const matrix of current.values())assert(matrix.elements.every(Number.isFinite));
  previous=current;
 }
 assert(e.pivotTurn.progress>.1,'settling hands off to the articulated turn');
});
