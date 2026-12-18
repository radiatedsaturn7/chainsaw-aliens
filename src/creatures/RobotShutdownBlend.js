import * as T from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';
const supported=new Set(['assembler','compactor','broadcaster','employee']);
export function captureRobotShutdown(entity){
 if(!supported.has(entity.creatureId)||entity.dead)return null;
 const v=entity.getModelSceneVisual();return {...sampleAnimation(entity.inspectionModel,v.model.clip,v.time),...v.pose};
}
export function robotShutdownBlend(entity,pose,clip,time){
 if(!entity.dead||!entity.robotShutdownStart)return pose;
 const u=Math.max(0,Math.min(1,entity.animationClock/.8)),blend=u*u*(3-2*u);
 if(u===1)return pose;
 const target={...(clip?sampleAnimation(entity.inspectionModel,clip,time):{}),...pose},result={...target};
 for(const joint of entity.inspectionModel.joints){
  const a=entity.robotShutdownStart[joint.id]||{},b=target[joint.id]||{};
  result[joint.id]={...b,position:(a.position||joint.position).map((v,i)=>v+((b.position||joint.position)[i]-v)*blend),rotation:new T.Quaternion().fromArray(a.rotation||joint.rotation).slerp(new T.Quaternion().fromArray(b.rotation||joint.rotation),blend).toArray()};
 }
 return result;
}
