import * as T from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';
import {creatureSocketPoint,streamTouchesRect} from './CreatureContacts.js';
const bindingInterrupted=player=>player.dead||player.combatAnimation||player.creatureRestraint||player.creatureHeavyImpact||player.creatureReaction&&!['saw-struggle','saw-lifted'].includes(player.creatureReaction.id);
// A brief catch in an exposed mechanism, driven only by confirmed blade contact.
// No actor teleport, invulnerability, extra input or cinematic movement lock.
export function recordMechanicalSawContact(player,owner,componentId,result,contact=null){
 if(!player||result.damage<=0||owner.creatureDefinition?.anatomy!=='machine')return;
 const previous=player.mechanicalSawContact;
 player.mechanicalSawContact={owner,componentId,age:0};
 const definition=owner.creatureDefinition.components.find(c=>c.id===componentId);
 if(!definition?.sawBinding||result.failed||bindingInterrupted(player)||player.sawBindingCooldown>0)return;
 // A second cut into the same still-live assembly catches the blade. A single
 // tap remains a normal cut; unrelated and stale contacts cannot start a bind.
 if(previous?.owner!==owner||previous.componentId!==componentId||previous.age>.22)return;
 if(player.mechanicalSawBinding)return;
 player.mechanicalSawBinding={owner,componentId,time:0};
 if(definition.sawBindingLift&&contact?.joint){
  const shape=owner.inspectionModel?.collision.shapes.find(s=>s.component===componentId&&s.joint===contact.joint);
  const socket=shape&&{joint:shape.joint,position:shape.center},point=socket&&creatureSocketPoint(owner.inspectionModel,owner.getModelSceneVisual(),socket);
  if(point){Object.assign(player.mechanicalSawBinding,{socket,point,startPoint:point,offset:{x:player.x-point.x,y:player.y-point.y}});if(owner.creatureId==='excavator'){owner.mechanicalCatchTime=0;owner.mechanicalCatchStop=null;}}
 }
}
export function tickMechanicalSawBinding(player,enemies,{active,chainsawEquipped,moveX=0,jump=false,dt=0}={}){
 const elapsed=Math.max(0,Number.isFinite(dt)?dt:0);
 player.sawBindingCooldown=Math.max(0,(player.sawBindingCooldown||0)-elapsed);
 const binding=player.mechanicalSawBinding;if(!binding)return false;
 const owner=binding.owner,contact=player.mechanicalSawContact;
 binding.time+=elapsed;
 const retreat=moveX*(owner.x-player.x)<0;
 const invalid=!active||!chainsawEquipped||(!player.onGround&&!binding.lifting)||jump||bindingInterrupted(player)||!enemies.includes(owner)||owner.dead||!owner.creatureState?.physical||owner.creatureState.components[binding.componentId]?.failed||contact?.owner!==owner||contact?.componentId!==binding.componentId||contact.age>.22||retreat||binding.time>=.7;
 if(invalid){
  player.mechanicalSawBinding=null;player.sawBindingCooldown=.8;
  if(['saw-struggle','saw-lifted'].includes(player.creatureReaction?.id))player.creatureReaction=null;
  return false;
 }
 // Preserve stronger damage reactions. The struggle resumes only while actual
 // blade contact persists, and has a hard duration cap even when B stays held.
 if(!player.creatureReaction||['saw-struggle','saw-lifted'].includes(player.creatureReaction.id))player.creatureReaction={id:binding.lifting?'saw-lifted':'saw-struggle',time:binding.time};
 return true;
}

// Run after enemy articulation and ordinary player physics. Carry only the
// displacement of the contacted joint; never snap Rob onto a remote socket.
export function followMechanicalSawBinding(player,dt,{playerPositionClear=()=>true,sawSegment=null}={}){
 const b=player.mechanicalSawBinding;if(!b?.socket||!Number.isFinite(dt)||dt<=0)return false;
 const release=()=>{player.mechanicalSawBinding=null;player.sawBindingCooldown=.8;if(['saw-struggle','saw-lifted'].includes(player.creatureReaction?.id))player.creatureReaction=null;return false;};
 if(bindingInterrupted(player)||b.owner.dead||b.owner.creatureState.components[b.componentId]?.failed)return release();
 const point=creatureSocketPoint(b.owner.inspectionModel,b.owner.getModelSceneVisual(),b.socket);
 if(!point||![point.x,point.y].every(Number.isFinite))return release();
 const maxStep=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))*500+2;
 if(Math.hypot(point.x-b.point.x,point.y-b.point.y)>maxStep)return release();
 // A lowering mechanism releases Rob to normal gravity; it cannot drag him
 // into the floor. Limit this short catch to arm's reach, even in edited clips.
 if(point.y>b.point.y+.5||Math.hypot(point.x-b.startPoint.x,point.y-b.startPoint.y)>55)return release();
 const touchingAt=(dx,dy)=>{
  if(!sawSegment)return true;
  const segment=sawSegment();if(!segment)return false;
  const points=[segment.start,segment.end].map(p=>({x:p.x+dx,y:p.y+dy}));
  return b.owner.componentRects().some(r=>r.component===b.componentId&&r.joint===b.socket.joint&&streamTouchesRect(points,segment.radius,r));
 };
 if(!b.lifting&&point.y>=b.startPoint.y-1){if(!touchingAt(0,0))return release();b.point=point;return false;}
 const next={x:point.x+b.offset.x,y:point.y+b.offset.y},dx=next.x-player.x,dy=next.y-player.y;
 if(Math.hypot(dx,dy)>maxStep||!touchingAt(dx,dy))return release();
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
 for(let i=1;i<=steps;i++)if(!playerPositionClear(player.x+dx*i/steps,player.y+dy*i/steps))return release();
 player.x=next.x;player.y=next.y;player.vy=0;player.onGround=false;b.lifting=true;b.point=point;
 if(!player.creatureReaction||['saw-struggle','saw-lifted'].includes(player.creatureReaction.id))player.creatureReaction={id:'saw-lifted',time:b.time};
 return true;
}

// Hydraulic resistance response: the boom pulls up against the caught blade,
// then settles independently after Rob lets go, avoiding a pose snap on release.
const catchSmooth=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
const catchWeight=t=>catchSmooth(t/.32)*(1-catchSmooth((t-.55)/.55));
export function tickMechanicalCatchPose(owner,dt){
 if(!Number.isFinite(owner.mechanicalCatchTime))return;
 const elapsed=Math.max(0,Number.isFinite(dt)?dt:0);
 if(owner.dead||owner.creatureState.components['digging-arm']?.failed){
  owner.mechanicalCatchStop||={weight:catchWeight(owner.mechanicalCatchTime),time:0};
  owner.mechanicalCatchStop.time+=elapsed;
  if(owner.mechanicalCatchStop.time>=.2){owner.mechanicalCatchTime=null;owner.mechanicalCatchStop=null;}return;
 }
 owner.mechanicalCatchTime+=elapsed;
 if(owner.mechanicalCatchTime>=1.1)owner.mechanicalCatchTime=null;
}
export function mechanicalCatchPose(owner,clip,time,pose){
 if(owner.creatureId!=='excavator'||!Number.isFinite(owner.mechanicalCatchTime))return pose;
 const weight=owner.mechanicalCatchStop?owner.mechanicalCatchStop.weight*(1-catchSmooth(owner.mechanicalCatchStop.time/.2)):catchWeight(owner.mechanicalCatchTime);
 const joint=owner.inspectionModel.joints.find(j=>j.name==='boom');if(!joint)return pose;
 const result=pose?{...pose}:sampleAnimation(owner.inspectionModel,clip,time),current=result[joint.id]||{};
 result[joint.id]={...current,rotation:new T.Quaternion().fromArray(current.rotation||joint.rotation).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.55*weight,0,0))).toArray()};
 return result;
}
