import * as T from '../vendorBridge/three.js';
import {jointMatrices,solveIK,sampleAnimation} from '../model3d/ModelRig.js';
const up=new T.Vector3(0,1,0),cache=new WeakMap();
// Twelve 15-degree body steps, followed by the final tripod catching up.
// The other tripod remains fixed in world space throughout each step.
export function watcherTurnStep(progress,delta){
 const frame=Math.min(13,Math.max(0,progress)*13),step=Math.min(12,Math.floor(frame)),t=Math.min(1,frame-step),ease=t*t*(3-2*t);
 return {step,t,ease,angle:delta*(Math.min(step,12)+ (step<12?ease:0))/12};
}
function geometry(model){
 if(cache.has(model))return cache.get(model);
 const pose=sampleAnimation(model,'idle',0),matrices=jointMatrices(model,pose),feet=[];
 for(const side of ['L','R'])for(let n=0;n<3;n++){
  const pad=model.joints.find(j=>j.name==='pad'+side+n);
  feet.push({pad,group:(n+(side==='L'?0:1))%2,position:new T.Vector3().setFromMatrixPosition(matrices.get(pad.id))});
 }
 const result={pose,feet};cache.set(model,result);return result;
}
export function watcherTurnTargets(model,progress,delta){
 const {step,t,ease,angle}=watcherTurnStep(progress,delta);
 return geometry(model).feet.map(f=>{
  const swing=step%2===f.group;
  const previousStep=step-1-((step-1-f.group+2)%2);
  const before=previousStep<0?0:Math.min(previousStep+1,12);
  const destination=Math.min(step+1,12);
  const worldAngle=delta*(swing?before+(destination-before)*ease:before)/12;
  const position=f.position.clone().applyAxisAngle(up,worldAngle-angle);
  if(swing)position.y+=Math.sin(Math.PI*t)*.08;
  return {...f,position,planted:!swing,angle};
 });
}
export function watcherTurnPose(e,pose){
 const turn=e.pivotTurn;if(e.creatureId!=='watcher'||!turn||e.dead||(e.watcherMotion.hang>0&&e.watcherMotion.hang<1))return pose;
 const model=e.inspectionModel;let result=structuredClone(geometry(model).pose);
 for(const f of watcherTurnTargets(model,turn.progress,(turn.to-turn.from)*Math.PI/2*(e.watcherMotion.hang===1?-1:1))){
  result=solveIK(model,result,f.pad.id,f.position.toArray(),{chainLength:2,iterations:48,tolerance:.0001});
  const matrices=jointMatrices(model,result),parentId=f.pad.parentId||f.pad.parent;
  const rotation=new T.Quaternion().setFromRotationMatrix(matrices.get(parentId)).invert();
  result[f.pad.id]={...result[f.pad.id],rotation:rotation.toArray()};
 }
 // The exposed-core hatch remains driven by component failure during a turn.
 const hatch=model.joints.find(j=>j.name==='coreHatch');
 if(pose?.[hatch.id])result[hatch.id]=pose[hatch.id];
 return result;
}
