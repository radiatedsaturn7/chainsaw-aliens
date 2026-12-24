// A phased whip motion: coil upward behind the workstation, swing past its
// side, follow through in front, then recover. Distal links lag the cable base.
const smooth=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
export function employeeCableLashPose(attack,time){
 const a=attack.anticipation,b=a+attack.active,d=b+attack.recovery;
 const knots=[[0,0,0],[a*.8,.55,-.25],[a,.55,-.25],[a+attack.active*.3,.25,1.1],[a+attack.active*.75,-.35,2.5],[b,-.45,2.9],[b+attack.recovery*.55,-.1,1.4],[d,0,0]];
 const sample=t=>{t=Math.max(0,Math.min(d,t));const i=Math.max(1,knots.findIndex(k=>k[0]>=t)),l=knots[i-1],r=knots[i],u=smooth((t-l[0])/(r[0]-l[0]));return [l[1]+(r[1]-l[1])*u,l[2]+(r[2]-l[2])*u];};
 const pose={};for(let i=0;i<3;i++){
  const [pitch,yaw]=sample(time),follow=smooth((time-a)/attack.active)* (1-smooth((time-b)/attack.recovery));
  pose['cable'+i]=[pitch,yaw,0];
  pose['cable'+i+'Mid']=[0,.5*follow,0];
  pose['cable'+i+'Tip']=[0,.35*follow,0];
 }
 return pose;
}
export function bakeEmployeeCableLash(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='cable-lash'),clip=model.animations.find(c=>c.id==='attack-cable-lash');clip.tracks={};
 const times=[...new Set([0,attack.anticipation,attack.anticipation+attack.active,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
 for(const t of times){key(clip.id,'body',t,[0,0,0]);for(const [joint,rotation]of Object.entries(employeeCableLashPose(attack,t)))key(clip.id,joint,t,rotation);}
}

export function employeeSpinYaw(attack,time){
 const start=attack.anticipation,end=start+attack.active;
 if(time<start)return -.3*smooth(time/start);
 if(time<end)return -.3+(Math.PI*2+.25)*smooth((time-start)/attack.active);
 return Math.PI*2-.05+.05*smooth((time-end)/attack.recovery);
}
export function bakeEmployeeSpin(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='spin'),clip=model.animations.find(c=>c.id==='attack-spin');clip.tracks={};
 const times=[...new Set([0,attack.anticipation,attack.anticipation+attack.active,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
 for(const t of times){
  const lift=.4*smooth(t/attack.anticipation)*(1-smooth((t-attack.anticipation-attack.active)/attack.recovery));
  key(clip.id,'body',t,[0,employeeSpinYaw(attack,t),0]);
  for(let i=0;i<3;i++){key(clip.id,'cable'+i,t,[lift,(i-1)*lift*.3,0]);key(clip.id,'cable'+i+'Mid',t,[0,0,0]);key(clip.id,'cable'+i+'Tip',t,[0,0,0]);}
 }
}

export function bakeEmployeeRolling(model,definition,{key}){
 const charge=definition.attacks.find(a=>a.id==='chair-charge');
 const ys=model.vertices.map(v=>v.position[1]),fit=definition.size[1]*46/(Math.max(...ys)-Math.min(...ys)),wheelRadius=.12*fit;
 for(const name of ['locomotion','damaged-locomotion','attack-chair-charge']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=Math.ceil(clip.duration*120);i++){
   const time=Math.min(clip.duration,i/120),charging=name==='attack-chair-charge';
   const brace=charging?smooth(time/charge.anticipation)*(1-smooth((time-charge.anticipation-charge.active)/charge.recovery)):0;
   key(name,'body',time,[0,0,0]);key(name,'head',time,[brace*.12,0,0]);
   for(const side of [-1,1]){key(name,'typing'+side,time,[-brace*.08,0,0]);key(name,'typing'+side+'Tip',time,[brace*.06,0,0]);}
   for(let cable=0;cable<3;cable++){
    key(name,'cable'+cable,time,[brace*.3,0,0]);
    key(name,'cable'+cable+'Mid',time,[0,charging?0:Math.sin(time*Math.PI+cable*.4)*.025,0]);
    key(name,'cable'+cable+'Tip',time,[0,charging?0:Math.sin(time*Math.PI+cable*.4-.5)*.035,0]);
   }
   const angle=charging?210*Math.max(0,Math.min(charge.active,time-charge.anticipation))/wheelRadius:time/clip.duration*Math.PI*2;
   for(const j of model.joints.filter(j=>j.name.startsWith('wheel')))key(name,j.name,time,[angle,0,0]);
  }
 }
}

export function bakeEmployeeShutdown(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=108;i++){
   const time=clip.duration*i/108,settle=name==='post-defeat'?1:smooth(time/.8);
   key(name,'body',time,[0,0,0]);key(name,'head',time,[settle*.25,0,settle*.04]);
   // The assimilated hands remain on the keyboard; motors and cables go still.
   for(const side of [-1,1]){key(name,'typing'+side,time,[0,0,0]);key(name,'typing'+side+'Tip',time,[0,0,0]);}
   for(let i=0;i<3;i++)for(const suffix of ['','Mid','Tip'])key(name,'cable'+i+suffix,time,[0,0,0]);
  }
 }
}

export function bakeEmployeeDischarge(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='discharge'),clip=model.animations.find(c=>c.id==='attack-discharge');if(!clip)return;
 clip.tracks={};
 for(let i=0;i<=120;i++){
  const t=clip.duration*i/120,brace=smooth(t/attack.anticipation)*(1-smooth((t-attack.anticipation-attack.active)/attack.recovery));
  key(clip.id,'body',t);key(clip.id,'head',t,[-.055*brace,0,0]);
  for(const side of [-1,1]){key(clip.id,'typing'+side,t);key(clip.id,'typing'+side+'Tip',t);}
  // Cable tension lifts the service loops during the electrical build-up.
  for(let n=0;n<3;n++){key(clip.id,'cable'+n,t,[.10*brace,0,0]);key(clip.id,'cable'+n+'Mid',t);key(clip.id,'cable'+n+'Tip',t);}
 }
}
