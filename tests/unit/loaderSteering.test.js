import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices} from '../../src/model3d/ModelRig.js';
import {wheelPivotGeometry} from '../../src/creatures/CreatureSteering.js';
const clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};
test('Loader steers before rotating and rolls each wheel tangentially in either direction',()=>{
 for(const from of [-1,1]){
  const e=new Creature('loader',300,200),p={x:300-from*240,y:200,width:22,height:34};e.facing=from;
  const wheels=e.inspectionModel.joints.filter(j=>j.name.startsWith('wheel')),bind=jointMatrices(e.inspectionModel,{});let frames=0,turned=false,previousYaw=0;
  assert.equal(wheels.length,4);
  for(;frames<120;frames++){
   e.update(1/60,p,clear);const turn=e.pivotTurn,pose=e.getModelSceneVisual().pose,mat=jointMatrices(e.inspectionModel,pose);
   assert.equal(e.x,300);assert.equal(e.creatureState.attack,null);
   for(const wheel of wheels){
    const parent=e.inspectionModel.joints.find(j=>j.id===wheel.parentId||j.id===wheel.parent);
    assert(parent.name.startsWith('steerwheel'));
    assert(Math.abs(mat.get(wheel.id).elements[13]-bind.get(wheel.id).elements[13])<1e-8);
    const {steer,travelPerRadian}=wheelPivotGeometry(parent.position[0],parent.position[2]);
    // Wheel plane is tangent to the circle about the chassis; no sideways roll.
    assert(Math.abs(parent.position[2]*Math.cos(steer)+parent.position[0]*Math.sin(steer))<1e-8);
    assert(Math.abs(Math.abs(travelPerRadian)-Math.hypot(parent.position[0],parent.position[2]))<1e-8);
   }
   if(turn){turned=true;if(turn.progress<.15)assert(Math.abs(turn.angle)<1e-10);if(turn.progress>=.15&&turn.progress<=.85)assert.equal(e.steeringWeight,1);if(turn.progress>.85)assert(Math.abs(turn.angle+from*Math.PI)<1e-8);previousYaw=turn.angle;}
   else if(turned)break;
  }
  assert.equal(e.facing,-from);assert(Math.abs((frames+1)/60-1.8)<.025);assert.equal(e.steeringWeight,0);assert(Math.abs(e.steeringYaw+from*Math.PI)<1e-8);
  const before=e.getModelSceneVisual().pose;e.creatureState.attack='lift';e.attackClock=.9;const after=e.getModelSceneVisual().pose;
  for(const wheel of wheels)assert.deepEqual(before[wheel.id].rotation,after[wheel.id].rotation);
 }
});
test('Loader waits when the whole fork sweep is obstructed and cannot turn with a failed drive',()=>{
 const e=new Creature('loader',300,200),p={x:60,y:200};e.facing=1;let checked=0;
 for(let i=0;i<20;i++)e.update(1/60,p,{...clear,creaturePositionClear:(proxy)=>{assert(proxy.width>=e.width);checked++;return false;}});
 assert(checked>0);assert.equal(e.pivotTurn.progress,0);assert.equal(e.x,300);assert.equal(e.creatureState.attack,null);
 e.creatureState.components['rear-drive'].failed=true;e.update(1/60,p,clear);assert.equal(e.pivotTurn.progress,0);assert.equal(e.facing,1);
});
test('a turning fork waits for cargo or Rob without moving either obstacle',async()=>{
 const {loaderTurnClear}=await import('../../src/creatures/CreatureCargo.js');
 const e=new Creature('loader',300,200);e.facing=1;e.pivotTurn={from:1,to:-1,progress:0,angle:0};
 const candidate=Object.create(e);candidate.pivotTurn={...e.pivotTurn,angle:-Math.PI};
 const initial=e.componentRects(),ends=candidate.componentRects().filter(r=>r.component==='lift');
 const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 let box;
 for(const end of ends)for(let x=end.x+.2;x<end.x+end.w-.2;x+=.5)for(let y=end.y+.2;y<end.y+end.h-.2;y+=.5){const trial={x,y,w:.1,h:.1};if(!initial.some(r=>overlaps(r,trial)))box=trial;}
 assert(box,'fork must sweep into initially clear space');
 assert(loaderTurnClear(e,-.1,{boxes:[],boxRect:b=>b}));
 assert(!loaderTurnClear(e,-.1,{boxes:[box],boxRect:b=>b}));
 assert(!loaderTurnClear(e,-.1,{player:{x:box.x,y:box.y,rect:box}}));
 const original=structuredClone(box);e.update(1/60,{x:60,y:200},{...clear,creatureTurnClear:(actor,angle)=>loaderTurnClear(actor,angle,{boxes:[box],boxRect:b=>b})});
 assert.deepEqual(box,original);assert.equal(e.pivotTurn.progress,0);assert.equal(e.x,300);
});
test('Loader steering hierarchy is identical across all three LOD rigs',async()=>{
 const {creatureInspectionModel}=await import('../../src/creatures/CreatureModels.js');let expected;
 for(let lod=0;lod<3;lod++){
  const model=creatureInspectionModel('loader',lod),layout=model.joints.map(j=>({name:j.name,parent:model.joints.find(p=>p.id===(j.parentId||j.parent))?.name||null,position:j.position}));
  assert.equal(layout.filter(j=>j.name.startsWith('steerwheel')).length,4);
  if(expected)assert.deepEqual(layout,expected);expected=layout;
 }
});
