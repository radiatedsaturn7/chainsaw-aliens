import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {moveCreature} from '../../src/creatures/RosterMotion.js';
import {sampleAnimation,jointMatrices} from '../../src/model3d/ModelRig.js';
const wheels=e=>e.inspectionModel.joints.filter(j=>j.name.startsWith('wheel'));
const rotations=e=>wheels(e).map(j=>e.getModelSceneVisual().pose[j.id].rotation);
test('Caretaker rolls with accepted distance, stops at walls and reverses without clip resets',()=>{
 const e=new Creature('caretaker',0,0);e.facing=1;
 moveCreature(e,10,{});const forward=e.wheelAngle;assert(forward>0);
 moveCreature(e,10,{creaturePositionClear:()=>false});assert.equal(e.wheelAngle,forward);
 e.creatureState.attack='injection';e.attackClock=1.3;const before=rotations(e);e.creatureState.attack=null;e.animationClock=15;assert.deepEqual(rotations(e),before);
 moveCreature(e,-5,{});assert(Math.abs(e.wheelAngle-forward*.5)<1e-8);
 moveCreature(e,-5,{});assert(Math.abs(e.wheelAngle)<1e-8);
 e.facing=-1;moveCreature(e,-10,{});assert(Math.abs(e.wheelAngle-forward)<1e-8);
});
test('partial blocked movement rotates wheels only for completed steps',()=>{
 const e=new Creature('caretaker',0,0),other=new Creature('caretaker',0,0);e.facing=other.facing=1;
 assert.equal(moveCreature(e,20,{creaturePositionClear:(_,x)=>x<=10}),false);moveCreature(other,10,{});
 assert.equal(e.x,10);assert.equal(e.wheelAngle,other.wheelAngle);
});
test('rolling reference clips keep arm and wheel centers planted through a seamless full revolution',()=>{
 const e=new Creature('caretaker',0,0),m=e.inspectionModel,bind=jointMatrices(m,{});
 for(const clip of ['locomotion','damaged-locomotion']){
  for(let t=0;t<=2;t+=1/120){const matrices=jointMatrices(m,sampleAnimation(m,clip,t));
   for(const j of m.joints.filter(j=>j.name.startsWith('wheel')||['restraint','restraintTip','treatment','treatmentTip'].includes(j.name)))assert.deepEqual(matrices.get(j.id).elements.slice(12,15),bind.get(j.id).elements.slice(12,15));
  }
  const start=sampleAnimation(m,clip,0),end=sampleAnimation(m,clip,2,{loop:false});
  for(const j of wheels(e)){const a=start[j.id].rotation,b=end[j.id].rotation;assert(Math.abs(Math.abs(a.reduce((n,x,i)=>n+x*b[i],0))-1)<1e-8);}
 }
});
