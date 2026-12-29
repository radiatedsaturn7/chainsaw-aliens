import * as T from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';
// The maintenance body flexes only around its coupling yaw axes. All rollers
// remain at floor height; travel, not elapsed idle time, drives the wave.
export function bakeConduitLocomotion(model,{key}){
 for(const name of ['idle','dormant','locomotion','damaged-locomotion']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};clip.duration=2;
  const moving=name.includes('locomotion'),amplitude=name==='damaged-locomotion'?.025:.07;
  for(let i=0;i<=90;i++){
   const time=clip.duration*i/90,phase=i/90*Math.PI*2;
   key(name,'body',time);
   for(let n=0;n<7;n++)key(name,'segment'+n,time,[0,moving?Math.sin(phase-n*.75)*amplitude:0,0]);
   key(name,'tool',time,[name==='damaged-locomotion'?.12:0,0,0]);key(name,'toolTip',time);
  }
 }
}

const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function bakeConduitAttacks(model,definition,{key}){
 for(const attack of definition.attacks){
  const clip=model.animations.find(c=>c.id==='attack-'+attack.id),name=clip.id,end=attack.anticipation+attack.active;clip.tracks={};
  const times=[...new Set([0,attack.anticipation,end,clip.duration,...Array.from({length:Math.ceil(clip.duration*90)+1},(_,i)=>Math.min(clip.duration,i/90))])].sort((a,b)=>a-b);
  for(const time of times){
   const wind=ease(time/attack.anticipation),active=ease((time-attack.anticipation)/attack.active),strike=ease((time-attack.anticipation)/(attack.active*.3)),hold=1-ease((time-end)/attack.recovery);
   key(name,'body',time);
   for(let n=0;n<7;n++){
    let yaw=0;
    if(attack.id==='body-sweep')yaw=(-.12*wind+.34*active)*hold*(n===0?.3:1);
    if(attack.id==='constrict')yaw=(-.04*wind+.32*strike)*hold*(n===0?.2:1);
    if(attack.id==='lunge')yaw=Math.sin(n*.8)*.18*wind*(1-strike)*hold;
    if(attack.id==='emerge')yaw=Math.sin(n*.9)*.045*wind*(1-strike)*hold;
    key(name,'segment'+n,time,[0,yaw,0]);
   }
   const tool=attack.id==='emerge'?(-.35*wind+.5*strike)*hold:attack.id==='constrict'?-.20*strike*hold:0;
   key(name,'tool',time,[tool,0,0]);key(name,'toolTip',time,[-tool*.6,0,0]);
  }
 }
}

export function bakeConduitShutdown(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=90;i++){
   const time=clip.duration*i/90,settle=name==='post-defeat'?1:ease(time/1.2);
   key(name,'body',time);
   for(let n=0;n<7;n++){
    const jolt=name==='post-defeat'?0:Math.sin(time*13-n*.45)*Math.sin(Math.PI*settle)*.055;
    key(name,'segment'+n,time,[0,Math.sin(n*.8)*.045*settle+jolt,0]);
   }
   key(name,'tool',time,[.3*settle,0,0]);key(name,'toolTip',time,[-.12*settle,0,0]);
  }
 }
 // A brief pulse propagates from the front to the rear without lifting wheels.
 for(const name of ['light-hit','heavy-hit','stagger','chainsaw-contact','flame-contact','component-failure']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};clip.duration=name==='stagger'?.6:.5;
  const strength=['heavy-hit','stagger','component-failure'].includes(name)?.10:.04;
  for(let i=0;i<=60;i++){
   const time=clip.duration*i/60;key(name,'body',time);
   for(let n=0;n<7;n++){
    const phase=Math.max(0,Math.min(1,(time-(6-n)*.025)/(clip.duration-.15)));
    key(name,'segment'+n,time,[0,Math.sin(phase*Math.PI*2)*Math.sin(phase*Math.PI)*strength,0]);
   }
   key(name,'tool',time,[-Math.sin(Math.PI*time/clip.duration)*strength,0,0]);key(name,'toolTip',time);
  }
 }
}

export function beginConduitContact(entity,result,weapon){
 if(entity.creatureId!=='conduit'||!result.damage)return;
 if(result.failed||!entity.conduitContact||entity.conduitContact.time>=.4)entity.conduitContact={clip:result.failed?'component-failure':weapon==='flamethrower'?'flame-contact':'chainsaw-contact',time:0};
}
export function conduitContactPose(entity,clip,time,pose){
 const contact=entity.conduitContact;
 if(entity.creatureId!=='conduit'||entity.dead||!contact||contact.time>=.5)return pose;
 const result=pose||sampleAnimation(entity.inspectionModel,clip,time),reaction=sampleAnimation(entity.inspectionModel,contact.clip,contact.time,{loop:false});
 for(const joint of entity.inspectionModel.joints.filter(j=>j.name.startsWith('segment')||j.name==='tool')){
  const current=result[joint.id]||{},hit=reaction[joint.id];if(!hit)continue;
  result[joint.id]={...current,rotation:new T.Quaternion().fromArray(current.rotation||joint.rotation||[0,0,0,1]).multiply(new T.Quaternion().fromArray(hit.rotation)).toArray()};
 }
 return result;
}
