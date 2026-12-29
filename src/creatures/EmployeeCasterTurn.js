import * as T from '../vendorBridge/three.js';
const radius=.12,spacing=.43;
// A chair caster steers tangentially around its hub. Use the equivalent
// orientation within +/-90 degrees so it need not swing through a half turn.
function caster(index){
 const a=index/5*Math.PI*2,x=Math.sin(a)*spacing,z=Math.cos(a)*spacing;
 let yaw=Math.atan2(z,-x);if(yaw>Math.PI/2)yaw-=Math.PI;if(yaw< -Math.PI/2)yaw+=Math.PI;
 return {x,z,yaw};
}
export function recordEmployeeTurn(e,angle,progress){
 const edge=Math.max(0,Math.min(1,progress/.15,(1-progress)/.15)),weight=edge*edge*(3-2*edge);
 e.casterSteerWeight=weight;e.casterRollOffsets||=Array(5).fill(0);
 for(let i=0;i<5;i++){
  const {x,z,yaw}=caster(i),steer=yaw*weight;
  e.casterRollOffsets[i]+=angle*(z*Math.sin(steer)-x*Math.cos(steer))/radius;
 }
}
export function applyEmployeeCasterTurn(e,pose){
 if(e.creatureId!=='employee')return pose;
 const weight=e.casterSteerWeight||0;
 for(let i=0;i<5;i++){
  const fork=e.inspectionModel.joints.find(j=>j.name==='casterFork'+i),wheel=e.inspectionModel.joints.find(j=>j.name==='wheelCaster'+i);
  if(fork)pose[fork.id]={...pose[fork.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),caster(i).yaw*weight).toArray()};
  if(wheel)pose[wheel.id]={...pose[wheel.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),(e.wheelAngle||0)+(e.casterRollOffsets?.[i]||0)).toArray()};
 }
 return pose;
}
