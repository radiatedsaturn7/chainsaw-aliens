import * as T from '../ui/characterStudio/vendor/three.module.js';
import {PERFORMANCE_CLIPS} from './SceneDirection.js';
export const CINEMATIC_ANIMATIONS=Object.freeze(['idle_breathe','idle_look_around','listen_attentive','talk_calm','talk_emphatic','talk_quiet','sit_idle','sit_talk']);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function speechEnvelope(time,duration){return smooth(time/.18)*smooth((duration-time)/.22);}
export function performanceSample(direction,character){
 const speaking=direction.speaker===character,weight=speaking?speechEnvelope(direction.lineTime,direction.lineDuration):0;
 const t=direction.time,phase=character==='rob'?1.7:0;
 // Caption-timed syllabic motion, not phoneme-level lip sync. Existing voice audio is untouched.
 const syllable=Math.max(0,Math.sin(direction.lineTime*15.7)+.4*Math.sin(direction.lineTime*27.1));
 const quiet=direction.performance==='quiet',emphatic=['upset','detailed'].includes(direction.performance);
 return {clip:PERFORMANCE_CLIPS[speaking?direction.performance:direction.speaker?'listen':'idle']||PERFORMANCE_CLIPS.idle,
  animation:direction.seated?(speaking?'sit_talk':'sit_idle'):speaking?(quiet?'talk_quiet':emphatic?'talk_emphatic':'talk_calm'):direction.speaker?'listen_attentive':direction.setting==='summit'?'idle_look_around':'idle_breathe',
  speechWeight:weight,jaw:weight*syllable*(quiet?.065:.12),
  breath:Math.sin(t*1.65+phase)*.007,
  headPitch:Math.sin(t*(speaking?3.1:1.1)+phase)*(speaking?.023:.012),
  headYaw:direction.speaker&&!speaking?(character==='rob'?-.12:.12):Math.sin(t*.31+phase)*.035,
  seated:direction.seated};
}
function reach(actor,side,target){
 const hand=actor.bones.get('wrist_'+side);if(!hand)return;
 const goal=new T.Vector3(...target),handPosition=new T.Vector3(),origin=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),parent=new T.Quaternion(),world=new T.Quaternion(),delta=new T.Quaternion();
 for(let iteration=0;iteration<12;iteration++)for(const name of ['lowerarm01_'+side,'upperarm01_'+side]){
  const joint=actor.bones.get(name);if(!joint)continue;actor.root.updateWorldMatrix(true,false);hand.getWorldPosition(handPosition);joint.getWorldPosition(origin);a.copy(handPosition).sub(origin).normalize();b.copy(goal).sub(origin).normalize();delta.setFromUnitVectors(a,b);joint.getWorldQuaternion(world);joint.parent.getWorldQuaternion(parent);world.premultiply(delta).premultiply(parent.invert());joint.quaternion.slerp(world,.65);
 }
 actor.root.updateWorldMatrix(true,false);
}
export function applyCharacterPerformance(actor,direction,name){
 const sample=performanceSample(direction,name),clip=['providence-garage','map-table'].includes(direction.setting)?null:actor.clips.get(direction.activity==='walk'?'walk':sample.clip)||actor.clips.get('idle');
 actor.mixer.stopAllAction();
 for(const [name,rest] of actor.rest){const bone=actor.bones.get(name);bone.position.copy(rest.position);bone.quaternion.copy(rest.quaternion);bone.scale.copy(rest.scale);}
 if(clip){const action=actor.mixer.clipAction(clip);action.play();const at=direction.speaker===name?direction.lineTime:direction.time;actor.mixer.setTime(Math.max(0,at)%Math.max(.001,clip.duration));}
 const rotate=(name,x=0,y=0,z=0)=>{const b=actor.bones.get(name);if(b){b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z;}};

 rotate('spine02',sample.breath);rotate('head',sample.headPitch,sample.headYaw);rotate('jaw',sample.jaw);
 if(sample.seated){for(const side of ['L','R']){const thigh=actor.bones.get('upperleg01_'+side),calf=actor.bones.get('lowerleg01_'+side);if(thigh)thigh.rotation.x=-1.35;if(calf)calf.rotation.x=1.45;}}
 actor.root.position.y=sample.seated?-.43:0;
 if(direction.driving){actor.root.position.set(name==='cait'?-.38:.38,-.43-(name==='rob'?.20:.035),-3.5);actor.root.rotation.y=0;}
 actor.root.updateWorldMatrix(true,false);
 if(direction.driving&&name==='cait'){reach(actor,'R',[-.53,.88,-3.02]);reach(actor,'L',[-.23,.88,-3.02]);}
 if(direction.setting==='music-shop'&&name==='rob'){reach(actor,'R',[-.70,.84,.56]);reach(actor,'L',[-.15,1.18,.56]);}
 return sample;
}

export const GARAGE_IDLE_ACTIONS=Object.freeze([
 {id:'pockets-breathe',duration:10},{id:'settle-left',duration:9},
 {id:'settle-right',duration:11},{id:'horizon-scan',duration:12},
 {id:'partner-glance',duration:9},{id:'check-boots',duration:8},
 {id:'adjust-coat',duration:10},{id:'adjust-sleeve',duration:10},
 {id:'warm-hands',duration:12},{id:'rub-neck',duration:9},
 {id:'adjust-headwear',duration:10},{id:'stretch-shoulders',duration:11}
]);
export function garageActionSample(time,name){
 const order=name==='rob'?[0,1,3,6,4,2,9,5,10,7,11,8]:[4,2,7,0,10,3,8,1,5,11,6,9];
 const total=GARAGE_IDLE_ACTIONS.reduce((n,a)=>n+a.duration,0);let remaining=((time+(name==='rob'?0:3))%total+total)%total;
 for(const index of order){const action=GARAGE_IDLE_ACTIONS[index];if(remaining<action.duration)return {...action,time:remaining,weight:smooth(remaining/1.8)*smooth((action.duration-remaining)/1.8)};remaining-=action.duration;}
}
// Occasional small stance correction, separated by long settled holds.
export function garageFootSample(time,name,side){
 const t=((time+(name==='rob'?0:19))%72+72)%72;
 const movingSide=name==='rob'?'L':'R',start=18,back=53,duration=.42;
 const out=smooth((t-start)/duration),home=smooth((t-back)/duration),stance=side===movingSide?out-home:0;
 const active=side!==movingSide?null:t>=start&&t<start+duration?(t-start)/duration:t>=back&&t<back+duration?(t-back)/duration:null;
 const arc=active===null?0:Math.sin(Math.PI*active);
 return {x:0,y:arc*.015,z:stance?-.028*stance:0,pitch:active===null?0:Math.sin(Math.PI*2*active)*.035,yaw:0,stepping:active!==null};
}
export function garageIdleSample(time,name){
 const t=time+(name==='rob'?0:19),cycle=(t%72+72)%72;
 // Keep a supporting leg, with continuous small balance corrections between transfers.
 const weight=-.6+1.2*smooth((cycle-16)/.8)-1.2*smooth((cycle-51)/.8);
 const breath=Math.sin(t*(name==='rob'?1.38:1.55));
 const sway=Math.sin(t*.47)*.007+Math.sin(t*.83+1.1)*.003;
 return {weight,breath,glance:0,hipX:weight*.018+sway,hipZ:Math.sin(t*.39+.6)*.006,hipDrop:.014+Math.sin(t*.68)*.003,
  torsoYaw:Math.sin(t*.43+.8)*.025,torsoRoll:Math.sin(t*.57)*.016,shoulder:Math.sin(t*.91+1.4)*.004};
}
function placeLimb(actor,startName,middleName,endName,target,pole){
 const start=actor.bones.get(startName),middle=actor.bones.get(middleName),end=actor.bones.get(endName);
 actor.root.updateWorldMatrix(true,false);const p=b=>b.getWorldPosition(new T.Vector3()),s=p(start),m=p(middle),e=p(end),axis=target.clone().sub(s),distance=axis.length();axis.normalize();
 const a=s.distanceTo(m),b=m.distanceTo(e),d=Math.max(.001,Math.min(distance,a+b-.0001)),along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
 const bend=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize(),elbow=s.clone().addScaledVector(axis,along).addScaledVector(bend,height);
 const aim=(joint,tip,goal)=>{actor.root.updateWorldMatrix(true,false);const origin=p(joint),from=p(tip).sub(origin).normalize(),to=goal.clone().sub(origin).normalize(),q=new T.Quaternion().setFromUnitVectors(from,to),world=joint.getWorldQuaternion(new T.Quaternion()),parent=joint.parent.getWorldQuaternion(new T.Quaternion());joint.quaternion.copy(parent.invert().multiply(q.multiply(world)));};
 aim(start,middle,elbow);aim(middle,end,target);actor.root.updateWorldMatrix(true,false);
}
function poseFoot(actor,side,target,orientation){
 const tip=actor.bones.get('foot_'+side),forward=new T.Vector3(0,0,1).transformDirection(actor.root.matrixWorld);
 placeLimb(actor,'upperleg01_'+side,'lowerleg01_'+side,'foot_'+side,target,forward);
 tip.quaternion.copy(tip.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation));
}
export function applyGarageIdle(actor,time,name){
 const pose=garageIdleSample(time,name),action=garageActionSample(time,name),t=time+(name==='rob'?0:5.2);
 const acting=action.weight,wave=Math.sin(action.time*1.2),beat=Math.sin(action.time*2.1);
 actor.root.updateWorldMatrix(true,false);
 const feet=['L','R'].map(side=>{const b=actor.bones.get('foot_'+side);return {side,p:b.getWorldPosition(new T.Vector3()),q:b.getWorldQuaternion(new T.Quaternion())};});
 const rotate=(n,x=0,y=0,z=0)=>{const b=actor.bones.get(n);if(b){b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z;}};
 if(action.id==='settle-left')pose.hipX+=acting*.006;if(action.id==='settle-right')pose.hipX-=acting*.006;
 const pelvis=actor.bones.get('root');pelvis.position.x+=pose.hipX;pelvis.position.y-=pose.hipDrop;pelvis.position.z+=pose.hipZ;rotate('root',0,pose.weight*.010+pose.torsoYaw*.3,pose.weight*-.006+pose.torsoRoll*.4);
 // Lower ribcage follows the hips; upper torso counterbalances, shoulders settle.
 rotate('spine05',.025+pose.breath*.002,pose.torsoYaw*.3,-pose.weight*.012+pose.torsoRoll*.4);rotate('spine03',-.02+pose.breath*.004,pose.torsoYaw*.4,pose.weight*.010-pose.torsoRoll*.5);
 rotate('spine02',pose.breath*.007,pose.torsoYaw*.3,-pose.torsoRoll*.3);
 const chest=actor.bones.get('spine01');chest.scale.set(1+pose.breath*.007,1+pose.breath*.004,1+pose.breath*.012);chest.position.y+=pose.breath*.002;
 for(const side of ['L','R']){
  const clavicle=actor.bones.get('clavicle_'+side);clavicle.position.x+=(side==='L'?1:-1)*.003;clavicle.position.y+=-.012+pose.breath*.0015+(side==='L'?1:-1)*pose.shoulder;clavicle.position.z+=.008+Math.sin(t*.62+(side==='L'?0:1.8))*.0015;
  rotate('clavicle_'+side,Math.sin(t*.71+(side==='L'?0:2))*.006,0,(side==='L'?-.055:.055)+pose.breath*.004);
 }
 rotate('head',.025+Math.sin(t*.73)*.018,(name==='rob'?-.32:.32)*pose.glance+Math.sin(t*.21)*.045,-pose.weight*.010);
 if(action.id==='horizon-scan')rotate('head',0,acting*Math.sin((action.time-3)*.65)*.20);
 if(action.id==='partner-glance'){rotate('head',acting*.025,acting*(name==='rob'?-.42:.42));rotate('spine02',0,acting*(name==='rob'?-.06:.06));}
 if(action.id==='check-boots'){rotate('head',acting*.22,acting*.12);rotate('spine03',acting*.035);}
 if(action.id==='warm-hands')rotate('head',acting*.13,0);
 if(action.id==='stretch-shoulders'){rotate('spine03',-acting*.018);for(const side of ['L','R']){const clavicle=actor.bones.get('clavicle_'+side);clavicle.position.y+=acting*(.004+wave*.003);rotate('clavicle_'+side,acting*wave*.012,acting*.008);}}
 for(const foot of feet){
  const step=garageFootSample(time,name,foot.side),rotation=actor.root.getWorldQuaternion(new T.Quaternion());
  // The bind pose has a wide modeling stance. Bring the ankles under the hips
  // before adding the small steps, rather than widening that bind pose further.
  const localFoot=actor.root.worldToLocal(foot.p.clone());
  localFoot.x=foot.side==='L'?.10:-.10;
  foot.p.copy(actor.root.localToWorld(localFoot));
  foot.p.add(new T.Vector3(step.x,step.y,step.z).applyQuaternion(rotation));
  const turn=new T.Quaternion().setFromEuler(new T.Euler(step.pitch,step.yaw,0));
  const worldTurn=rotation.clone().multiply(turn).multiply(rotation.clone().invert());
  poseFoot(actor,foot.side,foot.p,worldTurn.multiply(foot.q));
 }
 actor.root.updateWorldMatrix(true,false);
 // Relaxed hands follow the pelvis; each gesture adds a clear path around the clothing.
 for(const [side,x] of [['L',.23],['R',-.23]]){
  const phase=side==='L'?0:2.1;
  const target=new T.Vector3(x+pose.hipX+Math.sin(t*.63+phase)*.003,(name==='rob'?.97:.93)+pose.breath*.002+Math.sin(t*.82+phase)*.0015,.22+pose.hipZ+Math.sin(t*.51+phase)*.003),gesture=target.clone();
  if(action.id==='adjust-coat'&&side==='R')gesture.set(-.19+wave*.01,1.02+beat*.012,.28);
  if(action.id==='adjust-sleeve'&&side==='L')gesture.set(.075,1.12+beat*.006,.36);
  if(action.id==='adjust-sleeve'&&side==='R')gesture.set(-.075,1.07,.35);
  if(action.id==='warm-hands')gesture.set((side==='L'?.10:-.10)+beat*.005,1.10+Math.cos(action.time*2.1)*.006,side==='L'?.31:.33);
  if(action.id==='rub-neck'&&side==='R')gesture.set(-.17,(name==='rob'?1.48:1.35)+wave*.008,.35);
  if(action.id==='adjust-headwear'&&side==='L')gesture.set(.13,name==='rob'?1.67:1.35,name==='rob'?.31:.34);
  const reachWeight=gesture.distanceTo(target)>.001?acting:0;
  target.lerp(gesture,acting);
  // Secondary movement continues even at the peak of a gesture: never lock the
  // hands to a fixed goal while the chest and shoulders are still breathing.
  target.x+=Math.sin(t*.63+phase)*.004;
  target.y+=pose.breath*.004+Math.sin(t*.82+phase)*.003;
  target.z+=Math.sin(t*.51+phase)*.004;
  // Raised hands travel around the clothing, rather than taking a straight shortcut through it.
  target.z+=Math.sin(Math.PI*reachWeight)*.06;
  target.applyMatrix4(actor.root.matrixWorld);
  // Let the elbows hang below the shoulders instead of flaring sideways.
  // Clearance comes from the hand's forward path, not raised upper arms.
  const pole=new T.Vector3(side==='L'?.35:-.35,-1.6,.45+reachWeight*.20).transformDirection(actor.root.matrixWorld);
  placeLimb(actor,'upperarm01_'+side,'lowerarm01_'+side,'wrist_'+side,target,pole);
  const wrist=actor.bones.get('wrist_'+side),finger=actor.bones.get('finger3-1_'+side);
  if(wrist&&finger){
   const down=new T.Vector3(side==='L'?.12:-.12,-1,.10),toward=down.clone();
   if(action.id==='warm-hands')toward.set(side==='L'?-.12:.12,1,.10);
   if(action.id==='adjust-sleeve')toward.set(side==='L'?-1:.2,side==='L'?-.3:-1,.05);
   if(action.id==='rub-neck'&&side==='R')toward.set(.1,.7,.10);
   if(action.id==='adjust-headwear'&&side==='L')toward.set(-.2,.8,.10);
   const turn=new T.Quaternion().setFromUnitVectors(down.normalize(),toward.normalize());
   const desired=down.applyQuaternion(new T.Quaternion().slerp(turn,acting)).transformDirection(actor.root.matrixWorld);
   actor.root.updateWorldMatrix(true,false);const origin=wrist.getWorldPosition(new T.Vector3()),from=finger.getWorldPosition(new T.Vector3()).sub(origin).normalize();
   const q=new T.Quaternion().setFromUnitVectors(from,desired),world=wrist.getWorldQuaternion(new T.Quaternion()),parent=wrist.parent.getWorldQuaternion(new T.Quaternion());
   wrist.quaternion.copy(parent.invert().multiply(q.multiply(world)));
  }
  rotate('wrist_'+side,Math.sin(t*.72+phase)*.012,Math.sin(t*.49+phase)*.008);
  for(const finger of [2,3,4,5])for(const joint of [1,2,3])rotate(`finger${finger}-${joint}_${side}`,.10+Math.sin(t*.67+finger*.6+phase)*.015);
 }
 actor.root.updateWorldMatrix(true,false);
}

export function mapGestureSample(time,name){
 const t=((time+(name==='rob'?0:7.3))%25+25)%25,index=Math.floor(t/5),local=t%5;
 // Brief movements and a readable hold, followed by a genuinely still pause.
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);};
 const weight=ease((local-.25)/.42)*ease((3.05-local)/.48);
 const gesture=['trace','tap','open-palm','point','rest'][index];
 const tap=[.9,1.4].reduce((height,start)=>{const phase=(local-start)/.32;return height+(phase>0&&phase<1?Math.sin(Math.PI*phase)**2:0);},0);
 return {gesture,weight,progress:ease((local-.65)/.85),tap:gesture==='tap'?tap*weight:0};
}
export function applyMapPlanning(actor,time,name){
 actor.root.updateWorldMatrix(true,false);
 const side=name==='rob'?-1:1,pointing=name==='rob'?'R':'L';
 // Both stand at the near edge: inside hands follow routes, outside hands rest.
 const sample=mapGestureSample(time,name),trace=sample.progress,active=sample.weight;
 for(const hand of ['L','R']){
  const isPointing=hand===pointing;
  const target=isPointing?new T.Vector3(side*.27,.87,.30):new T.Vector3(side*.68,.88,.48);
  if(isPointing){
   if(sample.gesture==='trace'){target.x-=side*.12*trace*active;target.z-=.14*trace*active;}
   if(sample.gesture==='tap'){target.z-=.07*active;target.y+=.012*sample.tap;}
   if(sample.gesture==='open-palm'){target.x+=side*.055*Math.sin(trace*Math.PI)*active;target.y+=.035*active;target.z-=.035*active;}
   if(sample.gesture==='point'){target.x-=side*.07*active;target.z-=.10*active;}
   if(sample.gesture==='rest'){target.x+=side*.035*active;target.z+=.018*active;}
  }
  placeLimb(actor,'upperarm01_'+hand,'lowerarm01_'+hand,'wrist_'+hand,target,new T.Vector3(side*.25,-1,.2));
  const wrist=actor.bones.get('wrist_'+hand),middle=actor.bones.get('finger3-1_'+hand),index=actor.bones.get('finger2-1_'+hand),little=actor.bones.get('finger5-1_'+hand);
  if(wrist&&middle&&index&&little){
   actor.root.updateWorldMatrix(true,false);const point=b=>b.getWorldPosition(new T.Vector3());
   const forward=point(middle).sub(point(wrist)).normalize(),normal=forward.clone().cross(point(index).sub(point(little))).normalize();
   const from=new T.Matrix4().makeBasis(forward,normal,forward.clone().cross(normal));
   const toward=new T.Vector3(isPointing?-side*.18:0,0,-1).normalize(),up=new T.Vector3(0,hand==='R'?1:-1,0),to=new T.Matrix4().makeBasis(toward,up,toward.clone().cross(up));
   const delta=new T.Quaternion().setFromRotationMatrix(to.multiply(from.transpose())),world=wrist.getWorldQuaternion(new T.Quaternion()),parent=wrist.parent.getWorldQuaternion(new T.Quaternion());
   wrist.quaternion.copy(parent.invert().multiply(delta.multiply(world)));actor.root.updateWorldMatrix(true,false);
   if(isPointing){
    // Curl the remaining fingers toward the palm, leaving the index extended.
    for(const finger of [3,4,5])for(const joint of [1,2,3]){
     const bone=actor.bones.get(`finger${finger}-${joint}_${hand}`);if(!bone)continue;
     const parentWorld=bone.parent.getWorldQuaternion(new T.Quaternion());
     const axis=new T.Vector3(1,0,toward.x).normalize().applyQuaternion(parentWorld.invert());
     bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,-.55*(sample.gesture==='open-palm'||sample.gesture==='rest'?1-active:1)));actor.root.updateWorldMatrix(true,false);
    }
   }
  }
 }
}
