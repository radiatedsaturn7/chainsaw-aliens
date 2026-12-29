import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices} from '../../src/model3d/ModelRig.js';
import {steeredWheelGeometry} from '../../src/creatures/CreatureSteering.js';
const clear={canSeePlayer:()=>true,creaturePositionClear:()=>true};
for(const id of ['loader','conduit'])test(id+' wheel planes and roll match the actual bounds-centered pivot',()=>{
 for(const from of [-1,1]){
  const e=new Creature(id,400,200);e.facing=from;const p={x:400-from*200,y:200},g=steeredWheelGeometry(e.inspectionModel),bind=jointMatrices(e.inspectionModel,{});let started=false;
  assert.equal(g.length,id==='conduit'?14:4);
  for(let i=0;i<160;i++){
   e.update(1/60,p,clear);const v=e.getModelSceneVisual(),mat=jointMatrices(e.inspectionModel,v.pose);
   assert.equal(e.x,400);assert.equal(e.creatureState.attack,null);
   if(e.pivotTurn){started=true;
    for(const {steer,wheel,x,z,steerAngle,travelPerRadian} of g){
     assert(Math.abs(mat.get(wheel.id).elements[13]-bind.get(wheel.id).elements[13])<1e-8);
     if(e.pivotTurn.progress>.2&&e.pivotTurn.progress<.8){
      const q=v.pose[steer.id].rotation,angle=2*Math.atan2(q[1],q[3]);assert(Math.abs(angle-steerAngle)<1e-8);
      assert(Math.abs(z*Math.cos(angle)+x*Math.sin(angle))<1e-8,'lateral wheel skid');
      const roll=v.pose[wheel.id].rotation,expected=e.steeringYaw*travelPerRadian/(id==='loader'?.3:.1);
      assert(Math.abs(Math.abs(roll[0]*Math.sin(expected/2)+roll[3]*Math.cos(expected/2))-1)<1e-8);
     }
    }
   }else if(started)break;
  }
  assert(started);assert.equal(e.facing,-from);assert.equal(e.steeringWeight,0);
 }
});
test('Conduit waits for turn clearance and damaged couplings slow the turn',()=>{
 const e=new Creature('conduit',400,200),p={x:200,y:200};e.facing=1;
 e.update(1/60,p,{...clear,creaturePositionClear:()=>false});assert.equal(e.pivotTurn.progress,0);
 e.update(1/60,p,clear);const healthy=e.pivotTurn.progress;
 e.creatureState.components['front-link'].failed=true;e.update(1/60,p,clear);
 assert(e.pivotTurn.progress-healthy<healthy);assert(e.pivotTurn.progress>healthy);
});
test('duct rollers follow accepted movement in both directions and stop at obstructions',async()=>{
 const {bindConduitDuct,tickConduitDuct}=await import('../../src/creatures/ConduitDuct.js');
 for(const direction of [-1,1]){
  const e=new Creature('conduit',400,200);bindConduitDuct(e,{id:'test',startX:400,endX:400+direction*256,y:200});e.conduitDuct.phase='travelling';
  tickConduitDuct(e,.1,{x:400},clear);assert(Math.abs(e.x-400-direction*3.8)<1e-8);assert(e.wheelAngle>0);
  const angle=e.wheelAngle;tickConduitDuct(e,.1,{x:400},{creaturePositionClear:()=>false});assert.equal(e.wheelAngle,angle);
 }
});
test('all Conduit LODs retain fourteen steering modules with matching named parentage',async()=>{
 const {creatureInspectionModel}=await import('../../src/creatures/CreatureModels.js');let expected;
 for(let lod=0;lod<3;lod++){
  const m=creatureInspectionModel('conduit',lod),layout=m.joints.map(j=>({name:j.name,parent:m.joints.find(p=>p.id===(j.parentId||j.parent))?.name||null,position:j.position}));
  assert.equal(layout.filter(j=>j.name.startsWith('steerwheel')).length,14);
  if(expected)assert.deepEqual(layout,expected);expected=layout;
 }
});
