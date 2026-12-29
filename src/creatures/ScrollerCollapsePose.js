import * as T from '../vendorBridge/three.js';
import {sampleAnimation,skinVertices} from '../model3d/ModelRig.js';
// Keep a lethal interruption in the current rig pose. The target is the running
// collapse clip, so the blend never returns through a standing intermediate pose.
export function beginScrollerCollapse(entity,visual){
 if(entity.creatureId!=='scroller'||!entity.creatureState.neutralized||!visual||entity.scrollerCollapseStart)return;
 entity.scrollerCollapseStart=structuredClone(visual.pose||sampleAnimation(entity.inspectionModel,visual.model.clip,visual.time));
 entity.scrollerCollapseCache=null;
}
export function scrollerCollapsePose(entity,pose){
 if(entity.creatureId!=='scroller'||!entity.dead||!entity.scrollerCollapseStart)return pose;
 const time=Math.max(0,entity.animationClock),duration=.9;
 if(time>=duration)return pose;
 if(entity.scrollerCollapseCache?.time===time)return entity.scrollerCollapseCache.pose;
 const model=entity.inspectionModel,start=entity.scrollerCollapseStart;
 if(time===0)return start;
 const target=pose||sampleAnimation(model,'defeat',time),u=time/duration,blend=u*u*(3-2*u),result={};
 for(const joint of model.joints){
  const a=start[joint.id]||joint,b=target[joint.id]||joint;
  result[joint.id]={position:(a.position||joint.position).map((v,i)=>v+((b.position||joint.position)[i]-v)*blend),rotation:new T.Quaternion().fromArray(a.rotation||joint.rotation).slerp(new T.Quaternion().fromArray(b.rotation||joint.rotation),blend).toArray(),scale:(a.scale||joint.scale).map((v,i)=>v+((b.scale||joint.scale)[i]-v)*blend)};
 }
 // Head, hands and feet can all become the lowest surface during a fall.
 // Cache per animation time because render and contact queries share this pose.
 let floor=Infinity;for(const v of skinVertices(model,result))floor=Math.min(floor,v.position[1]);
 if(floor<.008){const body=model.joints.find(j=>j.name==='body');result[body.id].position[1]+=.008-floor;}
 entity.scrollerCollapseCache={time,pose:result};return result;
}
