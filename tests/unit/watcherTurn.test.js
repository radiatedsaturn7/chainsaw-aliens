import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {watcherTurnTargets,watcherTurnStep} from '../../src/creatures/WatcherTurn.js';
import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
const clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};
for(const hang of [0,1])for(const from of [-1,1])test(`Watcher ${hang?'ceiling':'grounded'} turn from ${from} keeps each support tripod planted`,()=>{
 const e=new Creature('watcher',300,200);e.facing=from;e.watcherMotion.hang=hang;e.creatureState.posture=hang?'ceiling':'grounded';
 const delta=-from*Math.PI;
 for(let step=0;step<13;step++){
  const positions=new Map();
  for(let frame=1;frame<10;frame++){
   const progress=(step+frame/10)/13;
   e.pivotTurn={from,to:-from,progress,angle:watcherTurnStep(progress,delta).angle};
   const v=e.getModelSceneVisual(),targets=watcherTurnTargets(e.inspectionModel,progress,delta*(hang?-1:1));
   assert.equal(targets.filter(f=>f.planted).length,3);
   for(const f of targets.filter(f=>f.planted)){
    const p=creatureSocketPoint(e.inspectionModel,v,{joint:f.pad.id,position:[0,0,0]});
    if(positions.has(f.pad.id)){const before=positions.get(f.pad.id);assert(Math.hypot(p.x-before.x,p.y-before.y)<.015,`support pad slid at step ${step}`);}
    positions.set(f.pad.id,p);
   }
  }
 }
});
test('Watcher takes a continuous stepping turn before attacking and waits for world clearance',()=>{
 const e=new Creature('watcher',300,200),p={x:100,y:200,width:22,height:34};e.facing=1;
 for(let i=0;i<10;i++)e.update(1/60,p,{...clear,creaturePositionClear:()=>false});
 assert.equal(e.pivotTurn.progress,0);assert.equal(e.creatureState.attack,null);
 let previous=Math.PI/2-.25,frames=0;
 for(;frames<120;frames++){
  e.update(1/60,p,clear);const v=e.getModelSceneVisual(),yaw=e.facing*Math.PI/2+v.model.rotation[1];
  assert(Math.abs(yaw-previous)<.055);previous=yaw;
  assert.equal(e.x,300);assert.equal(e.y,200);assert.equal(e.creatureState.attack,null);
  if(!e.pivotTurn)break;
 }
 assert.equal(e.facing,-1);assert(Math.abs((frames+1)/60-1.82)<.02);
});
test('leg failure still opens the core hatch during an interrupted turn',()=>{
 const e=new Creature('watcher',300,200);e.pivotTurn={from:1,to:-1,progress:.4,angle:watcherTurnStep(.4,-Math.PI).angle};
 e.creatureState.components.legs.failed=true;e.failurePoseWeights.legs=1;
 const hatch=e.inspectionModel.joints.find(j=>j.name==='coreHatch');
 const v=e.getModelSceneVisual();assert(Math.abs(v.pose[hatch.id].rotation[0])>.5);
 const before=e.pivotTurn.progress;e.update(1/60,{x:100,y:200},clear);assert.equal(e.pivotTurn.progress,before);
});
