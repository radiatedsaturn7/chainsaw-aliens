import * as T from '../vendorBridge/three.js';
import {sampleAnimation,skinVertices} from '../model3d/ModelRig.js';
const soles=new WeakMap();
// Capture before the second actuator fails, while the interrupted clip still exists.
export function beginDemolisherCollapse(entity,visual){
 if(entity.creatureId!=='demolisher')return;
 if(entity.creatureState.posture!=='grounded'){entity.demolisherCollapseStart=null;return;}
 if(entity.demolisherCollapseStart||!visual)return;
 entity.demolisherCollapseStart=visual.pose||sampleAnimation(entity.inspectionModel,visual.model.clip,visual.time);
 entity.demolisherCollapseTime=0;
}
export function demolisherCollapsePose(entity,pose){
 if(entity.creatureId!=='demolisher'||!entity.demolisherCollapseStart||entity.demolisherCollapseTime>=.9)return pose;
 const model=entity.inspectionModel,start=entity.demolisherCollapseStart,u=Math.max(0,entity.demolisherCollapseTime/.9),blend=u*u*(3-2*u),target=pose||sampleAnimation(model,'defeat',entity.demolisherCollapseTime),result={...target};
 for(const joint of model.joints){
  // Shield opening has its own continuous component-failure blend.
  if(joint.name.startsWith('coreDoor'))continue;
  const a=start[joint.id]||joint,b=target[joint.id]||joint;
  result[joint.id]={position:a.position.map((v,i)=>v+(b.position[i]-v)*blend),rotation:new T.Quaternion().fromArray(a.rotation).slerp(new T.Quaternion().fromArray(b.rotation),blend).toArray(),scale:(a.scale||[1,1,1]).map((v,i)=>v+((b.scale||[1,1,1])[i]-v)*blend)};
 }
 // Rotation interpolation can dip a sole corner through the floor. Evaluate
 // only the two authored feet, not the complete render mesh, and lift the root.
 if(!soles.has(model)){
  const ids=new Set(model.joints.filter(j=>j.name.startsWith('sole')).map(j=>j.id));
  soles.set(model,{...model,vertices:model.vertices.filter(v=>v.weights?.some(w=>ids.has(w.joint)&&w.weight>0))});
 }
 const floor=Math.min(...skinVertices(soles.get(model),result).map(v=>v.position[1]));
 if(floor<.02){const root=model.joints.find(j=>j.name==='chassis');result[root.id].position[1]+=.02-floor;}
 return result;
}
