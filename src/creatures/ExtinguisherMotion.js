import {damagedTrackPoint,trackPoint,TRACK_LENGTH,TRACK_LINKS} from './CreatureTracks.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function bakeExtinguisherMotion(model,definition,{key}){
 for(const name of ['idle','dormant','locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};if(name.includes('locomotion'))clip.duration=4;
  for(let i=0;i<=60;i++){
   const time=clip.duration*i/60,sway=name.includes('locomotion')?Math.sin(i/60*Math.PI*2)*.025:0;
   key(name,'body',time);
   for(const side of ['L','R'])for(let n=0;n<TRACK_LINKS;n++){
    const before=trackPoint(n*TRACK_LENGTH/TRACK_LINKS),after=damagedTrackPoint(n*TRACK_LENGTH/TRACK_LINKS+(name.includes('locomotion')?i/60*TRACK_LENGTH:0),name==='damaged-locomotion'?.8:0);
    key(name,'tread'+side+n,time,[after.angle-before.angle,0,0],[0,after.y-before.y,after.z-before.z]);
   }
   key(name,'nozzle',time,[sway,0,0]);key(name,'nozzleTip',time,[-sway,0,0]);
  }
 }
 for(const attack of definition.attacks){
  const clip=model.animations.find(c=>c.id==='attack-'+attack.id),end=attack.anticipation+attack.active;clip.tracks={};
  const times=[...new Set([0,attack.anticipation,end,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
  for(const time of times){
   const wind=ease(time/attack.anticipation),strike=ease((time-attack.anticipation)/(attack.active*.3)),hold=1-ease((time-end)/attack.recovery);
   let upper;
   if(attack.id==='arm-strike')upper=(-.35*wind+.65*strike)*hold;
   else {
    const recoil=time>attack.anticipation&&time<end?Math.sin(Math.PI*(time-attack.anticipation)/attack.active)*(attack.id==='pressure-blast'?.16:.045):0;
    upper=(.12*wind*(1-strike)+recoil)*hold;
   }
   key(clip.id,'body',time);key(clip.id,'nozzle',time,[upper,0,0]);
   // Counter-rotate the wrist so the emitted cone agrees with the barrel axis.
   key(clip.id,'nozzleTip',time,[-upper,0,0]);
  }
 }
}

export function bakeExtinguisherShutdown(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};if(name.includes('locomotion'))clip.duration=4;
  for(let i=0;i<=60;i++){
   const time=clip.duration*i/60,settle=name==='post-defeat'?1:ease(time/.8);
   key(name,'body',time);
   for(const side of ['L','R'])for(let n=0;n<TRACK_LINKS;n++){
    const before=trackPoint(n*TRACK_LENGTH/TRACK_LINKS),after=damagedTrackPoint(n*TRACK_LENGTH/TRACK_LINKS+(name.includes('locomotion')?i/60*TRACK_LENGTH:0),name==='damaged-locomotion'?.8:0);
    key(name,'tread'+side+n,time,[after.angle-before.angle,0,0],[0,after.y-before.y,after.z-before.z]);
   }
   key(name,'nozzle',time,[.45*settle,0,0]);key(name,'nozzleTip',time,[.15*settle,0,0]);
  }
 }
}
