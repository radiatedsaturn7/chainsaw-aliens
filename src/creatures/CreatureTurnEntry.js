import {Quaternion} from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';

const settleFraction={scroller:.1,display:.1,demolisher:.1,excavator:.08};
// These turns reserve an initial interval for weight transfer before yaw starts.
// Retain the outgoing gait through that interval, in the shared collision pose.
export function captureTurnEntry(entity){
 if(!settleFraction[entity.creatureId]||!entity.moving||entity.dead||entity.pivotTurn||entity.creatureState.phase!=='idle')return null;
 const visual=entity.getModelSceneVisual();
 return structuredClone(visual.pose||sampleAnimation(entity.inspectionModel,visual.model.clip,visual.time));
}
export function turnEntryPose(entity,pose){
 const turn=entity.pivotTurn,end=settleFraction[entity.creatureId];
 if(!end||!turn?.entryPose||turn.progress>=end||entity.dead)return pose;
 const t=Math.max(0,turn.progress/end),weight=t*t*(3-2*t),result={};
 for(const joint of entity.inspectionModel.joints){
  const from=turn.entryPose[joint.id]||joint,to=pose?.[joint.id]||joint;
  const mix=(key,fallback)=>(from[key]||joint[key]||fallback).map((v,i)=>v+((to[key]||joint[key]||fallback)[i]-v)*weight);
  result[joint.id]={...to,position:mix('position',[0,0,0]),scale:mix('scale',[1,1,1]),rotation:new Quaternion().fromArray(from.rotation||joint.rotation||[0,0,0,1]).slerp(new Quaternion().fromArray(to.rotation||joint.rotation||[0,0,0,1]),weight).toArray()};
 }
 return result;
}
