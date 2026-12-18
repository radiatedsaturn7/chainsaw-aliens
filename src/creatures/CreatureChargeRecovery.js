import {Quaternion} from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';

// Collision cancels damage immediately; articulation settles from the actual
// interrupted pose instead of jumping to the authored end of the charge.
export function captureChargeRecovery(entity){
 const visual=entity.getModelSceneVisual?.();
 if(!visual||!entity.inspectionModel)return;
 entity.chargeRecovery={attack:entity.creatureState.attack,pose:structuredClone(visual.pose||sampleAnimation(entity.inspectionModel,visual.model.clip,visual.time))};
}
export function chargeRecoveryPose(entity,clip,time,pose){
 const transition=entity.chargeRecovery,state=entity.creatureState;
 if(!transition)return pose;
 if(state.phase!=='recovery'||state.attack!==transition.attack||state.phaseTime>=.18){entity.chargeRecovery=null;return pose;}
 const t=Math.max(0,state.phaseTime/.18),weight=t*t*(3-2*t);
 const target=pose||sampleAnimation(entity.inspectionModel,clip,time),result={...target};
 for(const joint of entity.inspectionModel.joints){
  const from=transition.pose[joint.id]||{},to=target[joint.id]||{};
  const blend=(key,fallback)=>(from[key]||joint[key]||fallback).map((v,i)=>v+((to[key]||joint[key]||fallback)[i]-v)*weight);
  result[joint.id]={...to,position:blend('position',[0,0,0]),scale:blend('scale',[1,1,1]),rotation:new Quaternion().fromArray(from.rotation||joint.rotation||[0,0,0,1]).slerp(new Quaternion().fromArray(to.rotation||joint.rotation||[0,0,0,1]),weight).toArray()};
 }
 return result;
}
