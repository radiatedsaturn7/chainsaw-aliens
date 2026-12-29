import {sampleAnimation,skinVertices} from '../model3d/ModelRig.js';
import {poseGroundedHumanoidLeg} from './HumanoidCreatureLegs.js';
// Hold a posed shop mannequin completely still until its activation cue.
export function bakeDisplayDormancy(model,{key}){
 for(const name of ['dormant','activation','idle']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};if(name==='activation')clip.duration=.6;
  const times=name==='activation'?[0,.16,.28,.4,.6]:[0,clip.duration];
  for(const time of times){
   const head=name==='dormant'?0:name==='idle'?1:Math.max(0,Math.min(1,(time-.16)/.12));
   const arms=name==='dormant'?0:name==='idle'||time>=.6?1:Math.max(0,Math.min(1,(time-.28)/.32));
   key(name,'body',time);key(name,'head',time,[.05*head,-.18*(1-head),.08*(1-head)]);
   key(name,'armL',time,[-.06-.10*arms,0,0]);key(name,'armR',time,[.08-.24*arms,0,0]);
   for(const side of ['L','R']){key(name,'arm'+side+'Tip',time);key(name,'leg'+side,time);key(name,'leg'+side+'Tip',time);}
  }
 }
}

export function displayFootCycle(phase){
 const u=((phase%1)+1)%1,step=(u-.6)/.4;
 return u<.6?{z:.16-.20*u/.6,lift:0}:{z:-.04+.20*step*step*(3-2*step),lift:.045*Math.sin(Math.PI*step)};
}
export function bakeDisplayGait(model,definition,api){
 const {key}=api,ys=model.vertices.map(v=>v.position[1]),fit=definition.size[1]*46/(Math.max(...ys)-Math.min(...ys));
 for(const name of ['locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};clip.duration=(.20/.6)*fit/32;
  for(let i=0;i<=90;i++){
   const time=clip.duration*i/90,phase=i/90;
   key(name,'body',time,[0,0,0],[0,-.035,0]);key(name,'head',time,[.05,0,0]);
   for(const side of ['L','R']){
    poseGroundedHumanoidLeg(model,api,name,time,side,displayFootCycle(phase+(side==='L'?0:.5)));
    key(name,'arm'+side,time,[-.16,0,0]);key(name,'arm'+side+'Tip',time);
   }
  }
 }
}

const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
// Mechanical reach: draw back visibly, snap forward at contact, then withdraw.
// Feet remain on the floor during anticipation; only the lunge shifts stance.
export function bakeDisplayAttacks(model,definition,api){
 const {key}=api;
 for(const attack of definition.attacks){
  const name='attack-'+attack.id,clip=model.animations.find(c=>c.id===name),end=attack.anticipation+attack.active;clip.tracks={};
  const times=[...new Set([0,attack.anticipation,end,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
  for(const time of times){
   const wind=ease(time/attack.anticipation),reach=ease((time-attack.anticipation)/(attack.active*.25)),withdraw=ease((time-end)/attack.recovery),hold=1-withdraw,extension=reach*hold;
   key(name,'body',time,[0,0,0],[0,-.045*wind*hold,0]);key(name,'head',time,[.05-.10*wind*(1-reach)*hold,0,0]);
   for(const side of ['L','R']){
    const stride=attack.id==='lunge'?(side==='L'?.18:-.12):0;
    const flight=attack.id==='lunge'&&time>attack.anticipation&&time<end?Math.sin(Math.PI*(time-attack.anticipation)/attack.active)*.035:0;
    const reset=time>end?Math.sin(Math.PI*(time-end)/attack.recovery)*.04:0;
    poseGroundedHumanoidLeg(model,api,name,time,side,{z:.06+stride*extension,lift:flight+reset});
    key(name,'arm'+side,time,[-.16+.38*wind*(1-reach)*hold-1.04*extension,0,0]);
    key(name,'arm'+side+'Tip',time,[.12*extension,0,0]);
   }
  }
 }
}

// Loss of support followed by a backward fall. Ground correction is baked
// from the skinned surface, so both the shell and inner frame stay above floor.
export function bakeDisplayDefeat(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=90;i++){
   const time=clip.duration*i/90,fall=name==='post-defeat'?1:ease((time-.12)/1.08),bend=.45*ease(time/.3)*(1-fall)+.24*fall;
   const angle=-Math.PI/2*fall,offset=[0,.75*Math.cos(angle)-.75,-.75*Math.sin(-angle)];
   key(name,'body',time,[angle,0,0],offset);key(name,'head',time,[.12*fall,0,0]);
   for(const side of ['L','R']){
    key(name,'leg'+side,time,[-bend*.5,0,0]);key(name,'leg'+side+'Tip',time,[bend,0,0]);key(name,'leg'+side+'Foot',time,[-bend*.5,0,0]);
    key(name,'arm'+side,time,[-.16-.18*fall,0,(side==='L'?1:-1)*.16*fall]);key(name,'arm'+side+'Tip',time,[.25*fall,0,0]);
   }
   const floor=Math.min(...skinVertices(model,sampleAnimation(model,name,time,{loop:false})).map(v=>v.position[1]));
   offset[1]+=.005-floor;key(name,'body',time,[angle,0,0],offset);
  }
 }
}
