import {keyAssemblerChamber} from './AssemblerChamber.js';
import {keyAssemblerGrip} from './AssemblerTools.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function bakeAssemblerMotion(model,definition,{key}){
 for(const name of ['idle','dormant','locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=60;i++){
   const time=clip.duration*i/60;key(name,'body',time);keyAssemblerGrip(key,name,time);keyAssemblerChamber(key,name,time,name==='defeat'||name==='post-defeat'?1:0);
   for(const side of ['L','R']){key(name,'fabricator'+side,time);key(name,'fabricator'+side+'Tip',time);}
  }
 }
 for(const attack of definition.attacks){
  const clip=model.animations.find(c=>c.id==='attack-'+attack.id),end=attack.anticipation+attack.active;clip.tracks={};
  const times=[...new Set([0,attack.anticipation,end,clip.duration,...Array.from({length:Math.ceil(clip.duration*90)+1},(_,i)=>Math.min(clip.duration,i/90))])].sort((a,b)=>a-b);
  for(const time of times){
   const wind=ease(time/attack.anticipation),strike=ease((time-attack.anticipation)/(attack.active*.35)),hold=1-ease((time-end)/attack.recovery);key(clip.id,'body',time);
   const grasp=attack.id==='assemble'?wind*hold*(.65+.35*Math.sin(Math.max(0,time-attack.anticipation)*Math.PI*4)**2):attack.id==='arm-strike'?wind*hold:0;keyAssemblerGrip(key,clip.id,time,grasp);keyAssemblerChamber(key,clip.id,time,attack.id==='assemble'?wind*hold:0);
   for(const side of ['L','R']){
    let pitch=0,yaw=0,tip=0;
    if(attack.id==='arm-strike'){pitch=(-.28*wind+.68*strike)*hold;tip=-pitch*.8;}
    if(attack.id==='launch-scrap'&&side==='R'){
     // Chamber at the tool end is already forward when the release event fires.
     pitch=.30*wind*hold;tip=-pitch;
    }
    if(attack.id==='assemble'){
     const working=time>attack.anticipation&&time<end?Math.sin((time-attack.anticipation)*Math.PI*4)*(side==='L'?1:-1):0;
     pitch=(.16*wind+.035*working)*hold;yaw=(side==='L'?1:-1)*.20*wind*hold;tip=-pitch*.7;
    }
    key(clip.id,'fabricator'+side,time,[pitch,yaw,0]);key(clip.id,'fabricator'+side+'Tip',time,[tip,0,0]);
   }
  }
 }
}

// Core exposure requires both arms disabled; preserve their settled pose when
// the remaining power unit dies, with no rotation of the wheel chassis.
export function bakeAssemblerShutdown(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(const time of [0,clip.duration]){
   key(name,'body',time);keyAssemblerGrip(key,name,time);keyAssemblerChamber(key,name,time,name==='defeat'||name==='post-defeat'?1:0);
   for(const side of ['L','R']){key(name,'fabricator'+side,time,[.55,side==='L'?-.5:.5,0]);key(name,'fabricator'+side+'Tip',time,[.4,0,0]);}
  }
 }
}
