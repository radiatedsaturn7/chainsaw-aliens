import * as T from '../vendorBridge/three.js';
import {sampleAnimation,clampJointRotation} from '../model3d/ModelRig.js';
// Local contact feedback overlays the current attack rather than restarting it.
// Support links keep their authored planted pose; component failure owns them.
const supports=/^(root|drive|actuator|wheel|strut|leg|foot|socket)/i;
export function beginCreatureContactReaction(owner,result,weapon,contact){
 if(!result.damage||result.failed||owner.dead||!owner.creatureState.physical||owner.creatureId==='conduit'||!contact?.joint)return false;
 const joint=owner.inspectionModel.joints.find(j=>j.id===contact.joint);
 if(!joint||supports.test(joint.name))return false;
 const joints=owner.inspectionModel.joints,byId=new Map(joints.map(j=>[j.id,j]));
 for(const support of joints.filter(j=>supports.test(j.name))){
  let parent=byId.get(support.parent),visited=new Set();
  while(parent&&!visited.has(parent.id)){if(parent.id===joint.id)return false;visited.add(parent.id);parent=byId.get(parent.parent);}
 }
 const previous=owner.contactReactions?.find(r=>r.joint===joint.id);
 // Continuous flame/saw contact cannot keep resetting the windup to zero.
 if(previous&&previous.time<.22)return false;
 const resistance=Math.max(0,Math.min(1,owner.creatureDefinition.staggerResistance||0));
 const heavy=result.damage>=1.25;
 const amplitude=(weapon==='flamethrower'?.035:heavy?.15:.085)*(1-resistance*.65);
 owner.contactReactions=[...(owner.contactReactions||[]).filter(r=>r.joint!==joint.id),{joint:joint.id,component:contact.component,weapon,heavy,amplitude,time:0}].slice(-4);
 return true;
}
export function tickCreatureContactReaction(owner,dt){
 if(!owner.contactReactions)return;
 const elapsed=Math.max(0,Number.isFinite(dt)?dt:0);
 owner.contactReactions=owner.dead?[]:owner.contactReactions.filter(r=>{r.time+=elapsed;return r.time<.38&&!owner.creatureState.components[r.component]?.failed;});
}
export function creatureContactReactionPose(owner,clip,time,pose){
 const reactions=owner.contactReactions;if(owner.dead||!reactions?.length)return pose;
 const result=pose?{...pose}:sampleAnimation(owner.inspectionModel,clip,time);
 for(const hit of reactions){
  if(owner.creatureState.components[hit.component]?.failed)continue;
  const joint=owner.inspectionModel.joints.find(j=>j.id===hit.joint);if(!joint)continue;
  const current=result[joint.id]||{},t=hit.time,envelope=Math.min(1,t/.035)*Math.max(0,1-t/.38)**2;
  const pulse=hit.weapon==='flamethrower'?Math.sin(t*42):Math.cos(t*(hit.heavy?15:23));
  const angle=hit.amplitude*envelope*pulse;
  const rotation=new T.Quaternion().fromArray(current.rotation||joint.rotation).multiply(new T.Quaternion().setFromEuler(new T.Euler(-angle,0,angle*.35))).toArray();
  result[joint.id]={...current,rotation:clampJointRotation(rotation,joint.rotationLimits,joint.name)};
 }
 return result;
}
