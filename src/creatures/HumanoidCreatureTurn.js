import * as T from '../vendorBridge/three.js';
import {jointMatrices,solveIK,sampleAnimation} from '../model3d/ModelRig.js';
const cache=new WeakMap(),up=new T.Vector3(0,1,0);
export function humanoidCreatureTurnStep(progress,delta){
 const active=Math.max(0,Math.min(1,(progress-.1)/.8)),frame=active*7,step=Math.min(6,Math.floor(frame)),t=Math.min(1,frame-step),ease=t*t*(3-2*t);
 return {step,t,ease,angle:delta*(Math.min(step,6)+(step<6?ease:0))/6};
}
function geometry(model){
 if(cache.has(model))return cache.get(model);
 const pose=sampleAnimation(model,'idle',0),matrices=jointMatrices(model,pose),feet=['L','R'].map((side,group)=>{
  const foot=model.joints.find(j=>j.name==='leg'+side+'Foot');return {side,group,foot,position:new T.Vector3().setFromMatrixPosition(matrices.get(foot.id))};
 });const result={pose,feet};cache.set(model,result);return result;
}
export function humanoidCreatureTurnTargets(e,progress,delta){
 const {step,t,ease,angle}=humanoidCreatureTurnStep(progress,delta);
 return geometry(e.inspectionModel).feet.map(f=>{
  const swing=step%2===f.group,previous=step-1-((step-1-f.group+2)%2),before=previous<0?0:Math.min(previous+1,6),destination=Math.min(step+1,6);
  const worldAngle=delta*(swing?before+(destination-before)*ease:before)/6,position=f.position.clone().applyAxisAngle(up,worldAngle-angle);
  if(swing)position.y+=Math.sin(Math.PI*t)*.12;
  return {...f,position,planted:!swing};
 });
}
export function humanoidCreatureTurnPose(e,pose){
 const turn=e.pivotTurn;if(!['scroller','display'].includes(e.creatureId)||!turn||e.dead||e.creatureState.phase==='dormant')return pose;
 const model=e.inspectionModel;let result=structuredClone(geometry(model).pose);
 const body=model.joints.find(j=>j.name==='body'),brace=Math.max(0,Math.min(1,turn.progress/.1,(1-turn.progress)/.1));
 result[body.id]={...result[body.id],position:body.position.map((v,i)=>v-(i===1?.08*brace:0))};
 for(const side of ['L','R']){
  const hip=model.joints.find(j=>j.name==='leg'+side),knee=model.joints.find(j=>j.name==='leg'+side+'Tip');
  result[hip.id]={...result[hip.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.4*Math.sqrt(brace)).toArray()};
  result[knee.id]={...result[knee.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.8*Math.sqrt(brace)).toArray()};
 }
 for(const f of humanoidCreatureTurnTargets(e,turn.progress,(turn.to-turn.from)*Math.PI/2)){
  result=solveIK(model,result,f.foot.id,f.position.toArray(),{chainLength:2,iterations:160,tolerance:.0001});
  const matrices=jointMatrices(model,result),parent=f.foot.parentId||f.foot.parent;
  result[f.foot.id]={...result[f.foot.id],rotation:new T.Quaternion().setFromRotationMatrix(matrices.get(parent)).invert().toArray()};
 }
 return result;
}
