import {throwKickSawState} from './CombatChoreography.js';
import {reachGameplayHand} from '../characters/GameplayCharacterAnimation.js';
import * as T from '../vendorBridge/three.js';
import {jointMatrices,sampleAnimation} from '../model3d/ModelRig.js';
// Scene entries retain the resolved clip object, while standalone callers may use an ID.
function victimPose(victim,time){
 const clip=typeof victim.clip==='string'?victim.clip:victim.clip?.id;
 return sampleAnimation(victim.model,clip,victim.poseTime??time,{loop:false});
}
// Run after both actors have been posed, so draw order cannot move the contact.
export function alignDDTHead(victim,attacker,{time,release=1},clipTime=time){
 const shoulder=attacker?.native?.rig?.bones.get('upperarm01_L');
 const head=victim?.model?.joints.find(j=>j.name==='head');
 if(!shoulder||!head||!victim.clip)return false;
 let weight=Math.max(0,Math.min(1,(time-.14)/.18));weight=weight*weight*(3-2*weight)*release;
 if(weight<=0)return false;
 const pose=victimPose(victim,clipTime);
 victim.root.updateWorldMatrix(true,true);shoulder.updateWorldMatrix(true,false);
 // Upper neck / base of skull rests just beneath the free-arm shoulder.
 const neck=new T.Vector3(0,.07,0).applyMatrix4(jointMatrices(victim.model,pose).get(head.id)).applyMatrix4(victim.root.matrixWorld);
 const target=shoulder.getWorldPosition(new T.Vector3());
 target.y+=.02*attacker.group.getWorldScale(new T.Vector3()).y;
 const destination=victim.group.getWorldPosition(new T.Vector3()).add(target.sub(neck).multiplyScalar(weight));
 if(victim.group.parent)victim.group.parent.worldToLocal(destination);
 victim.group.position.copy(destination);victim.group.updateWorldMatrix(true,true);
 return true;
}

export function alignThrownSaw(victim,attacker,{time},clipTime=time){
 const native=attacker?.native,attached=native?.attachments.get('flame-saw');
 const chest=victim?.model?.joints.find(j=>j.name==='chest');
 const state=throwKickSawState(time);
 if(!attached||!chest||!victim.clip||!state.detached)return false;
 const {mount}=attached,rig=native.rig,wrist=rig.bones.get('wrist_R');
 victim.root.updateWorldMatrix(true,true);native.root.updateWorldMatrix(true,true);
 const chestMatrix=jointMatrices(victim.model,victimPose(victim,clipTime)).get(chest.id);
 const surface=new T.Vector3(0,.10,.16).applyMatrix4(chestMatrix).applyMatrix4(victim.root.matrixWorld);
 const into=new T.Vector3(0,0,-1).transformDirection(chestMatrix).transformDirection(victim.root.matrixWorld);
 const scale=mount.getWorldScale(new T.Vector3()).x;
 const embedded=surface.clone().addScaledVector(into,-.55*scale);
 const hand=wrist.getWorldPosition(new T.Vector3()),handHeading=mount.getWorldQuaternion(new T.Quaternion());
 const embeddedHeading=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),into);
 const position=hand.clone().lerp(embedded,state.flight).lerp(hand,state.pull);
 position.y+=Math.sin(state.flight*Math.PI)*.12*scale*(1-state.pull);
 const heading=handHeading.clone().slerp(embeddedHeading,state.flight).slerp(handHeading,state.pull);
 mount.position.copy(mount.parent.worldToLocal(position.clone()));
 mount.quaternion.copy(mount.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(heading));
 mount.updateWorldMatrix(true,true);
 if(state.grip>0){
  reachGameplayHand(rig,'R',hand.clone().lerp(position,state.grip));
  const support=new T.Vector3(.12,.12,.27).multiplyScalar(scale).applyQuaternion(heading).add(position);
  const left=rig.bones.get('wrist_L').getWorldPosition(new T.Vector3());
  reachGameplayHand(rig,'L',left.lerp(support,state.grip));
 }
 return true;
}

export function alignThrowKickLanding(victim,attacker,{time},clipTime=time){
 const foot=attacker?.native?.rig?.bones.get('foot_R'),chest=victim?.model?.joints.find(j=>j.name==='chest');
 if(!foot||!chest||!victim.clip)return false;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const weight=ease((time-.95)/.23)*(1-ease((time-2.65)/.75));
 if(weight<=0)return false;
 victim.root.updateWorldMatrix(true,true);attacker.group.updateWorldMatrix(true,true);
 const matrix=jointMatrices(victim.model,victimPose(victim,clipTime)).get(chest.id);
 const target=new T.Vector3(0,.10,.16).applyMatrix4(matrix).applyMatrix4(victim.root.matrixWorld);
 const scale=attacker.group.getWorldScale(new T.Vector3()).y,land=ease((time-1.18)/.37);
 const toe=new T.Vector3(0,0,.10*scale).transformDirection(attacker.group.matrixWorld).multiplyScalar(.10*scale*(1-land));
 const contact=foot.getWorldPosition(new T.Vector3()).add(toe);contact.y-=.07*scale*land;
 const destination=attacker.group.getWorldPosition(new T.Vector3()).add(target.sub(contact).multiplyScalar(weight));
 if(attacker.group.parent)attacker.group.parent.worldToLocal(destination);
 attacker.group.position.copy(destination);attacker.group.updateWorldMatrix(true,true);
 return true;
}

export function alignLiftChest(victim,attacker,{time},clipTime=time){
 const mount=attacker?.native?.attachments.get('flame-saw')?.mount;
 const chest=victim?.model?.joints.find(j=>j.name==='chest');
 if(!mount||!chest||!victim.clip||time>=2.8)return false;
 let weight=Math.max(0,Math.min(1,(time-.35)/.43));weight=weight*weight*(3-2*weight);
 if(weight<=0)return false;
 victim.root.updateWorldMatrix(true,true);mount.updateWorldMatrix(true,true);
 const matrix=jointMatrices(victim.model,victimPose(victim,clipTime)).get(chest.id);
 const chestPoint=new T.Vector3(0,.10,.16).applyMatrix4(matrix).applyMatrix4(victim.root.matrixWorld);
 const bladePoint=mount.localToWorld(new T.Vector3(0,.075,.65));
 const destination=victim.group.getWorldPosition(new T.Vector3()).add(bladePoint.sub(chestPoint).multiplyScalar(weight));
 if(victim.group.parent)victim.group.parent.worldToLocal(destination);
 victim.group.position.copy(destination);victim.group.updateWorldMatrix(true,true);
 return true;
}
