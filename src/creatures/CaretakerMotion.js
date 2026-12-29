import {creatureArmFailurePoses} from './CreatureDamagePose.js';
import {solveIK,setKeyframe} from '../model3d/ModelRig.js';
// Separate restraint reach, sustained drag tension, injection and lateral sweep.
// Angles remain inside the mechanical hinge limits; the patient/chassis stay still.
export function caretakerAttackKnots(a){
 const t=a.anticipation,end=t+a.active,d=end+a.recovery;
 // time, reach, lateral sweep. Negative reach is the visible wind-up.
 if(a.id==='injection')return [[0,0,0],[t*.65,-.45,0],[t,-.45,0],[t+a.active*.3,1,0],[end,.9,0],[end+a.recovery*.25,.65,0],[d,0,0]];
 if(a.id==='arm-sweep')return [[0,0,0],[t*.8,-.2,-.8],[t,-.1,-.8],[t+a.active*.6,.8,.9],[end,.65,1],[end+a.recovery*.35,.2,.3],[d,0,0]];
 if(a.id==='drag')return [[0,0,0],[t*.7,-.3,0],[t,-.2,0],[t+a.active*.25,.9,0],[t+a.active*.6,.75,0],[end,.82,0],[d,0,0]];
 return [[0,0,0],[t*.7,-.35,0],[t,-.2,0],[t+a.active*.5,1,0],[end,.9,0],[end+a.recovery*.4,.65,0],[d,0,0]];
}
export function sampleCaretakerAttack(a,time){
 const k=caretakerAttackKnots(a),t=Math.max(0,Math.min(k.at(-1)[0],time)),i=Math.max(1,k.findIndex(v=>v[0]>=t)),left=k[i-1],right=k[i];
 const u=(t-left[0])/(right[0]-left[0]),w=u*u*(3-2*u),reach=left[1]+(right[1]-left[1])*w,sweep=left[2]+(right[2]-left[2])*w;
 const grab=['restrain','drag'].includes(a.id);
 return {restraint:grab?[-reach*.32,reach*.15,0]:[0,0,0],restraintTip:grab?[-reach*.44,0,0]:[0,0,0],treatment:grab?[0,0,0]:[-reach*.25,sweep*.60,0],treatmentTip:grab?[0,0,0]:[-reach*.5,-sweep*.20,0]};
}
export function bakeCaretakerAttacks(model,definition,{key,joints}){
 for(const a of definition.attacks){
  const clip=model.animations.find(c=>c.id==='attack-'+a.id);clip.tracks={};
  const times=[...new Set([...caretakerAttackKnots(a).map(k=>k[0]),...Array.from({length:Math.ceil(clip.duration*60)+1},(_,i)=>Math.min(clip.duration,i/60))])].sort((a,b)=>a-b);
  for(const time of times){const pose=sampleCaretakerAttack(a,time);key(clip.id,'body',time,[0,0,0]);for(const [joint,rotation]of Object.entries(pose))key(clip.id,joint,time,rotation);
   if(['restrain','drag'].includes(a.id)){
    const reach=-pose.restraintTip[0]/.44;
    const solved=solveIK(model,{[joints.restraint]:{rotation:[0,0,0,1]},[joints.restraintTip]:{rotation:[0,0,0,1]}},joints.cuffContact,[-.38,.97+.08*reach,.74+.35*reach],{chainLength:2,iterations:80,tolerance:.0001});
    for(const [joint,transform]of Object.entries(solved))setKeyframe(model,clip.id,joint,time,transform);
   }
   if(a.id==='injection'){
    const reach=-pose.treatmentTip[0]/.5;
    const solved=solveIK(model,{[joints.treatment]:{rotation:[0,0,0,1]},[joints.treatmentTip]:{rotation:[0,0,0,1]}},joints.needle,[.3,1.3,1.12+.28*reach],{chainLength:2,iterations:80,tolerance:.0001});
    for(const [joint,transform]of Object.entries(solved))setKeyframe(model,clip.id,joint,time,transform);
   }
}
 }
}

// The wheeled base remains on the floor when power fails. Previously the shared
// collapse lowered every wheel through the ground and kept the arms oscillating.
export function bakeCaretakerShutdown(model,{key}){
 const arms=creatureArmFailurePoses(model);
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=108;i++){
   const time=clip.duration*i/108,u=name==='post-defeat'?1:Math.min(1,time/.9),settle=u*u*(3-2*u);
   key(name,'body',time,[0,0,0],[0,0,0]);
   key(name,'patient',time,[settle*.48,0,settle*.08]);
   for(const pose of Object.values(arms))for(const [joint,transform]of Object.entries(pose))setKeyframe(model,name,joint,time,transform);
  }
 }
}

export function bakeCaretakerLocomotion(model,{key}){
 for(const name of ['locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=120;i++){
   const time=clip.duration*i/120;
   key(name,'body',time,[0,0,0]);
   for(const joint of ['restraint','restraintTip','treatment','treatmentTip'])key(name,joint,time,[0,0,0]);
   key(name,'patient',time,[Math.sin(i/120*Math.PI*2)*.018,0,0]);
   // Reference-cycle rotation for exported clips; gameplay uses actual travel.
   for(const joint of model.joints.filter(j=>j.name.startsWith('wheel')))key(name,joint.name,time,[i/120*Math.PI*2,0,0]);
  }
 }
}
