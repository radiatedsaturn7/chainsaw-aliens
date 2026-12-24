const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function bakeBroadcasterMotion(model,definition,{key}){
 for(const name of ['idle','dormant','locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=60;i++){
   const time=clip.duration*i/60,wave=Math.sin(i/60*Math.PI*2),moving=name.includes('locomotion');key(name,'body',time);key(name,'vocalFold',time);
   for(const side of ['L','R']){
    key(name,'speaker'+side,time,[moving?.025*wave:0,name==='dormant'?0:(side==='L'?1:-1)*.08*wave,0]);
    key(name,'diaphragm'+side,time);
   }
  }
 }
 for(const attack of definition.attacks){
  const clip=model.animations.find(c=>c.id==='attack-'+attack.id),end=attack.anticipation+attack.active;clip.tracks={};
  const times=[...new Set([0,attack.anticipation,end,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
  for(const time of times){
   const wind=ease(time/attack.anticipation),active=ease((time-attack.anticipation)/attack.active),hold=1-ease((time-end)/attack.recovery);
   const sounding=time>attack.anticipation&&time<end,phase=(time-attack.anticipation)/attack.active;
   key(clip.id,'body',time);
   // Stretch before emission, then flutter with a smooth zero-ended envelope.
   const voice=sounding?Math.sin(phase*Math.PI)*( .022+.008*Math.sin(phase*Math.PI*8)):0;
   key(clip.id,'vocalFold',time,[0,0,0],[0,.012*wind*(1-active)*hold,voice]);
   for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    key(clip.id,'speaker'+side,time,[(attack.id==='sonic-pulse'?-.18:.10)*wind*(1-active)*hold,sign*(attack.id==='call'?.24:.10)*wind*(1-active)*hold,0]);
    const pulse=sounding?Math.sin(phase*Math.PI*8)*Math.sin(phase*Math.PI)*.018:0;
    key(clip.id,'diaphragm'+side,time,[0,0,0],[0,0,pulse]);
   }
  }
 }
}

// The disabled horns have already lost their actuators before the amplifier
// becomes vulnerable. Hold that mechanical failure pose as power dies; never
// tip the wheeled base into the floor or restart a diaphragm pulse.
export function bakeBroadcasterShutdown(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(const time of [0,clip.duration]){
   key(name,'body',time);key(name,'vocalFold',time);
   for(const side of ['L','R']){
    key(name,'speaker'+side,time,[.55,0,side==='L'?.12:-.12]);key(name,'diaphragm'+side,time);
   }
  }
 }
}
