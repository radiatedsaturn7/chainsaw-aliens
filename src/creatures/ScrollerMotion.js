import {poseGroundedHumanoidLeg as poseScrollerLeg} from './HumanoidCreatureLegs.js';
const smooth=x=>x*x*(3-2*x);
// +Z is forward. The planted foot travels backward while the lifted foot
// returns forward; knees bend only toward their anatomical hinge direction.
export function scrollerFootCycle(phase){
 const u=((phase%1)+1)%1;
 return u<.6?{z:.20-.28*u/.6,lift:0}:{z:-.08+.28*smooth((u-.6)/.4),lift:.10*Math.sin(Math.PI*(u-.6)/.4)};
}
export function bakeScrollerGait(model,definition,{key,joints}){
 for(const name of ['locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  const ys=model.vertices.map(v=>v.position[1]),fit=definition.size[1]*46/(Math.max(...ys)-Math.min(...ys));
  clip.duration=(.28/.6)*fit/54;
  for(let i=0;i<=90;i++){
   const time=clip.duration*i/90,phase=i/90;
   key(name,'body',time,[0,0,0],[0,-.055,0]);key(name,'head',time,[.38,Math.sin(phase*Math.PI*2)*.04,0]);
   for(const side of ['L','R']){
    const cycle=scrollerFootCycle(phase+(side==='L'?0:.5));
    poseScrollerLeg(model,{key,joints},name,time,side,cycle);
    key(name,'arm'+side,time,[Math.sin(phase*Math.PI*2+(side==='L'?0:Math.PI))*.08,0,0]);
   }
  }
 }
}


const ease=x=>smooth(Math.max(0,Math.min(1,x)));
export function bakeScrollerAttacks(model,definition,{key,joints}){
 for(const attack of definition.attacks.filter(a=>['lunge','grab'].includes(a.id))){
  const name='attack-'+attack.id,clip=model.animations.find(c=>c.id===name),end=attack.anticipation+attack.active;clip.tracks={};
  const times=[...new Set([0,attack.anticipation,end,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
  for(const time of times){
   const wind=ease(time/attack.anticipation),release=ease((time-end)/attack.recovery),active=ease((time-attack.anticipation)/(attack.active*.35));
   const reach=active*(1-release),crouch=wind*(1-release),inFlight=attack.id==='lunge'&&time>attack.anticipation&&time<end;
   const flight=inFlight?Math.sin(Math.PI*(time-attack.anticipation)/attack.active):0;
   key(name,'body',time,[0,0,0],[0,-.09*crouch,0]);key(name,'head',time,[.38+.08*wind*(1-active)*(1-release),0,0]);
   for(const side of ['L','R']){
    const direction=side==='L'?1:-1,stride=attack.id==='lunge'?(side==='L'?.18:-.18):0;
    const recoveryLift=time>end?Math.sin(Math.PI*(time-end)/attack.recovery)*.055:0;
    poseScrollerLeg(model,{key,joints},name,time,side,{z:.06+stride*active*(1-release),lift:flight*.09+recoveryLift});
    // Hands draw toward the screen, then shoot forward during the contact window.
    key(name,'arm'+side,time,[.25*wind*(1-active)*(1-release)-1.05*reach,0,-direction*.08*reach]);
    key(name,'arm'+side+'Tip',time,[.12*reach,0,0]);
   }
  }
 }
}

export function bakeScrollerScreenAttack(model,definition,{key,joints}){
 const attack=definition.attacks.find(a=>a.id==='disorient'),name='attack-disorient',clip=model.animations.find(c=>c.id===name),end=attack.anticipation+attack.active;clip.tracks={};
 for(let i=0;i<=306;i++){
  const time=clip.duration*i/306,aim=ease(time/attack.anticipation)*(1-ease((time-end)/attack.recovery));
  key(name,'body',time,[0,0,0],[0,-.04*aim,0]);key(name,'head',time,[.38-.33*aim,0,0]);
  for(const side of ['L','R']){
   poseScrollerLeg(model,{key,joints},name,time,side,{z:.06,lift:0});
   key(name,'arm'+side,time,[-.12*aim,0,(side==='L'?1:-1)*.16*aim]);key(name,'arm'+side+'Tip',time);
  }
 }
}
