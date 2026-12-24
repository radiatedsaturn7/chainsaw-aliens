import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {tickCreaturePivotTurn} from '../../src/creatures/CreaturePivotTurn.js';
import {creatureWheelPose} from '../../src/creatures/CreatureWheels.js';
const player=x=>({x,y:200,width:22,height:34,dead:false});
test('tracked runtime turns continuously before choosing an attack, in both directions',()=>{
 for(const from of [-1,1]){
  const e=new Creature('extinguisher',300,200);e.facing=from;const p=player(300-from*150),context={canSeePlayer:()=>true,creaturePositionClear:()=>true};let last=from*Math.PI/2-.25,started=false,steps=0;
  for(;steps<70;steps++){
   e.update(1/60,p,context);const visual=e.getModelSceneVisual(),angle=e.facing*Math.PI/2+visual.model.rotation[1];assert(Math.abs(angle-last)<.11);last=angle;
   if(e.trackedTurn){started=true;assert.equal(e.creatureState.attack,null);assert.equal(e.x,300);assert.equal(e.window,null);}else if(started)break;
  }
  assert(started);assert(steps>=45&&steps<=50);assert.equal(e.facing,-from);assert(Math.abs(last-(-from*Math.PI/2-.25))<1e-8);assert(Math.abs(e.trackTurnTravel-from*Math.PI*.55)<1e-8);
 }
});
test('turn cannot sweep through terrain or Rob, and failed drive cannot start it',()=>{
 for(const obstruction of ['world','player']){
  const e=new Creature('extinguisher',300,200);e.facing=-1;const p=player(obstruction==='player'?310:100),before={x:e.x,y:e.y};
  assert(tickCreaturePivotTurn(e,.1,1,p,{creaturePositionClear:()=>obstruction!=='world'}));assert.equal(e.facing,1);assert.equal(e.trackedTurn.progress,0);if(obstruction==='world')assert.deepEqual({x:e.x,y:e.y},before);else{assert(e.x<before.x);assert(before.x-e.x<=1.8+1e-8);}
 }
 const e=new Creature('extinguisher',300,200);e.facing=-1;e.creatureState.components.joints.failed=true;assert(!tickCreaturePivotTurn(e,.1,1,player(100),{}));assert.equal(e.facing,1);assert(!e.trackedTurn);
});
test('turning belts counter-rotate and retain their phase when the turn finishes',()=>{
 const e=new Creature('extinguisher',300,200);e.trackTurnTravel=.2;
 const pose=creatureWheelPose(e,'idle',0),joint=name=>e.inspectionModel.joints.find(j=>j.name===name).id;
 assert.notDeepEqual(pose[joint('wheelL0')].rotation,pose[joint('wheelR0')].rotation);
 assert.notDeepEqual(pose[joint('treadL0')].position.slice(1),pose[joint('treadR0')].position.slice(1));
 const after=creatureWheelPose(e,'idle',0);assert.deepEqual(after,pose);
});
test('blocked turn resumes without snapping and stagger preserves its partial yaw',()=>{
 const e=new Creature('extinguisher',300,200),p=player(150);e.facing=1;
 const clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};
 for(let i=0;i<12;i++)e.update(1/60,p,clear);
 const progress=e.trackedTurn.progress,angle=e.trackedTurn.angle,travel=e.trackTurnTravel;
 for(let i=0;i<20;i++)e.update(1/60,p,{...clear,creaturePositionClear:()=>false});
 assert.equal(e.trackedTurn.progress,progress);assert.equal(e.trackedTurn.angle,angle);assert.equal(e.trackTurnTravel,travel);assert.equal(e.creatureState.attack,null);
 e.creatureState.phase='stagger';
 assert.equal(tickCreaturePivotTurn(e,.1,e.facing,p,clear),false);
 assert.equal(e.trackedTurn.angle,angle);
 e.creatureState.phase='idle';
 e.update(1/60,p,clear);assert(e.trackedTurn.progress>progress);assert(Math.abs(e.trackedTurn.angle-angle)<.11);
 for(let i=0;i<60&&e.trackedTurn;i++)e.update(1/60,p,clear);
 assert.equal(e.trackedTurn,null);assert.equal(e.facing,-1);
});
test('obstructed turning still cools components, expires cooldowns and hears chainsaws',()=>{
 const e=new Creature('extinguisher',300,200),p=player(150);e.facing=1;
 e.creatureState.components.nozzle.heat=1;e.creatureState.cooldowns={suppress:2};e.creatureState.noiseMemory=2;
 const context={canSeePlayer:()=>true,creaturePositionClear:()=>false};
 for(let i=0;i<60;i++)e.update(1/60,p,context);
 assert.equal(e.trackedTurn.progress,0);assert.equal(e.creatureState.attack,null);
 assert(Math.abs(e.creatureState.components.nozzle.heat-.88)<1e-8);
 assert(Math.abs(e.creatureState.cooldowns.suppress-1)<1e-8);
 assert(Math.abs(e.creatureState.noiseMemory-1)<1e-8);
 p.revving=true;e.update(1/60,p,context);assert.equal(e.creatureState.noiseMemory,3);assert.deepEqual(e.creatureState.noisePosition,{x:p.x,y:p.y});
});
