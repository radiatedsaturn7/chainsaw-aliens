import * as T from '../vendorBridge/three.js';
import {jointMatrices,solveIK,sampleAnimation} from '../model3d/ModelRig.js';
const up=new T.Vector3(0,1,0),cache=new WeakMap();
// One foot moves at a time. Twenty-four small chassis steps and three final
// foot placements complete the turn while retaining three supporting feet.
export function excavatorTurnStep(progress,delta){
 progress=Math.max(0,Math.min(1,(progress-.08)/.84));
 const frame=Math.min(27,Math.max(0,progress)*27),step=Math.min(26,Math.floor(frame)),t=Math.min(1,frame-step),ease=t*t*(3-2*t);
 return {step,t,ease,angle:delta*(Math.min(step,24)+(step<24?ease:0))/24};
}
function geometry(model){
 if(cache.has(model))return cache.get(model);
 const pose=sampleAnimation(model,'idle',0),matrices=jointMatrices(model,pose);
 const feet=['L0','R1','R0','L1'].map((name,group)=>{
  const foot=model.joints.find(j=>j.name==='strut'+name+'Foot');
  return {foot,group,position:new T.Vector3().setFromMatrixPosition(matrices.get(foot.id))};
 });
 const result={pose,feet};cache.set(model,result);return result;
}
export function excavatorTurnTargets(model,progress,delta){
 const {step,t,ease,angle}=excavatorTurnStep(progress,delta);
 return geometry(model).feet.map(f=>{
  const swing=step%4===f.group,previous=step-1-((step-1-f.group+4)%4),before=previous<0?0:Math.min(previous+1,24),destination=Math.min(step+1,24);
  const worldAngle=delta*(swing?before+(destination-before)*ease:before)/24;
  const position=f.position.clone().applyAxisAngle(up,worldAngle-angle);
  if(swing)position.y+=Math.sin(Math.PI*t)*.09;
  return {...f,position,planted:!swing};
 });
}
export function excavatorTurnPose(e,pose){
 const turn=e.pivotTurn;if(e.creatureId!=='excavator'||!turn||e.dead||e.excavatorLanding)return pose;
 const model=e.inspectionModel;let result=structuredClone(geometry(model).pose);
 const body=model.joints.find(j=>j.name==='body');result[body.id]={...result[body.id],position:body.position.map((v,i)=>v-(i===1?.16*Math.min(1,turn.progress/.08,(1-turn.progress)/.08):0))};
 for(const f of excavatorTurnTargets(model,turn.progress,(turn.to-turn.from)*Math.PI/2)){
  result=solveIK(model,result,f.foot.id,f.position.toArray(),{chainLength:2,iterations:128,tolerance:.0001});
  const matrices=jointMatrices(model,result),parent=f.foot.parentId||f.foot.parent;
  result[f.foot.id]={...result[f.foot.id],rotation:new T.Quaternion().setFromRotationMatrix(matrices.get(parent)).invert().toArray()};
 }
 return result;
}
// Actor placement is the mesh-bounds center, while struts pivot about the
// chassis origin. Move that placement continuously as the long boom sweeps.
export function leggedTurnCenterShift(e,angle){
 if(!['excavator','demolisher','scroller','display'].includes(e.creatureId)||!e.pivotTurn)return 0;
 const model=e.inspectionModel,bounds=new T.Box3();for(const v of model.vertices)bounds.expandByPoint(new T.Vector3(...v.position));
 const origin=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),fit=Math.min(e.width/size.z,e.height/size.y),base=e.pivotTurn.from*Math.PI/2-.25;
 return fit*(origin.x*(Math.cos(base+angle)-Math.cos(base))+origin.z*(Math.sin(base+angle)-Math.sin(base)));
}
