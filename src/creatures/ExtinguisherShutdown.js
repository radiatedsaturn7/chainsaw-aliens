import * as T from '../vendorBridge/three.js';
// Core destruction is allowed after drive failure even if the nozzle survives.
// Lower that arm from its actual contact pose, never from a presumed idle pose.
export function extinguisherShutdownPose(entity,pose){
 if(entity.creatureId!=='extinguisher'||!entity.dead||!entity.extinguisherShutdownStart)return pose;
 const u=Math.max(0,Math.min(1,entity.animationClock/.8)),blend=u*u*(3-2*u),result={...pose};
 for(const [name,angle]of [['nozzle',.45],['nozzleTip',.15]]){
  const joint=entity.inspectionModel.joints.find(j=>j.name===name),start=entity.extinguisherShutdownStart[joint.id]||{};
  const rotation=new T.Quaternion().fromArray(start.rotation||joint.rotation||[0,0,0,1]).slerp(new T.Quaternion().setFromEuler(new T.Euler(angle,0,0)),blend).toArray();
  result[joint.id]={...result[joint.id],rotation,position:(start.position||joint.position).map((v,i)=>v+(joint.position[i]-v)*blend)};
 }
 return result;
}
