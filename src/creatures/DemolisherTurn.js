import * as T from '../vendorBridge/three.js';
import {jointMatrices,solveIK,sampleAnimation} from '../model3d/ModelRig.js';
const up=new T.Vector3(0,1,0),cache=new WeakMap();
export function demolisherTurnStep(progress,delta){
 const active=Math.max(0,Math.min(1,(progress-.1)/.8)),frame=active*13,step=Math.min(12,Math.floor(frame)),t=Math.min(1,frame-step),ease=t*t*(3-2*t);
 return {step,t,ease,angle:delta*(Math.min(step,12)+(step<12?ease:0))/12};
}
function geometry(model){
 if(cache.has(model))return cache.get(model);
 const pose=sampleAnimation(model,'idle',0),matrices=jointMatrices(model,pose),feet=['L','R'].map((side,group)=>{
  const foot=model.joints.find(j=>j.name==='sole'+side);
  return {side,foot,group,position:new T.Vector3().setFromMatrixPosition(matrices.get(foot.id))};
 });const result={pose,feet};cache.set(model,result);return result;
}
export function demolisherTurnTargets(e,progress,delta){
 const {step,t,ease,angle}=demolisherTurnStep(progress,delta);
 return geometry(e.inspectionModel).feet.map(f=>{
  const swing=step%2===f.group,previous=step-1-((step-1-f.group+2)%2),before=previous<0?0:Math.min(previous+1,12),destination=Math.min(step+1,12);
  const worldAngle=delta*(swing?before+(destination-before)*ease:before)/12;
  const position=f.position.clone().applyAxisAngle(up,worldAngle-angle),failed=e.creatureState.components[f.side==='L'?'left-actuator':'right-actuator'].failed;
  if(swing)position.y+=Math.sin(Math.PI*t)*(failed?.025:.12);
  return {...f,position,planted:!swing};
 });
}
export function demolisherTurnPose(e,pose){
 const turn=e.pivotTurn;if(e.creatureId!=='demolisher'||!turn||e.dead||e.creatureState.posture==='grounded')return pose;
 const model=e.inspectionModel;let result=structuredClone(geometry(model).pose);
 const chassis=model.joints.find(j=>j.name==='chassis'),brace=Math.max(0,Math.min(1,turn.progress/.1,(1-turn.progress)/.1));
 result[chassis.id]={...result[chassis.id],position:chassis.position.map((v,i)=>v-(i===1?.18*brace:0))};
 for(const side of ['L','R']){
  const hip=model.joints.find(j=>j.name==='drive'+side),knee=model.joints.find(j=>j.name==='actuator'+side);
  result[hip.id]={...result[hip.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.4*Math.sqrt(brace)).toArray()};
  result[knee.id]={...result[knee.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.8*Math.sqrt(brace)).toArray()};
 }
 for(const f of demolisherTurnTargets(e,turn.progress,(turn.to-turn.from)*Math.PI/2)){
  result=solveIK(model,result,f.foot.id,f.position.toArray(),{chainLength:2,iterations:256,tolerance:.0001});
  const matrices=jointMatrices(model,result),parent=f.foot.parentId||f.foot.parent;
  result[f.foot.id]={...result[f.foot.id],rotation:new T.Quaternion().setFromRotationMatrix(matrices.get(parent)).invert().toArray()};
 }
 return result;
}
