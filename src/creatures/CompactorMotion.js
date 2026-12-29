import * as T from '../vendorBridge/three.js';
import {solveIK} from '../model3d/ModelRig.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function compactorJawHeight(attack,time){
 const end=attack.anticipation+attack.active;
 if(time<attack.anticipation)return 0;
 if(time<end)return .62*ease((time-attack.anticipation)/.12)*(1-ease((time-(end-.15))/.15));
 return 0;
}
export function bakeCompactorCrush(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='crush'),clip=model.animations.find(c=>c.id==='attack-crush');clip.tracks={};
 const times=[...new Set([0,attack.anticipation,attack.anticipation+attack.active,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
 for(const time of times){
  key(clip.id,'body',time);key(clip.id,'jaw',time,[0,0,0],[0,compactorJawHeight(attack,time),0]);
  const brace=ease(time/attack.anticipation)*(1-ease((time-attack.anticipation-attack.active)/attack.recovery));
  for(const side of [-1,1]){key(clip.id,'collector'+side,time,[0,side*.25*brace,0]);key(clip.id,'collector'+side+'Tip',time,[0,0,0]);}
 }
}

export function bakeCompactorDrive(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='ram'),ys=model.vertices.map(v=>v.position[1]),fit=definition.size[1]*46/(Math.max(...ys)-Math.min(...ys));
 for(const name of ['locomotion','damaged-locomotion','attack-ram']){
  const clip=model.animations.find(c=>c.id===name),ram=name==='attack-ram';clip.tracks={};
  if(!ram)clip.duration=2*Math.PI*.26*fit/20;
  const times=[...new Set([0,clip.duration,...(ram?[attack.anticipation,attack.anticipation+attack.active]:[]),...Array.from({length:Math.ceil(clip.duration*60)+1},(_,i)=>Math.min(clip.duration,i/60))])].sort((a,b)=>a-b);
  for(const time of times){
   const brace=ram?ease(time/attack.anticipation)*(1-ease((time-attack.anticipation-attack.active)/attack.recovery)):0;
   const close=ram?ease(time/attack.anticipation)*(1-ease((time-(attack.anticipation+attack.active-.15))/.15)):0;
   key(name,'body',time);key(name,'jaw',time,[0,0,0],[0,.5*close,0]);
   for(const side of [-1,1]){key(name,'collector'+side,time,[0,side*.3*brace,0]);key(name,'collector'+side+'Tip',time);}
   const travel=ram?145*Math.max(0,Math.min(attack.active,time-attack.anticipation)):20*time;
   for(const j of model.joints.filter(j=>j.name.startsWith('wheel')))key(name,j.name,time,[travel/(.26*fit),0,0]);
  }
 }
}

export function bakeCompactorCollection(model,definition,{key,joints}){
 const attack=definition.attacks.find(a=>a.id==='collect'),clip=model.animations.find(c=>c.id==='attack-collect'),end=attack.anticipation+attack.active;clip.tracks={};
 for(const side of [-1,1]){
  const upper='collector'+side,lower=upper+'Tip',claw=joints[upper+'Claw'];
  const wind=solveIK(model,{},claw,[side*.85,.93,.87],{chainLength:2,iterations:80,tolerance:.001});
  const reach=solveIK(model,wind,claw,[side*.46,1.0,1.19],{chainLength:2,iterations:80,tolerance:.001});
  for(const [time,pose]of [[0,{}],[attack.anticipation*.75,wind],[attack.anticipation,wind],[attack.anticipation+.16,reach],[end,reach],[clip.duration,{}]]){
   for(const name of [upper,lower]){const q=new T.Quaternion().fromArray(pose[joints[name]]?.rotation||[0,0,0,1]),r=new T.Euler().setFromQuaternion(q);key(clip.id,name,time,[r.x,r.y,r.z]);}
   key(clip.id,'body',time);key(clip.id,'jaw',time);
  }
 }
}

export function bakeCompactorEjection(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='eject'),clip=model.animations.find(c=>c.id==='attack-eject');clip.tracks={};
 for(let i=0;i<=120;i++){
  const time=clip.duration*i/120,end=attack.anticipation+attack.active;
  const compress=ease(time/(attack.anticipation*.6))*(1-ease((time-(attack.anticipation-.2))/.2));
  const piston=ease((time-(attack.anticipation-.12))/.12)*(1-ease((time-attack.anticipation)/.25));
  const brace=ease(time/attack.anticipation)*(1-ease((time-end)/attack.recovery));
  key(clip.id,'body',time);key(clip.id,'jaw',time,[0,0,0],[0,.35*compress,0]);key(clip.id,'core',time,[0,0,0],[0,0,.12*piston]);
  for(const side of [-1,1]){key(clip.id,'collector'+side,time,[0,side*.2*brace,0]);key(clip.id,'collector'+side+'Tip',time);}
 }
}

export function bakeCompactorShutdown(model,{key,joints}){
 const targets={};for(const side of [-1,1])targets[side]=solveIK(model,{},joints['collector'+side+'Claw'],[side*.9,.5,.55],{chainLength:2,iterations:100,tolerance:.001});
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=90;i++){
   const time=clip.duration*i/90,settle=name==='post-defeat'?1:ease(time/1.2);
   key(name,'body',time);key(name,'jaw',time);key(name,'core',time,[0,0,0],[0,-.06*settle,0]);
   for(const side of [-1,1])for(const part of ['collector'+side,'collector'+side+'Tip']){
    const q=new T.Quaternion().slerp(new T.Quaternion().fromArray(targets[side][joints[part]]?.rotation||[0,0,0,1]),settle),r=new T.Euler().setFromQuaternion(q);key(name,part,time,[r.x,r.y,r.z]);
   }
  }
 }
}
