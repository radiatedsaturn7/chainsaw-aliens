import {GROUND_RECOVERY_DURATION,sampleGroundRecovery} from './GroundRecovery.js';
import {sampleCreatureReaction} from './CreatureReactions.js';
import {sampleFinisher} from '../combat/CombatChoreography.js';
import * as T from '../vendorBridge/three.js';
import {legClearance,legRadii,separateLegs} from '../model3d/LegCollision.js';
const WALK_CYCLE_SECONDS=1.6,DASH_CYCLE_SECONDS=.58,RUN_CYCLE_SECONDS=.36,SPRINT_ANIMATION_RATE=.7;
export function gameplaySprintTime(gaitTime){return gaitTime*SPRINT_ANIMATION_RATE;}
export function gameplayWalkCycleTime(gaitTime){const cycle=((gaitTime%WALK_CYCLE_SECONDS)+WALK_CYCLE_SECONDS)%WALK_CYCLE_SECONDS;return (WALK_CYCLE_SECONDS-cycle)%WALK_CYCLE_SECONDS;}
// The ordinary grounded loops use different rates but share a stride phase.
export function gameplayGroundPeriod(locomotion){
 if(locomotion==='walk')return WALK_CYCLE_SECONDS;
 if(locomotion==='run'||locomotion==='landRun')return RUN_CYCLE_SECONDS/SPRINT_ANIMATION_RATE;
 if(locomotion==='dash')return DASH_CYCLE_SECONDS/SPRINT_ANIMATION_RATE;
 return null;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function createGameplayRig(root,clips=[]){
 const bones=new Map();root.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
 root.updateWorldMatrix(true,true);
 const points=side=>['upperleg01_','lowerleg01_','foot_'].map(n=>bones.get(n+side)).filter(Boolean).map(b=>root.worldToLocal(b.getWorldPosition(new T.Vector3())));
 const left=points('L'),right=points('R');
 return {root,bones,legRadii:left.length===3&&right.length===3?legRadii(left,right):null,rest:new Map([...bones].map(([n,b])=>[n,{position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}])),mixer:new T.AnimationMixer(root),walk:clips.find(c=>c.name==='walk')};
}
export function gameplayJointRotationLimits(name=''){
  const n=String(name).toLowerCase(),d=Math.PI/180;
  let degrees=[[-160,160],[-160,160],[-160,160]];
  if(/finger|thumb|toe/.test(n))degrees=[[-85,85],[-65,65],[-65,65]];
  else if(/knee|shin|calf|lower.?leg/.test(n))degrees=[[-12,150],[-65,65],[-55,55]];
  else if(/ankle|foot/.test(n))degrees=[[-75,75],[-60,60],[-60,60]];
  else if(/elbow|forearm|lower.?arm/.test(n))degrees=[[-179,179],[-179,179],[-179,179]];
  else if(/upper.?leg|thigh|hip/.test(n))degrees=[[-150,150],[-90,90],[-90,90]];
  else if(/upper.?arm|shoulder|arm/.test(n))degrees=[[-179,179],[-179,179],[-179,179]];
  else if(/wrist/.test(n))degrees=[[-179,179],[-179,179],[-179,179]];
  else if(/spine|chest|neck|head|pelvis|root/.test(n))degrees=[[-179,179],[-179,179],[-179,179]];
  return {min:degrees.map(a=>a[0]*d),max:degrees.map(a=>a[1]*d)};
}
function constrainGameplayJointRotations(rig,{forwardKnees=false}={}){
 for(const [name,bone] of rig.bones){
  clampGameplayBone(rig,name,bone,forwardKnees);
 }
 rig.root.updateWorldMatrix(true,true);
 constrainGameplayLegClearance(rig);
}
function clampGameplayBone(rig,name,bone,forwardKnees=false){
  const rest=rig.rest.get(name);if(!rest)return;
  const delta=rest.quaternion.clone().invert().multiply(bone.quaternion).normalize();
  const limits=gameplayJointRotationLimits(name);
   if(forwardKnees&&/knee|shin|calf|lower.?leg/i.test(name))limits.min[0]=0;
  const euler=new T.Euler().setFromQuaternion(delta,'XYZ');
  euler.x=clamp(euler.x,limits.min[0],limits.max[0]);
  euler.y=clamp(euler.y,limits.min[1],limits.max[1]);
  euler.z=clamp(euler.z,limits.min[2],limits.max[2]);
  bone.quaternion.copy(rest.quaternion).multiply(new T.Quaternion().setFromEuler(euler)).normalize();
}
export function constrainGameplayLegClearance(rig){
 if(!rig.legRadii)return;
 const names=['upperleg01_L','lowerleg01_L','upperleg01_R','lowerleg01_R'];
 const targets=names.map(n=>rig.bones.get(n).quaternion.clone());
 const points=side=>['upperleg01_','lowerleg01_','foot_'].map(n=>rig.root.worldToLocal(rig.bones.get(n+side).getWorldPosition(new T.Vector3())));
 return separateLegs(t=>{
  names.forEach((n,i)=>rig.bones.get(n).quaternion.copy(rig.rest.get(n).quaternion).slerp(targets[i],t));
  rig.root.updateWorldMatrix(true,true);
 },()=>legClearance(points('L'),points('R'),rig.legRadii));
}
function limb(rig,startName,middleName,endName,goal,pole){
 const {root,bones}=rig,start=bones.get(startName),middle=bones.get(middleName),end=bones.get(endName);if(!start||!middle||!end)return;
 root.updateWorldMatrix(true,true);const position=b=>b.getWorldPosition(new T.Vector3()),s=position(start),m=position(middle),e=position(end);
 const target=root.localToWorld(goal.clone()),axis=target.clone().sub(s).normalize(),a=s.distanceTo(m),b=m.distanceTo(e),d=clamp(s.distanceTo(target),.0001,a+b-.0001),along=(a*a-b*b+d*d)/(2*d);
 const bend=pole.clone().transformDirection(root.matrixWorld).addScaledVector(axis,-pole.clone().transformDirection(root.matrixWorld).dot(axis)).normalize();
 const elbow=s.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
 const aim=(joint,tip,to)=>{root.updateWorldMatrix(true,true);const from=position(tip).sub(position(joint)).normalize(),toward=to.clone().sub(position(joint)).normalize(),q=new T.Quaternion().setFromUnitVectors(from,toward);joint.quaternion.copy(joint.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q.multiply(joint.getWorldQuaternion(new T.Quaternion()))));};
 aim(start,middle,elbow);aim(middle,end,target);
}
// First pull loads a 45-degree cut. Holding the trigger then saws
// between level and 15 degrees without returning to the initial wind-up.
export function chainsawCutAngle(time){
 const t=Math.max(0,time);
 if(t<.55)return (45*(1-smooth(t/.55)))*Math.PI/180;
 const phase=(t-.55)%.6;
 return 15*(phase<.3?smooth(phase/.3):1-smooth((phase-.3)/.3))*Math.PI/180;
}
// Screen-space velocity is negative upward. Start releasing the jump pose
// before the apex and finish as the descent gains speed.
export function airborneFallWeight(velocityY){return smooth((velocityY+180)/440);}
// Deliberate contact beats: brisk compression from the ground, a short
// load-bearing hold, then a slower recovery. Time is local to the action.
export function landingCompression(time,running=false){
 const peak=running?.075:.15,hold=running?.105:.23,end=running?.42:.56;
 return smooth(time/peak)*(1-smooth((time-hold)/(end-hold)));
}
// Not an airborne run cycle: the lead knee lifts and then both boots reach
// back towards the floor as descent gathers speed. The same continuous
// velocity envelope is used on both sides of the jump/fall state boundary.
export function sampleAirborneLeg(lead,descent,tuck,travel){
 const reach=smooth((descent-.32)/.68);
 return lead?
  {lift:tuck+.21*(1-reach)+.05*reach,stride:(.34-.08*reach)*travel}:
  {lift:tuck*.68+.05*(1-reach),stride:(-.58+.42*reach)*travel};
}
export function groundTurnWeight(time){return smooth(time/.055)*(1-smooth((time-.055)/.145));}
function recoilBeat(time){return smooth(time/.065)*(1-smooth((time-.075)/.245));}
// Ease the foot into and out of ground contact, but keep its rearward
// travel nearly uniform while bearing weight. Uneven contact velocity
// looks like a skid against the stage even when the ankle stays low.
export function sampleSprintFoot(step,front,back,lift){
 const phase=((step%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/Math.PI;
 if(phase<1){
  const ease=.18,rate=1/(1-ease);
  const progress=phase<ease?rate*phase*phase/(2*ease):
   phase>1-ease?1-rate*(1-phase)**2/(2*ease):rate*(phase-ease/2);
  return {z:front-(front+back)*progress,y:0};
 }
 const swing=phase-1;
 return {z:-back+(front+back)*smooth(swing),y:lift*Math.sin(Math.PI*swing)**1.35};
}
// A gameplay run is not a loop played against a stationary reference:
// each foot moves backward under the moving actor during its brief support
// phase. Compute the support window from actual rig-units-per-second so
// it can shorten on faster surfaces without overextending the leg.
export function sampleTravelRunFoot(step,speed,period,unarmed=false){
 const phase=((step/(2*Math.PI)%1)+1)%1;
 const front=unarmed?.37:.40,back=unarmed?.58:.64,span=front+back,ease=.15;
 const duty=clamp(span/((1-ease)*Math.max(.01,speed)*period),.095,.44);
 if(phase<duty){
  const u=phase/duty,rate=1/(1-ease);
  const travel=u<ease?rate*u*u/(2*ease):u>1-ease?1-rate*(1-u)**2/(2*ease):rate*(u-ease/2);
  return {z:front-span*travel,y:0,planted:true};
 }
 const u=(phase-duty)/(1-duty);
 return {z:-back+span*smooth(u),y:(unarmed?.20:.25)*Math.sin(Math.PI*u)**1.35,planted:false,swing:u};
}
// A backward collapse, not a rigid rotation about the ankles. These beats
// are in seconds in the published one-shot death clip: buckle, drop, settle.
const DEATH_BEATS=[
 [0,0,0,0,0,0],
 [.18,.19,-.20,-.075,.30,.08],
 [.42,.48,-.75,-.19,.58,.29],
 [.68,.88,-1.44,-.32,.28,.82],
 [.78,1,-1.53,-.35,.16,.95],
 [.88,.975,-1.49,-.35,.18,.98],
 [1,1,-1.52,-.35,.16,1],
];
function applyGameplayDeath(rig,time,facing){
 const {bones,root}=rig,pelvis=bones.get('root');
 if(!pelvis)return {pitch:0,yaw:0,roll:0,recoil:0,crouch:0};
 const t=clamp(time,0,1);
 const end=DEATH_BEATS.findIndex(k=>k[0]>=t),a=DEATH_BEATS[Math.max(0,end-1)],b=DEATH_BEATS[end];
 // Monotone cubic tangents carry momentum through authored waypoints
 // instead of stopping dead between the buckle, drop, and impact.
 const m=(i,k)=>{
  if(i<=0||i>=DEATH_BEATS.length-1)return 0;
  const [l,c,r]=DEATH_BEATS.slice(i-1,i+2),left=(c[k]-l[k])/(c[0]-l[0]),right=(r[k]-c[k])/(r[0]-c[0]);
  return left*right<=0?0:2*left*right/(left+right);
 };
 const span=b[0]-a[0],u=span?(t-a[0])/span:0,u2=u*u,u3=u2*u;
 const value=k=>span?(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*span*m(end-1,k)+(-2*u3+3*u2)*b[k]+(u3-u2)*span*m(end,k):b[k];
 const [drop,pitch,back,knee,settle]=[1,2,3,4,5].map(value);
 const banks=facing<0?-1:1;
 const point=n=>{const j=bones.get(n);return j?root.worldToLocal(j.getWorldPosition(new T.Vector3())):null;};
 const rotate=(n,x=0,y=0,z=0)=>{const j=bones.get(n);if(j){j.rotation.x+=x;j.rotation.y+=y;j.rotation.z+=z;}};
 root.updateWorldMatrix(true,true);
 const feet=['L','R'].map(side=>({side,p:point('foot_'+side),q:bones.get('foot_'+side)?.getWorldQuaternion(new T.Quaternion())}));
 const hip=pelvis.position.y,lowestAnkle=Math.min(...feet.map(f=>f.p?.y??Infinity));
 const floor=Number.isFinite(lowestAnkle)?lowestAnkle-.065:0;
 pelvis.position.y=hip+(Math.max(.15,floor+.16)-hip)*drop;
 pelvis.position.z+=back;
 rotate('root',pitch,.10*banks*settle,-.11*banks*settle);
 rotate('spine02',.24*knee,0,.07*banks*settle);
 rotate('spine03',.28*knee-.06*settle,-.19*banks*settle);
 rotate('head',.12*knee+.10*settle,.23*banks*settle,-.09*banks*settle);
 const release=smooth((t-.18)/.31),useGround=smooth((t-.5)/.24);
 for(const f of feet){
  const sign=f.side==='L'?1:-1,diff=sign*banks;
  rotate('upperleg01_'+f.side,-knee*.86+(diff>0?.10:-.03)*settle,0,sign*.10*settle);
  rotate('lowerleg01_'+f.side,knee*(diff>0?1.15:.79));
  rotate('foot_'+f.side,-knee*.35+.11*settle,0,sign*.10*settle);
  if(f.p&&f.q&&release<1){
   root.updateWorldMatrix(true,true);
   const goal=f.p.clone().lerp(point('foot_'+f.side),release);
   limb(rig,'upperleg01_'+f.side,'lowerleg01_'+f.side,'foot_'+f.side,goal,new T.Vector3(sign*.12,0,1));
   const ankle=bones.get('foot_'+f.side);
   const q=ankle.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.q);
   ankle.quaternion.slerp(q,1-release);
  }
  const reach=Math.sin(Math.PI*smooth(t/.80));
  rotate('clavicle_'+f.side,-.12*reach,0,-sign*.12*settle);
  rotate('upperarm01_'+f.side,-.52*reach-.16*settle,sign*.10*settle,sign*(.15*reach+.34*settle));
  rotate('lowerarm01_'+f.side,.51*reach+.22*settle,0,sign*.12*settle);
  rotate('wrist_'+f.side,-.14*reach,.10*diff*settle,.12*sign*settle);
  for(const finger of [2,3,4,5])for(const j of [1,2,3])rotate(`finger${finger}-${j}_${f.side}`,.10*settle);
 }
 constrainGameplayJointRotations(rig,{forwardKnees:true});
 if(useGround&&Number.isFinite(floor)){
  const anchors=[['root',.10],['spine02',.13],['spine03',.14],['head',.095],
   ['foot_L',.065],['foot_R',.065],['lowerleg01_L',.055],['lowerleg01_R',.055],['wrist_L',.035],['wrist_R',.035]];
  const support=Math.min(...anchors.map(([n,r])=>(point(n)?.y??Infinity)-r));
  if(Number.isFinite(support))pelvis.position.y+=Math.max(0,floor-support)*useGround;
 }
 // After the torso lands, hands and boots finish the follow-through
 // against the same ground plane instead of holding a floating limb.
 const restContact=smooth((t-.59)/.36);
 if(restContact){
  for(const f of feet){
   const side=f.side,sign=side==='L'?1:-1,diff=sign*banks;
   root.updateWorldMatrix(true,true);
   const ankle=point('foot_'+side),wrist=point('wrist_'+side);
   if(ankle){
    const p=ankle.clone().lerp(new T.Vector3(sign*(diff>0?.20:.12),floor+(diff>0?.12:.075),Math.max(.18,ankle.z+.07)),restContact);
    limb(rig,'upperleg01_'+side,'lowerleg01_'+side,'foot_'+side,p,new T.Vector3(sign*.13,1,.04));
    if(f.q){
     const bone=bones.get('foot_'+side),q=bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.q);
     bone.quaternion.slerp(q,restContact);
    }
   }
   if(wrist){
    const p=wrist.clone().lerp(new T.Vector3(sign*(diff>0?.42:.32),floor+.06,wrist.z+(diff>0?-.11:.14)),restContact);
    limb(rig,'upperarm01_'+side,'lowerarm01_'+side,'wrist_'+side,p,new T.Vector3(sign,1,.14));
   }
  }
  // Recheck the settled solution after solving the late limb targets.
  constrainGameplayJointRotations(rig,{forwardKnees:true});
 }
 root.updateWorldMatrix(true,true);
 return {pitch:0,yaw:0,roll:0,recoil:0,crouch:Math.max(0,hip-pelvis.position.y)};
}
const recoveryPoseCache=new WeakMap();
export function applyGameplayPose(rig,{state='idle',locomotion=state,time=0,gaitTime=time,groundCycleTime,travelRunSpeed=0,terrainFootDelta=null,turnWeight=0,aimY=0,aimX=1,held=true,weaponMode='chainsaw',facing=1,velocityX=0,velocityY,combatAnimation=null,restraintWeight=0,mechanicalThrustWeight=0,mechanicalCutWeight=0,mechanicalDownwardWeight=0,mechanicalOverheadWeight=0,mechanicalSustainedWeight=0,mechanicalSustainedHeight=1.02,creatureReaction=null,caitBoostPose=null}={}){
 // Blend against the real underlying stance so recovery releases cleanly to
 // movement/weapon use. The controller keeps jump and other interruptions live.
 if(creatureReaction?.id==='ground-recovery'&&state!=='dead'&&!combatAnimation){
  const options={...arguments[1],creatureReaction:null},progress=clamp((creatureReaction.time||0)/GROUND_RECOVERY_DURATION,0,1),weight=smooth(progress/.12)*(1-smooth((progress-.82)/.18));
  const base=applyGameplayPose(rig,options);if(weight<=0)return base;
  let saved=recoveryPoseCache.get(rig);if(!saved){saved=new Map([...rig.bones].map(([name,bone])=>[name,{position:bone.position.clone(),rotation:bone.quaternion.clone()}]));recoveryPoseCache.set(rig,saved);}
  for(const [name,bone]of rig.bones){saved.get(name).position.copy(bone.position);saved.get(name).rotation.copy(bone.quaternion);}
  const {root,bones}=rig,position=name=>root.worldToLocal(bones.get(name).getWorldPosition(new T.Vector3())),feet=['L','R'].map(side=>position('foot_'+side)),footRotations=['L','R'].map(side=>bones.get('foot_'+side).getWorldQuaternion(new T.Quaternion())),floor=Math.min(...feet.map(p=>p.y));
  for(const [name,rest]of rig.rest){const bone=bones.get(name);bone.position.copy(rest.position);bone.quaternion.copy(rest.quaternion);}
  const pose=sampleGroundRecovery(progress),pelvis=bones.get('root');pelvis.position.y=floor+pose.hip;pelvis.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pose.pitch));
  root.updateWorldMatrix(true,true);
  for(const side of ['L','R']){
   const target=new T.Vector3(side==='L'?.13:-.13,floor,side==='L'?pose.leftFoot:pose.rightFoot);
   limb(rig,'upperleg01_'+side,'lowerleg01_'+side,'foot_'+side,target,new T.Vector3(0,0,1));
   const foot=bones.get('foot_'+side);foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(footRotations[side==='L'?0:1]));
  }
  const right=new T.Vector3(-.25,floor+pose.rightHandY,pose.rightHandZ),left=new T.Vector3(.30,floor+pose.leftHandY,pose.leftHandZ);
  limb(rig,'upperarm01_R','lowerarm01_R','wrist_R',right,new T.Vector3(-1,-.4,.3));
  limb(rig,'upperarm01_L','lowerarm01_L','wrist_L',left,new T.Vector3(1,-.2,-.3));
  // Keep the carrying hand closed; the other hand opens to support the rise.
  for(const finger of [2,3,4,5])for(const joint of [1,2,3]){const bone=bones.get(`finger${finger}-${joint}_R`);if(bone)bone.rotation.x+=.4;}
  constrainGameplayJointRotations(rig,{forwardKnees:true});
  for(const [name,bone]of bones){const rest=saved.get(name);bone.position.lerp(rest.position,1-weight);bone.quaternion.slerp(rest.rotation,1-weight);}
  constrainGameplayJointRotations(rig,{forwardKnees:true});root.updateWorldMatrix(true,true);
  const recovery={pitch:-.08,yaw:0,roll:0,recoil:0,crouch:Math.max(0,rig.rest.get('root').position.y-pelvis.position.y)};
  return Object.fromEntries(Object.keys(base).map(key=>[key,base[key]+((recovery[key]??base[key])-base[key])*weight]));
 }
 const reaction=sampleCreatureReaction(state==='dead'||combatAnimation||(creatureReaction?.id==='startled'&&['chainsaw','attack','flamethrower'].includes(state))||(['saw-lifted','saw-struggle','saw-withdrawal','saw-recoil','intangible-miss'].includes(creatureReaction?.id)&&weaponMode!=='chainsaw')?null:creatureReaction);
 const lowCut=held&&weaponMode==='chainsaw'&&!combatAnimation&&state!=='dead'?clamp(mechanicalCutWeight,0,1):0;
 const mechanicalAllowed=held&&weaponMode==='chainsaw'&&!combatAnimation&&state!=='dead',overhead=mechanicalAllowed?clamp(mechanicalOverheadWeight,0,1-lowCut):0,sustained=mechanicalAllowed?clamp(mechanicalSustainedWeight,0,1-lowCut-overhead):0,thrust=mechanicalAllowed?clamp(mechanicalThrustWeight,0,1-lowCut-overhead-sustained):0,cutWeight=lowCut+overhead+sustained+thrust;
 if(reaction.sawLifted){state='chainsaw';locomotion='idle';}
 const flipping=locomotion==='somersault';
 const flipTime=time;
 if(flipping){state='jump';locomotion='jump';velocityY=undefined;velocityX=0;}
 const dragging=locomotion==='dragRun';
 if(dragging){gaitTime=((gaitTime%(.36/.7))+(.36/.7))%(.36/.7);time=gaitTime;}
 const airborne=['jump','fall'].includes(locomotion);
 const brace=!airborne&&state!=='dead'?clamp(restraintWeight,0,1):0;
 const struggleArms=brace*(!['chainsaw','attack','flamethrower','ignitir','hurt'].includes(state)?1:0)*(1-cutWeight);
 const pull=Math.sin(gaitTime*9);
 const motionDriven=airborne&&Number.isFinite(velocityY);
 const airMix=airborne?(motionDriven?airborneFallWeight(velocityY):locomotion==='fall'?1:0):0;
 const fallWeight=['jump','fall'].includes(state)||state==='hurt'&&airborne?airMix:0;
 const {bones,root}=rig,t=Math.max(0,motionDriven&&['jump','fall'].includes(state)?gaitTime:time),breath=Math.sin(gaitTime*1.6);
 rig.mixer.stopAllAction();for(const [n,r] of rig.rest){const b=bones.get(n);b.position.copy(r.position);b.quaternion.copy(r.quaternion);b.scale.copy(r.scale);}
 if(state==='dead')return applyGameplayDeath(rig,time,facing);
 if(combatAnimation)return applyFinisherRig(rig,combatAnimation);
 if(locomotion==='walk'&&rig.walk){rig.mixer.clipAction(rig.walk).play();rig.mixer.setTime(gameplayWalkCycleTime(groundCycleTime??gaitTime)/WALK_CYCLE_SECONDS*rig.walk.duration);}
 const rotate=(name,x=0,y=0,z=0)=>{const b=bones.get(name);if(b){b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z;}};
 root.updateWorldMatrix(true,true);
 const feet=['L','R'].map(side=>({side,p:root.worldToLocal(bones.get('foot_'+side).getWorldPosition(new T.Vector3())),q:bones.get('foot_'+side).getWorldQuaternion(new T.Quaternion())}));
 const pelvis=bones.get('root');
 const crouch=Math.max(clamp(caitBoostPose?.compression||0,0,1)*(caitBoostPose?.role==='cait'?.43:.38),lowCut*.48,['crouch','crouchWalk'].includes(locomotion)?.34:locomotion==='land'?.17*Math.sin(Math.PI*clamp(t/.24,0,1)):0);
 pelvis.position.y-=crouch;pelvis.position.x+=Math.sin(gaitTime*.7)*.003;
 const landing=locomotion==='landBrace',runningLanding=['landRun','landRoll'].includes(locomotion);
 // Preserve exact legacy stances for aimed/contact actions, restraints,
 // and authored injury reactions. Ordinary moves get the weight pass.
 const weightPass=['idle','walk','run','dash','brake','land','landBrace','landRun','jump','fall','hurt'].includes(state)&&
  cutWeight===0&&reaction.weight<=0&&brace===0;
 const landingWeight=landing?(weightPass?landingCompression(t):Math.sin(Math.PI*clamp(t/.56,0,1))):0;
 const impact=runningLanding?(weightPass?landingCompression(t,true):1-smooth(t/.42)):0;
 const braking=locomotion==='brake',brakeWeight=braking?(weightPass?smooth(t/.055)*(1-smooth((t-.065)/.195)):1-smooth(t/.26)):0;
 const relaxed=(state==='idle'&&locomotion==='idle')||braking;
 const pivotWeight=weightPass&&!airborne?clamp(turnWeight,0,1):0;
 const injury=state==='hurt'&&weightPass?recoilBeat(t):0;
 const stationaryHeavyAttack=['chainsaw','flamethrower'].includes(state)&&['idle',state].includes(locomotion);
 const unarmed=!held&&weaponMode==='unarmed';
 const ready=held&&(relaxed||stationaryHeavyAttack)&&['chainsaw','flamethrower'].includes(weaponMode);
 if(relaxed||ready){
  pelvis.position.y-=(unarmed?.015:ready?.04:.12)-breath*.009;
  if(ready)pelvis.position.z-=.015+brakeWeight*.06;
  if(braking)pelvis.position.y-=brakeWeight*.035;
  for(const foot of feet){
   const front=foot.side===(ready&&facing<0?'R':'L');
   foot.p.z+=front?(unarmed?.07:ready?.25:.23):(unarmed?-.07:ready?-.39:-.23);
  }
  rotate('spine03',.05+breath*.02);
  rotate('spine02',breath*.018);
 }
 const sprint=locomotion==='run'||dragging||locomotion==='dash'||runningLanding;
 const travelRun=weightPass&&(locomotion==='run'||locomotion==='landRun')&&travelRunSpeed>0&&velocityX*facing>0;
 const cycleTime=groundCycleTime??gaitTime,sprintTime=gameplaySprintTime(cycleTime),sprintPhase=sprintTime*Math.PI*2/(locomotion==='dash'?DASH_CYCLE_SECONDS:RUN_CYCLE_SECONDS);
 if(sprint){
  const cutStride=1-.75*lowCut;
  const dash=locomotion==='dash',phase=sprintPhase;
  // Translate the support path without compressing its velocity. Shorten
  // the rear reach only during swing, leaving the plant/lift transitions continuous.
  const uphillLead=travelRun&&state==='run' ? .22*(terrainFootDelta?.uphillLead??0) : 0;
  const load=(1-Math.cos(phase*2))*.5;
  pelvis.position.y-=((weightPass?(dash?.162:.072)+.047*load:(dash?.19:.10)-.025*Math.sin(phase*2))+impact*.10)*(1-lowCut);
  rotate('root',((unarmed?(dash?.35:.18):dragging?.72:dash?.68:.48)+impact*.18)*cutStride,Math.sin(sprintPhase)*.045*cutStride);
  for(const foot of feet){
   const step=phase+(foot.side==='L'?0:Math.PI);
   const track=travelRun?sampleTravelRunFoot(step,travelRunSpeed,gameplayGroundPeriod('run'),unarmed):
    sampleSprintFoot(step,unarmed?.45:dash?.40:.42,unarmed?.65:1.08,dash?.40:.30);
   const swing=track.swing??0;
   const reach=uphillLead*(.58+.58*smooth(swing/.19)*(1-smooth((swing-.25)/.63)));
   foot.p.z+=(track.z+reach)*cutStride;
   foot.p.y+=track.y*cutStride;
   // Preserve the intended swing clearance while matching the local
   // contact height. Only a dedicated native Lab run supplies this sampler.
   if(travelRun&&state==='run'&&terrainFootDelta){
    const worldX=root.localToWorld(foot.p.clone()).x;
    const scale=root.getWorldScale(new T.Vector3()).y;
    const terrain=terrainFootDelta(worldX)/Math.max(.01,scale);
    const support=track.planted?1:1-.66*smooth(track.y/(unarmed?.20:.25));
    foot.p.y+=clamp(terrain,-.49,.49)*support;
   }
  }
 }
 rotate('spine03',crouch*.25+(dragging?.08:locomotion==='run'?.12:0)+breath*.008,Math.sin(t*.5)*.008);
 rotate('spine02',breath*.012);rotate('head',Math.sin(t*.63)*.012,Math.sin(t*.31)*.018);
 if(locomotion==='backpedal'){
  const phase=gaitTime*Math.PI*2/.8;pelvis.position.y-=.055;rotate('spine03',-.10);
  for(const foot of feet){const step=phase+(foot.side==='L'?0:Math.PI);foot.p.z+=.38*Math.cos(step);foot.p.y+=.16*Math.max(0,Math.sin(step));}
 }
 if(locomotion==='dragged'){
  const direction=(Math.sign(velocityX)||-facing)*facing,phase=gaitTime*Math.PI*2/1.1;
  pelvis.position.y-=.10;rotate('spine03',-.16);
  for(const foot of feet){
   const step=phase+(foot.side==='L'?0:Math.PI);
   foot.p.z+=-direction*.14+direction*Math.cos(step)*.13;
   foot.p.y+=Math.max(0,-Math.sin(step))*.025;
  }
 }
 if(locomotion==='crouchWalk'){
  const phase=gaitTime*Math.PI*2/.9;
  for(const foot of feet){const step=phase+(foot.side==='L'?0:Math.PI),stride=Math.cos(step),direction=velocityX*facing<0?-1:1;foot.p.z+=(stride>0?.22*stride:.48*stride)*direction;foot.p.y+=.08*Math.max(0,-Math.sin(step));}
  pelvis.position.z+=.018;rotate('spine03',.18,Math.sin(phase)*.055);
 }
 const jumpRun=Math.abs(velocityX)>90,jumpPose=locomotion==='jump'&&!jumpRun,fallPose=locomotion==='fall';
 if(locomotion==='jump'||locomotion==='fall'){
  const tuck=(motionDriven?.22:.22*smooth(t/.16))*(1-airMix)+.09*airMix;
  for(const foot of feet){
   if(jumpPose){const trailing=foot.side===(facing<0?'R':'L');foot.p.y+=tuck+(trailing?-.18:.06);foot.p.z+=trailing?-1.08:.18;}
   else{foot.p.y+=tuck;foot.p.z+=foot.side==='L'&&!jumpRun?-1.08:foot.side==='R'&&!jumpRun?0.18:0;}
   if(jumpRun&&weightPass){
    const forward=(velocityX*facing)<0?-1:1,lead=foot.side===(forward<0?'R':'L');
    const boot=sampleAirborneLeg(lead,airMix,tuck,smooth(Math.abs(velocityX)/180));
    foot.p.y+=boot.lift-tuck;foot.p.z+=boot.stride*forward;
   }else if(jumpRun){
    const swing=Math.sin(gaitTime*Math.PI*2/.34)*(foot.side==='L'?1:-1);
    if(swing>0){foot.p.z+=.82*swing;foot.p.y+=.48*swing;}else{foot.p.z+=1.12*swing;foot.p.y+=.08*swing;}
   }
  }
  rotate('spine03',jumpRun?(weightPass?.27-.22*airMix:.3):-.06+.13*airMix);
 }
 if(flipping){
  const tuck=smooth(flipTime/.12)*(1-smooth((flipTime-.42)/.18));
  for(const foot of feet){const restFoot=root.worldToLocal(bones.get('foot_'+foot.side).getWorldPosition(new T.Vector3()));foot.p.copy(restFoot);foot.p.y+=.44*tuck;foot.p.z+=.20*tuck;}
  rotate('spine03',.20*tuck);rotate('head',.12*tuck);
 }
 if(state!=='dead'&&(state!=='fall'||motionDriven))rotate('root',0,(facing<0?1:-1)*(ready?Math.PI/4:relaxed?.22:.10)*(1-fallWeight));
 if(landing){
  pelvis.position.y-=landingWeight*.48;
  rotate('spine03',landingWeight*1.05);
 }
 if(thrust>0){rotate('spine03',.16*thrust);rotate('spine02',.10*thrust);}
 if(reaction.weight>0){
  rotate('spine03',(reaction.startled?-.16:reaction.intangibleMiss?.14:reaction.sawStruggle?-.06-.06*reaction.strugglePull:reaction.sawWithdrawal?-.18:reaction.sawRecoil?-.18:-.28)*reaction.weight);rotate('spine02',-.10*reaction.weight);rotate('head',(reaction.startled?-.10:.18)*reaction.weight);
  if(reaction.lifted)for(const foot of feet){
   const neutral=root.worldToLocal(bones.get('foot_'+foot.side).getWorldPosition(new T.Vector3()));
   foot.p.lerp(new T.Vector3(neutral.x,neutral.y+(foot.side==='L'?.24:.14),neutral.z+.18),reaction.weight);
  }
 }
 if(pivotWeight){pelvis.position.y-=pivotWeight*.027;rotate('root',-.046*pivotWeight,facing*.065*pivotWeight);}
 if(injury&&!airborne){pelvis.position.y-=injury*.035;pelvis.position.z-=injury*.035;}
 if(locomotion!=='walk'&&locomotion!=='dead')for(const foot of feet){
  foot.p.x=(foot.side==='L'?1:-1)*(ready?.105:relaxed?.16:.10);
  limb(rig,'upperleg01_'+foot.side,'lowerleg01_'+foot.side,'foot_'+foot.side,foot.p,ready&&foot.side===(facing<0?'L':'R')?new T.Vector3(facing<0?1:-1,0,1):new T.Vector3(0,0,1));
  bones.get('foot_'+foot.side).quaternion.copy(bones.get('foot_'+foot.side).parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(foot.q));
 }
 if(braking){rotate('spine03',-.20*brakeWeight);rotate('head',.12*brakeWeight);}
 if(locomotion==='dash')rotate('spine03',.22);
 if(sprint){
  // Drive the shoulder girdle against the hips while keeping eyes ahead.
  rotate('spine02',0,.16+Math.sin(sprintPhase)*.12);
  rotate('head',locomotion==='dash'?-.38:-.24,-.12);
 }
 if(state!=='dead'&&(state!=='fall'||motionDriven)){
  // Three-quarter presentation: chest opens toward the camera on either facing.
  const towardCamera=facing<0?1:-1;
  rotate('spine03',0,towardCamera*(sprint?.28:ready?0:.48)*(1-fallWeight));
  rotate('head',0,-towardCamera*(ready?Math.PI/4:.28)*(1-fallWeight));
 }
 if(brace>0){rotate('spine03',(-.20+pull*.035)*brace);rotate('spine02',0,Math.sin(gaitTime*4.5)*.035*brace);rotate('head',.10*brace);}
 if(pivotWeight){rotate('spine03',.055*pivotWeight,-facing*.12*pivotWeight);rotate('head',0,facing*.12*pivotWeight);}
 if(injury){rotate('spine03',-.23*injury,.12*injury);rotate('spine02',-.12*injury);rotate('head',.18*injury,-.08*injury);}
 else if(state==='hurt'&&!weightPass)rotate('spine03',-.14*Math.sin(Math.PI*clamp(t/.32,0,1)),.08);
 const heavy=weaponMode==='chainsaw'||weaponMode==='flamethrower';
 const aimedFlame=held&&weaponMode==='flamethrower'&&['flamethrower','attack'].includes(state);
 // Dash attacks keep the stride-driven two-handed carry instead of the cut overlay.
 const dashSaw=locomotion==='dash'&&weaponMode==='chainsaw'&&['chainsaw','attack'].includes(state);
 const carrying=sprint&&(['run','dragRun','dash','landRun','landRoll'].includes(state)||dashSaw);
 const lowReady=held&&heavy&&(state==='idle'&&locomotion==='idle'||braking);
 const bracedGrip=held&&ready;
 const weaponPhase=gameplaySprintTime(cycleTime)*Math.PI*2/(locomotion==='dash'?.28:.36),pump=Math.cos(weaponPhase),carryPump=pump<-.82?-.82+.18*smooth((pump+1)/.18):pump;
 let basePitch=lowReady?-.12:carrying?.30-.48*pump:clamp(Math.atan2(aimY,Math.max(.05,Math.abs(aimX)))-(heavy&&state==='chainsaw'?chainsawCutAngle(t):0),-1.45,1.15);
 let baseYaw=lowReady?0:carrying&&held&&heavy?Math.sin(sprintPhase)*.32:0;
 let baseRoll=lowReady?-.04:carrying&&held&&heavy?Math.sin(sprintPhase)*.12:0;
 if((locomotion==='jump'||locomotion==='fall')&&held&&heavy){basePitch=Math.max(basePitch,.8*(1-airMix));baseYaw=0;baseRoll=0;}
 // +X is the character's left and +Z is forward. Match the foot cycle:
 // left foot forward = level/5 degrees left; right = 20 down/90 left.
 // YXZ keeps the downward tilt at full sideways yaw; expose XYZ for sockets.
 if(carrying&&held&&heavy&&['run','dash'].includes(locomotion)){
  const stride=(1-pump)/2;
  const orientation=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(
   new T.Euler(20*stride*Math.PI/180,(5+85*stride)*Math.PI/180,0,'YXZ')),'XYZ');
  basePitch=orientation.x;baseYaw=orientation.y;baseRoll=orientation.z;
 }
 if(landing||runningLanding){basePitch=landing?.82:-.52;baseYaw=0;baseRoll=0;}
 if(dragging&&held&&heavy&&!aimedFlame){
  const heading=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(.85,Math.PI,0,'YXZ')),'XYZ');
  basePitch=heading.x;baseYaw=heading.y;baseRoll=heading.z;
 }
 if(locomotion==='crouchWalk'&&held&&heavy){
  const step=gaitTime*Math.PI*2/.9;
  basePitch+=Math.sin(step)*.07;baseYaw+=Math.cos(step)*.10;baseRoll+=Math.sin(step)*.035;
 }
 // Firing keeps the nozzle on the selected aim while locomotion animates below.
 if(aimedFlame){basePitch=Math.atan2(aimY,Math.abs(aimX));baseYaw=0;baseRoll=0;}
 let pitch=basePitch*(1-fallWeight)+(-.62+Math.sin(gaitTime*5)*.05)*fallWeight;
 let yaw=baseYaw*(1-fallWeight)-.55*fallWeight,roll=baseRoll*(1-fallWeight)-.18*fallWeight;
 if(struggleArms>0){pitch+=(.55-pitch)*struggleArms;yaw*=1-struggleArms;}
 if(reaction.weight>0){if(reaction.sawStruggle)pitch+=.025*reaction.strugglePull*reaction.weight;else if(reaction.intangibleMiss)pitch+=.22*reaction.weight;else if(reaction.sawWithdrawal)pitch-=.10*reaction.weight;else if(reaction.sawRecoil)pitch-=.30*reaction.weight;else{pitch+=((reaction.startled?.35:.65)-pitch)*reaction.weight;yaw*=1-reaction.weight;roll*=1-reaction.weight;}}
 pitch=pitch*(1-cutWeight)+(.06+1.19*clamp(mechanicalDownwardWeight,0,1)+Math.sin(gaitTime*9)*.025)*lowCut+(-1.05+Math.sin(gaitTime*8)*.025)*overhead+Math.sin(gaitTime*9)*.02*sustained+.03*thrust;yaw*=1-cutWeight;roll*=1-cutWeight;
 const recoil=state==='flamethrower'?Math.sin(t*24)*.008:state==='ignitir'?-.055*Math.sin(Math.PI*clamp(t/.6,0,1)):state==='chainsaw'?Math.sin(t*10)*.025:0;
 const pivot=new T.Vector3(0,1.08-crouch,0),aim=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll));
 for(const side of ['L','R']){
  const clavicle=bones.get('clavicle_'+side);if(clavicle){clavicle.position.y+=breath*(relaxed?.008:.002);clavicle.position.x+=(side==='L'?1:-1)*.012;}
  const target=held&&state!=='dead'
   ?new T.Vector3(side==='R'?-.16:-.11,side==='R'?.02:.18,side==='R'?.39:.53)
   :new T.Vector3(side==='R'?-.27:.27,-.16,.20);
  if(unarmed&&!airborne&&!landing){
   const moving=['walk','run','dash','dragRun','crouchWalk','landRun'].includes(locomotion);
   const phase=sprint?sprintPhase:cycleTime*Math.PI*2/(locomotion==='crouchWalk'?.9:WALK_CYCLE_SECONDS);
   const swing=moving?Math.cos(phase+(side==='L'?Math.PI:0)):0;
   target.set(side==='R'?-.3:.3,(sprint?1.05:.83)-crouch+breath*.006+(sprint?.10:.035)*swing,(sprint?.16:.02)+(sprint?.32:locomotion==='walk'?.20:.09)*swing);
  }else if(aimedFlame&&(!bracedGrip||Math.abs(aimY)>0)){
   target.set(side==='R'?0:.12,side==='R'?0:-.025,side==='R'?0:.38).applyQuaternion(aim).add(new T.Vector3(-.18,1.05-crouch+.45*Math.max(0,Math.sin(pitch)),.20+recoil));
  }else if(flipping){
   target.set(side==='R'?-.18:-.08,side==='R'?1.16:1.36,side==='R'?.24:.37);
  }else if(dragging){
   // Rear arm carries the weight; the free arm drives forward against the stride.
   target.set(side==='R'?-.38:.32,side==='R'?.90:1.05+.12*pump,side==='R'?-.22:.32-.24*pump);
  }else if(landing){
   // Keep the saw hand braced above the free hand while the left palm absorbs
   // impact. The weapon still dips forward through its own pitch below.
   target.set(side==='R'?-.06:.30,side==='R'?1.02-landingWeight*.39:1.18-landingWeight*1.16,.30+landingWeight*(side==='R'?.16:.24));
  }else if((jumpPose||fallPose)&&held&&heavy&&side==='R'){
   target.set(-.08,-.22,.28).applyQuaternion(aim).add(new T.Vector3(-.18,.98,.20));
  }else if((jumpPose||fallPose)&&held&&heavy&&side==='L'){
   target.set(.30,-.44,-.12).add(pivot);
  }else if(carrying&&held&&heavy){
   // Both grips ride the same swinging weapon frame throughout the stride.
   target.set(side==='R'?0:.10,side==='R'?0:.20,side==='R'?0:.13);
   target.applyQuaternion(aim).add(new T.Vector3(-.08+Math.sin(weaponPhase)*.10,.89+.16*carryPump,.18+.20*carryPump));
  }else if(carrying){
   // Free arm counter-swings; the carrying hand and weapon travel together.
   const swing=side==='R'?pump:-pump;
   target.set(side==='R'?-.30:.30,.88+.13*swing,.26+.25*swing);
  }else if(bracedGrip){
   // Trigger grip beside the right hip; left palm cradles the fore-end.
   target.set(side==='R'?0:.12,side==='R'?0:-.025,side==='R'?0:.38);
   target.applyQuaternion(aim).add(new T.Vector3(stationaryHeavyAttack&&facing<0?-.10:-.22,.97+breath*.009+(stationaryHeavyAttack?(facing<0?.18:.06):0),-.02+recoil-(stationaryHeavyAttack&&facing<0?.12:0)));
  }else if(held&&heavy){
   // Hip-height rear grip and a forward support grip: bent elbows carry the
   // weight close to the body. Rotate both hands about the rear grip for cuts.
   target.set(side==='R'?0:.10,side==='R'?0:.20,side==='R'?0:.13);
   target.applyQuaternion(aim).add(new T.Vector3(
    sprint?-.23+Math.sin(sprintPhase)*.025:-.18,
    (sprint?.90:.99)-crouch,
    (sprint?.38:.22)+recoil));
   target.y+=breath*(relaxed?.009:.003)+(sprint?Math.sin(gameplaySprintTime(gaitTime)*26)*.008:0);
  }else{
   target.z+=recoil;target.y+=breath*.003;target.applyQuaternion(aim).add(pivot);
  }
  if(cutWeight>0){const grip=new T.Vector3(side==='R'?0:.12,side==='R'?0:-.025,side==='R'?0:.38).applyQuaternion(aim).add(new T.Vector3(-.18,((.48+.14*clamp(mechanicalDownwardWeight,0,1))*lowCut+1.40*overhead+clamp(Number.isFinite(mechanicalSustainedHeight)?mechanicalSustainedHeight:1.02,1.02,1.4)*(sustained+thrust))/cutWeight,.15+.23*thrust/cutWeight+Math.sin(gaitTime*9)*.018));target.lerp(grip,cutWeight);}
  if(locomotion==='crouchWalk'){
   const step=gaitTime*Math.PI*2/.9;
   if(held&&heavy){target.x+=Math.cos(step)*.045;target.y+=Math.sin(step*2)*.025;target.z+=Math.sin(step)*.075;}
   else{const swing=Math.sin(step+(side==='L'?Math.PI:0));target.z+=swing*.16;target.y+=Math.abs(swing)*.035;}
  }
  // As downward velocity builds, both arms rise into a protective fall pose.
  // The right hand keeps its grip on the saw while the left releases its support.
  if(airborne&&['jump','fall'].includes(state)&&held&&heavy)target.y+=1.25*airMix;
  if(fallWeight>0&&!jumpPose&&!(fallPose&&held&&heavy))target.lerp(new T.Vector3(side==='R'?-.32:.32,1.94+Math.sin(gaitTime*5+(side==='R'?0:1))*.025,.10),fallWeight);
  if(caitBoostPose?.role==='cait'&&unarmed){
   const lift=clamp(caitBoostPose.extension||0,0,1),load=clamp(caitBoostPose.compression||0,0,1);
   target.set(side==='R'?-.16:.16,.78-.30*load+1.10*lift,.49+.12*lift);
  }
  if(reaction.weight>0){if(reaction.sawStruggle){target.z-=.025*reaction.strugglePull*reaction.weight;target.y+=.012*reaction.strugglePull*reaction.weight;}else if(reaction.intangibleMiss){target.z+=.13*reaction.weight;target.y-=.06*reaction.weight;}else if(reaction.sawWithdrawal){target.z-=.22*reaction.weight;target.y+=.07*reaction.weight;}else if(reaction.sawRecoil){target.z-=.24*reaction.weight;target.y+=.08*reaction.weight;}else target.lerp(new T.Vector3(side==='R'?-.32:.48,side==='R'?1.05:reaction.startled?1.60:1.35,side==='R'?.24:reaction.startled?.2:-.04),reaction.weight);}
  if(struggleArms>0)target.lerp(new T.Vector3(side==='R'?-.32:.43,side==='R'?.94:1.52+pull*.025,side==='R'?.25:.16+pull*.055),struggleArms);
  limb(rig,'upperarm01_'+side,'lowerarm01_'+side,'wrist_'+side,target,new T.Vector3(side==='R'?(bracedGrip?-.6:-1.6):(bracedGrip?.35:1.6),bracedGrip?-1.5:carrying&&heavy&&side==='L'?-1.5:sprint?-.1:-.4,carrying&&heavy&&side==='L'?.5:sprint?-1.2:1));
  if(held&&!(struggleArms>.5&&side==='L')&&!(!reaction.twoHanded&&reaction.weight>.5&&side==='L')&&(!dragging||aimedFlame||side==='R')&&(!landing||aimedFlame||side==='R')&&(fallWeight<1||side==='R')&&(!carrying||heavy||side==='R')&&!((jumpPose||fallPose)&&heavy&&!aimedFlame&&side==='L')){
   root.updateWorldMatrix(true,true);
   const wrist=bones.get('wrist_'+side),finger=bones.get('finger3-1_'+side);
   if(wrist&&finger){
    const from=finger.getWorldPosition(new T.Vector3()).sub(wrist.getWorldPosition(new T.Vector3())).normalize();
    const to=(bracedGrip&&side==='L'?new T.Vector3(.9,.15,.1):new T.Vector3(0,-.3,1)).applyQuaternion(aim).transformDirection(root.matrixWorld);
    const turn=new T.Quaternion().setFromUnitVectors(from,to);
    const grip=wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn.multiply(wrist.getWorldQuaternion(new T.Quaternion())));
    wrist.quaternion.slerp(grip,side==='L'?1-fallWeight:1);
   }
  }
  const handHolding=held&&!(struggleArms>.5&&side==='L')&&!(!reaction.twoHanded&&reaction.weight>.5&&side==='L')&&!(dragging&&!aimedFlame&&side==='L')&&!((jumpPose||fallPose)&&heavy&&!aimedFlame&&side==='L');
  for(const finger of [2,3,4,5])for(const joint of [1,2,3])rotate(`finger${finger}-${joint}_${side}`,handHolding?.32-(side==='L'?.22*fallWeight:0):.10);
 }

 constrainGameplayJointRotations(rig);
 if(dragging&&held&&heavy&&!aimedFlame){
  // The chain-bar tip trails behind at ground height despite the running bob.
  const hand=root.worldToLocal(bones.get('wrist_R').getWorldPosition(new T.Vector3()));
  const tipZ=1.24,tipY=.075;
  const down=Math.asin(clamp((hand.y-.015)/Math.hypot(tipZ,tipY),0,.98))+Math.atan2(tipY,tipZ);
  const heading=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(down,Math.PI,0,'YXZ')),'XYZ');
  pitch=heading.x;yaw=heading.y;roll=heading.z;
 }
 if(flipping){
  const angle=Math.PI*2*smooth(flipTime/.6),pelvis=bones.get('root');
  // Whole-body rotation is applied after joint limits: joints stay in a valid tuck.
  pelvis.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle));
  root.updateWorldMatrix(true,true);
  pitch=Math.atan2(Math.sin(pitch+angle),Math.cos(pitch+angle));
 }
 return {pitch,yaw,roll,recoil,crouch};
}

function applyFinisherRig(rig,animation){
 const pose=sampleFinisher(animation.id,animation.time,animation.role);if(!pose)return {pitch:0,yaw:0,roll:0,recoil:0,crouch:0};
 const {bones,root}=rig,rotate=(n,x=0,y=0,z=0)=>{const b=bones.get(n);if(b){b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z;}};
 root.updateWorldMatrix(true,true);
 const feet=['L','R'].map(side=>({side,p:root.worldToLocal(bones.get('foot_'+side).getWorldPosition(new T.Vector3()))}));
 const bootFoot=feet.find(f=>f.side==='R').p.clone();
 const restFeet=new Map(feet.map(f=>[f.side,f.p.clone()]));
 const pelvis=bones.get('root'),before=pelvis.matrixWorld.clone();
 bones.get('root').position.y+=pose.hip;rotate('root',0,pose.twist);rotate('spine03',pose.lean*(animation.id==='ddt'?.35:1));rotate('head',-pose.lean*.35);
 root.updateWorldMatrix(true,true);
 const spinTransform=root.matrixWorld.clone().invert().multiply(pelvis.matrixWorld).multiply(before.invert()).multiply(root.matrixWorld);
  for(const foot of feet){if(animation.id==='cait-flying-mount'&&animation.role==='companion'&&animation.time>=2.55&&animation.time<4.15){foot.p.x+=(foot.side==='L'?1:-1)*.12;foot.p.z-=.18;}foot.p.z+=foot.side==='L'?.12:-.2;if(pose.travel>0&&(animation.id!=='throw-kick-retrieve'||animation.time<.78)&&!(animation.id==='ddt'&&animation.time>=.32)){const stepTime=animation.id==='chin-stomp'?Math.min(animation.time,1.49):animation.time;const phase=stepTime*(animation.id==='eye-poke'?18:animation.id==='throw-kick-retrieve'?18:10)+(animation.id==='chin-stomp'?Math.PI*smooth((stepTime-1.02)/.47):0)+(foot.side==='L'?0:Math.PI);foot.p.z+=Math.cos(phase)*.24;foot.p.y+=Math.max(0,-Math.sin(phase))*.14*(animation.id==='chin-stomp'?1-smooth((animation.time-1.4)/.09):1);}if((animation.id==='boot'||animation.id==='stuck-boot'||animation.id==='impale-snap-boot'||animation.role==='companion')&&foot.side==='R'){foot.p.y+=pose.knee*.85;foot.p.z+=pose.knee*.35;}if(animation.id==='ddt'&&pose.sit){foot.p.z+=pose.sit*.3;foot.p.y+=pose.sit*.22;}if(animation.id==='ddt'&&pose.dropkick){foot.p.z+=pose.dropkick*.72;foot.p.y+=pose.dropkick*.34;}if(foot.side===(animation.id==='roundhouse'?'L':'R')&&pose.kick){if(animation.id==='boot'||animation.id==='stuck-boot'||animation.id==='impale-snap-boot'){foot.p.z+=pose.kick*1.15;foot.p.y+=pose.kick*.82;}else if(animation.id==='chin-stomp'){foot.p.z+=pose.kick*.88;foot.p.y+=pose.kick*1.08;}else if(animation.id==='roundhouse'){foot.p.z+=pose.kick*.9;foot.p.y+=pose.kick*.72;}else if(animation.id==='throw-kick-retrieve'){foot.p.z+=pose.kick*.7;foot.p.y+=pose.kick*.45;}else{foot.p.z+=pose.kick*.6;foot.p.y+=pose.kick*.92;}}if(animation.id==='throw-kick-retrieve'){
 const jump=smooth((animation.time-.78)/.12)*(1-smooth((animation.time-1.18)/.37));
 foot.p.y+=pose.hip+(.28+pose.knee*.2)*jump;
 if(foot.side==='R'){foot.p.z+=pose.kick*.25;}
 else{foot.p.z-=.24*jump;}
 if(animation.time>=1.55){foot.p.y+=.30-pose.hip;foot.p.z+=foot.side==='R'?.32:.10;}
 }if(pose.sweep){foot.p.y+=.12;foot.p.z+=foot.side==='R'?pose.sweep*.95:0;foot.p.x+=foot.side==='R'?-.22:.12;}if(animation.role==='companion'){if(!(animation.id==='cait-flying-mount'&&animation.time>=2.55&&animation.time<4.35))foot.p.y+=pose.hip;if(animation.id==='cait-vault'&&pose.enemy[1]>.1&&foot.side==='L'){foot.p.y+=.45;foot.p.z-=.3;}else foot.p.z+=foot.side==='L'?-.2:0;}if(animation.id==='ddt'&&pose.bodyRoll){
  const straight=restFeet.get(foot.side).clone();straight.y+=pose.hip;
  foot.p.lerp(straight,Math.min(1,Math.abs(pose.bodyRoll)/(Math.PI/2)));
 }const pole=new T.Vector3(animation.id==='roundhouse'?(foot.side==='L'?.22:-.22):0,0,1);if(animation.id==='roundhouse'||animation.id==='sweep-impale'){const tuck=smooth(animation.time/.16)*(1-smooth((animation.time-.46)/.36));const bend=foot.side==='L'?tuck*(1-smooth((animation.time-.30)/.16)):tuck;foot.p.y+=.3*bend;foot.p.z-=.12*bend;foot.p.applyMatrix4(spinTransform);pole.transformDirection(spinTransform);}limb(rig,'upperleg01_'+foot.side,'lowerleg01_'+foot.side,'foot_'+foot.side,foot.p,pole);}
 if(animation.id==='boot'&&animation.time>.2&&animation.time<.23){
  // Interpolate valid endpoint joint angles, avoiding the IK bend-plane flip
  // when the tucked ankle passes near the hip during the fast extension.
  const names=['upperleg01_R','lowerleg01_R'];
  const solve=(knee,kick)=>{
   names.forEach(n=>bones.get(n).quaternion.copy(rig.rest.get(n).quaternion));
   const target=bootFoot.clone().add(new T.Vector3(0,knee*.85+kick*.82,-.2+knee*.35+kick*1.15));
   limb(rig,...names,'foot_R',target,new T.Vector3(0,0,1));
   return names.map(n=>{clampGameplayBone(rig,n,bones.get(n),true);return new T.Euler().setFromQuaternion(rig.rest.get(n).quaternion.clone().invert().multiply(bones.get(n).quaternion),'XYZ');});
  };
  const from=solve(.82,0),to=solve(.05,1.15),t=smooth((animation.time-.2)/.03);
  names.forEach((n,i)=>{const a=from[i],b=to[i];bones.get(n).quaternion.copy(rig.rest.get(n).quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t)));});
 }
 const aim=new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll)),right=new T.Vector3(...pose.hand);
 if(animation.id==='eye-poke'&&animation.time>.65){
  // Bring the saw into the shared reach of both arms as the poking hand returns.
  const held=right.clone(),offset=new T.Vector3(.12,.12,.27).applyQuaternion(aim);
  root.updateWorldMatrix(true,true);
  for(let i=0;i<4;i++)for(const side of ['R','L']){
   const points=['upperarm01_','lowerarm01_','wrist_'].map(n=>root.worldToLocal(bones.get(n+side).getWorldPosition(new T.Vector3())));
   const reach=points[0].distanceTo(points[1])+points[1].distanceTo(points[2])-.015;
   const target=held.clone().add(side==='L'?offset:new T.Vector3()),delta=target.sub(points[0]);
   if(delta.length()>reach)held.add(delta.clone().setLength(reach).sub(delta));
  }
  right.lerp(held,smooth((animation.time-.65)/.3));
 }
 // Repeated small pressure strokes keep prolonged cuts visibly moving.
 if(['slow-split','lift-split','chin-stomp'].includes(animation.id)&&animation.time>.7)right.z+=Math.sin(animation.time*28)*.018;
 for(const side of ['R','L']){
  const supportGrip=new T.Vector3(.12,.12,.27).applyQuaternion(aim).add(right);
  const goal=side==='R'?right:pose.left?new T.Vector3(...pose.left):supportGrip;
  if(side==='L'&&animation.id==='eye-poke'&&animation.time>.65)goal.lerp(supportGrip,smooth((animation.time-.65)/.3));
  limb(rig,'upperarm01_'+side,'lowerarm01_'+side,'wrist_'+side,goal,new T.Vector3(side==='R'?-1:1,-.6,.4));
  for(const finger of [2,3,4,5])for(const joint of [1,2,3])rotate(`finger${finger}-${joint}_${side}`,animation.id==='rock-paper-scissors'&&side==='R'&&pose.gesture>.5?0:animation.id==='throw-kick-retrieve'&&animation.time>=.38&&animation.time<1.85?.08:animation.id==='eye-poke'&&side==='L'&&finger<4?0:animation.role==='companion'&&['cait-chest-punch','cait-heart-pull','cait-flying-mount'].includes(animation.id)?(['cait-chest-punch','cait-heart-pull'].includes(animation.id)&&animation.time>=3.25?.1:.95):.4);
 }
  if(animation.id==='rock-paper-scissors'&&pose.gesture>.5)rotate('wrist_R',-.65,0,0);
  constrainGameplayJointRotations(rig,{forwardKnees:['boot','impale-snap-boot'].includes(animation.id)});// The weapon mount counter-rotates against the wrist to hold aim, so feed the torso
  // twist back into its heading during a roundhouse to keep the saw riding with Rob.
  if(animation.id==='ddt'&&pose.bodyRoll){
   pelvis.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pose.bodyRoll));
   root.updateWorldMatrix(true,true);
  }
  if(animation.id==='cait-high-head-kick'&&animation.role==='companion')alignHeadKickFoot(rig,animation.time);
  return {pitch:pose.pitch+pose.bodyRoll,yaw:pose.yaw+(animation.id==='roundhouse'?pose.twist:0),roll:pose.roll,recoil:0,crouch:-pose.hip};
}

export function reachGameplayHand(rig,side,worldGoal){
 const goal=rig.root.worldToLocal(worldGoal.clone());
 limb(rig,'upperarm01_'+side,'lowerarm01_'+side,'wrist_'+side,goal,new T.Vector3(side==='R'?-1:1,-.6,.4));
 for(const name of ['upperarm01_'+side,'lowerarm01_'+side])clampGameplayBone(rig,name,rig.bones.get(name));
 rig.root.updateWorldMatrix(true,true);
}

// Contact correction shares the same joint limits as normal gameplay posing.
export function reachGameplayFoot(rig,side,worldGoal){
 const goal=rig.root.worldToLocal(worldGoal.clone());
 limb(rig,'upperleg01_'+side,'lowerleg01_'+side,'foot_'+side,goal,new T.Vector3(0,0,1));
 for(const name of ['upperleg01_'+side,'lowerleg01_'+side])clampGameplayBone(rig,name,rig.bones.get(name));
 constrainGameplayLegClearance(rig);rig.root.updateWorldMatrix(true,true);
}

// Heel leads the high kick; keep toes raised rather than inheriting the hip twist.
export function alignHeadKickFoot(rig,time){
 const weight=smooth((time-1.75)/.25)*(1-smooth((time-2.23)/.37));if(!weight)return;
 const foot=rig.bones.get('foot_R'),toe=rig.bones.get('toe3-1_R');if(!foot||!toe)return;
 rig.root.updateWorldMatrix(true,true);
 const from=toe.getWorldPosition(new T.Vector3()).sub(foot.getWorldPosition(new T.Vector3())).normalize();
 const toward=new T.Vector3(0,1,.15).transformDirection(rig.root.matrixWorld);
 const turn=new T.Quaternion().setFromUnitVectors(from,toward);
 const goal=foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn.multiply(foot.getWorldQuaternion(new T.Quaternion())));
 foot.quaternion.slerp(goal,weight);clampGameplayBone(rig,'foot_R',foot);rig.root.updateWorldMatrix(true,true);
}
