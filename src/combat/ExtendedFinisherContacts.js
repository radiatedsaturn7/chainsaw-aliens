import {updateCaitVisuals} from './CaitFinisherVisuals.js';
import {caitFinisher} from './CaitFinishers.js';
import * as T from '../vendorBridge/three.js';
import {reachGameplayHand,reachGameplayFoot,alignHeadKickFoot} from '../characters/GameplayCharacterAnimation.js';
import {jointMatrices,sampleAnimation} from '../model3d/ModelRig.js';
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function alignExtendedContact(victim,attacker,companion,contact){
 const {id,time}=contact;
 if(!victim?.model||!attacker?.native)return;
 const pose=sampleAnimation(victim.model,victim.clip?.id||victim.clip,victim.poseTime??time,{loop:false}),matrices=jointMatrices(victim.model,pose);
 const point=(name,offset=[0,0,0])=>{const joint=victim.model.joints.find(j=>j.name===name);return joint?new T.Vector3(...offset).applyMatrix4(matrices.get(joint.id)).applyMatrix4(victim.root.matrixWorld):null;};
 const reach=(actor,side,target,weight=1)=>{if(!actor?.native||!target||weight<=0)return;const wrist=actor.native.rig.bones.get('wrist_'+side);if(!wrist)return;const current=wrist.getWorldPosition(new T.Vector3());reachGameplayHand(actor.native.rig,side,current.lerp(target,weight));};
 if(id==='impale-snap-boot'&&time>.5&&time<1.45)reach(attacker,'L',point('head'),smooth((time-.5)/.2));
 if(id==='own-arm'&&time>.32&&time<.7)reach(attacker,'L',point('leftElbow'),smooth((time-.32)/.1));
 if(id==='own-arm'&&attacker.native.borrowedArm?.visible){
  const target=point('head',[0,.16,.16]),rig=attacker.native.rig,prop=attacker.native.borrowedArm,wrist=rig.bones.get('wrist_L');
  if(target){const scale=attacker.group.getWorldScale(new T.Vector3()).y;
   if(time>2.35&&time<2.7){const back=wrist.getWorldPosition(new T.Vector3()).sub(target).normalize();reach(attacker,'L',target.clone().addScaledVector(back,.60*scale),smooth((time-2.35)/.2));}
   wrist.updateWorldMatrix(true,false);const direction=target.sub(wrist.getWorldPosition(new T.Vector3())).normalize();
   prop.quaternion.copy(wrist.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),direction)));prop.updateWorldMatrix(true,true);
  }
 }
 if((id.startsWith('cait-handoff')||caitFinisher(id))&&time>.2&&time<1.15)reach(attacker,'L',point('rightElbow'),smooth((time-.2)/.15));
 if(id==='cait-handoff-punch'&&time>1.8&&time<2.15)reach(companion,'R',point('head',[0,.16,.16]),smooth((time-1.8)/.25));
 if(id==='cait-handoff-snap'&&time>1.65&&time<2.6){const target=point('head');reach(companion,'R',target,smooth((time-1.65)/.25));reach(companion,'L',target,smooth((time-1.65)/.25));}
 if(id==='cait-vault'&&time>.25&&time<.65&&companion?.native){
  for(const side of ['R','L']){const shoulder=attacker.native.rig.bones.get('upperarm01_'+side);reach(companion,side,shoulder?.getWorldPosition(new T.Vector3()),smooth((time-.25)/.15));}
 }
 const cait=caitFinisher(id);
 if(cait){
  if(['cait-chest-punch','cait-heart-pull'].includes(id)&&time>1.75&&time<cait.withdrawEnd){const entry=smooth((time-1.75)/.27),withdraw=1-smooth((time-cait.withdrawAt)/(cait.withdrawEnd-cait.withdrawAt));reach(companion,'R',point('chest',[0,id==='cait-chest-punch'?.30:.13,id==='cait-chest-punch'?-.25:.12]),entry*withdraw);}
  if(id==='cait-head-toss'&&time>1.5&&time<2.2)reach(companion,'R',point('head',[0,.1,0]),smooth((time-1.5)/.3));
  if(id==='cait-head-crush'&&time>1.65&&time<2.36){for(const side of ['L','R'])reach(companion,side,point('head',[(side==='L'?1:-1)*(.22-.16*smooth((time-2.1)/.2)),.12,0]),smooth((time-1.65)/.2));}
  if(id==='cait-arm-pull'&&time>1.6&&time<cait.impact){reach(companion,'R',point('leftElbow'),smooth((time-1.6)/.2));reach(companion,'L',point('rightElbow'),smooth((time-1.6)/.2));}
  if(companion?.native&&((id==='cait-arm-pull'&&time>cait.braceAt&&time<cait.impact+.05)||(id==='cait-wall-kick'&&time>1.96&&time<2.24))){const foot=companion.native.rig.bones.get('foot_R'),target=point('chest',[0,-.2,.12]);if(foot&&target)reachGameplayFoot(companion.native.rig,'R',foot.getWorldPosition(new T.Vector3()).lerp(target,smooth((time-(id==='cait-wall-kick'?1.96:cait.braceAt))/.19)));}
  if(id==='cait-chest-split'&&time>1.65&&time<2.6){for(const [side,sign]of [['L',1],['R',-1]])reach(companion,side,point('chest',[sign*.09,.12,.05]),smooth((time-1.65)/.3));}
  if(id==='cait-chest-split'&&time>=2.6&&time<2.95){const open=Math.min(1,(time-2.6)/.35);for(const [side,sign]of [['L',1],['R',-1]])reach(companion,side,new T.Vector3(sign*.12*open,1.2,sign*.3*open).applyMatrix4(victim.root.matrixWorld));}
  if(id==='cait-overhead-split'&&time>1.55&&time<2.8){reach(companion,'L',point('chest'),smooth((time-1.55)/.25));reach(companion,'R',point('body'),smooth((time-1.55)/.25));}
  if(id==='cait-overhead-split'&&time>=2.8&&time<3.1){const open=Math.min(1,(time-2.8)/.3);for(const [side,sign]of [['L',-1],['R',1]])reach(companion,side,new T.Vector3(0,.87,sign*.12*open).applyMatrix4(victim.root.matrixWorld));}
  if(id==='cait-knee-stomp'&&companion?.native){
   const kick=time>1.7&&time<2.05,stomp=time>2.85&&time<3.3;
   if(kick||stomp){const foot=companion.native.rig.bones.get('foot_R'),target=point(kick?'rightKnee':'head',[0,stomp?.1:0,0]);if(foot&&target)reachGameplayFoot(companion.native.rig,'R',foot.getWorldPosition(new T.Vector3()).lerp(target,smooth((time-(kick?1.7:2.85))/(kick?.18:.2))));}
  }
  if(companion?.native&&((id==='cait-high-head-kick'&&time>1.9&&time<2.23)||(id==='cait-flying-mount'&&time>1.95&&time<2.22))){const foot=companion.native.rig.bones.get('foot_R'),target=point(id==='cait-high-head-kick'?'head':'chest',[0,.08,.1]);if(foot&&target)reachGameplayFoot(companion.native.rig,'R',foot.getWorldPosition(new T.Vector3()).lerp(target,smooth((time-1.95)/.17)));}
  if(id==='cait-high-head-kick'&&companion?.native)alignHeadKickFoot(companion.native.rig,time);
  if(id==='cait-flying-mount')for(const [i,hit]of cait.punchTimes.entries())if(time>hit-.12&&time<hit+.09)reach(companion,i%2?'L':'R',point('head',[0,.08,0]),smooth((time-hit+.12)/.12));
  updateCaitVisuals(victim,companion,contact,point);
 }

}
