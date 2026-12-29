// Grounded defensive brace for validated humanoid cut pairings.
import * as T from '../vendorBridge/three.js';
import {clampJointRotation} from '../model3d/ModelRig.js';
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function groundedCutReaction(model,pose,{creatureId,time,impact=1.05,dead=false}={}){
 if(dead||!['scroller','display'].includes(creatureId)||!Number.isFinite(time)||time<=0||!Number.isFinite(impact)||impact<=0)return pose;
 // Raise the forearms and recoil the head without translating the body or
 // moving the torso sockets used for the paired contact test. The existing
 // native defeat animation owns every pose after lethal damage.
 const weight=smooth(time/Math.min(.4,impact)),result={...pose};
 const targets={head:[creatureId==='scroller'?.2:-.12,0,0],armL:[-.62,0,.14],armR:[-.62,0,-.14],armLTip:[.55,0,0],armRTip:[.55,0,0]};
 for(const joint of model.joints){
  const target=targets[joint.name];if(!target)continue;
  const current=pose?.[joint.id]||{},from=new T.Quaternion().fromArray(current.rotation||joint.rotation),to=new T.Quaternion().setFromEuler(new T.Euler(...target));
  result[joint.id]={...current,rotation:clampJointRotation(from.slerp(to,weight).toArray(),joint.rotationLimits,joint.name)};
 }
 return result;
}
