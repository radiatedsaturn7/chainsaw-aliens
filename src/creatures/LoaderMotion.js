import {sampleAnimation} from '../model3d/ModelRig.js';
const smooth=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
export function loaderLiftHeight(attack,time){
 const end=attack.anticipation+attack.active;
 if(time<attack.anticipation)return 0;
 if(time<end)return .85*smooth((time-attack.anticipation)/(attack.active*.7));
 return .85*(1-smooth((time-end)/attack.recovery));
}
export function bakeLoaderLift(model,definition,{key}){
 const attack=definition.attacks.find(a=>a.id==='lift'),clip=model.animations.find(c=>c.id==='attack-lift');clip.tracks={};
 const times=[...new Set([0,attack.anticipation,attack.anticipation+attack.active,clip.duration,...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
 for(const time of times){key(clip.id,'body',time,[0,0,0]);key(clip.id,'carriage',time,[0,0,0],[0,loaderLiftHeight(attack,time),0]);}
}

export function loaderCrushHeight(attack,time){
 const end=attack.anticipation+attack.active;
 if(time<attack.anticipation)return .95*smooth(time/attack.anticipation);
 if(time<end)return .02+.93*(1-smooth((time-attack.anticipation)/(attack.active*.7)));
 return .02*(1-smooth((time-end)/attack.recovery));
}
export function bakeLoaderDriveAndCrush(model,definition,{key}){
 const ys=model.vertices.map(v=>v.position[1]),fit=definition.size[1]*46/(Math.max(...ys)-Math.min(...ys));
 for(const name of ['locomotion','damaged-locomotion','attack-charge','attack-push','attack-crush']){
  const clip=model.animations.find(c=>c.id===name),attack=definition.attacks.find(a=>'attack-'+a.id===name);clip.tracks={};
  const times=[...new Set([0,clip.duration,...(attack?[attack.anticipation,attack.anticipation+attack.active]:[]),...Array.from({length:Math.ceil(clip.duration*120)+1},(_,i)=>Math.min(clip.duration,i/120))])].sort((a,b)=>a-b);
  for(const time of times){
   const end=attack?attack.anticipation+attack.active:0;
   const height=attack?.id==='crush'?loaderCrushHeight(attack,time):attack?.id==='push'?0.1*smooth(time/attack.anticipation)*(1-smooth((time-end)/attack.recovery)):0;
   key(name,'body',time,[0,0,0]);key(name,'carriage',time,[0,0,0],[0,height,0]);
   const travel=attack?(attack.id==='charge'?180:attack.id==='push'?85:0)*Math.max(0,Math.min(attack.active,time-attack.anticipation)):time/clip.duration*2*Math.PI*.3*fit;
   for(const joint of model.joints.filter(j=>j.name.startsWith('wheel')))key(name,joint.name,time,[travel/(.3*fit),0,0]);
  }
 }
}

export function bakeLoaderShutdown(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  for(let i=0;i<=108;i++){
   const time=clip.duration*i/108,settle=name==='post-defeat'?1:smooth(time/1.2);
   // Loss of hydraulic pressure settles the tines without tipping a wheeled chassis.
   key(name,'body',time,[0,0,0]);key(name,'carriage',time,[0,0,0],[0,-.1*settle,0]);
   for(const joint of model.joints.filter(j=>j.name.startsWith('wheel')))key(name,joint.name,time,[0,0,0]);
  }
 }
}

// Keep a damaged mast continuous across the attack cancellation. The final
// lowered height is reconstructed from component state on room/save restoration.
export function beginLoaderHydraulicFailure(entity,previousPose){
 if(entity.creatureId!=='loader'||entity.loaderHydraulicFailure)return;
 if(!entity.creatureState.components.lift.failed&&!entity.creatureState.neutralized)return;
 const joint=entity.inspectionModel.joints.find(j=>j.name==='carriage');
 entity.loaderHydraulicFailure={from:(previousPose?.[joint.id]?.position||joint.position)[1]-joint.position[1],time:0};
}
export function tickLoaderHydraulicFailure(entity,dt){
 if(entity.loaderHydraulicFailure)entity.loaderHydraulicFailure.time=Math.min(1.2,entity.loaderHydraulicFailure.time+Math.max(0,Number.isFinite(dt)?dt:0));
}
export function loaderHydraulicPose(entity,clip,time,pose){
 if(entity.creatureId!=='loader')return pose;
 const state=entity.creatureState;
 if(!state.components.lift.failed&&!state.neutralized)return pose;
 const joint=entity.inspectionModel.joints.find(j=>j.name==='carriage'),failure=entity.loaderHydraulicFailure;
 const height=failure&&failure.time<1.2?failure.from+(-.1-failure.from)*smooth(failure.time/1.2):-.1;
 const result=pose||sampleAnimation(entity.inspectionModel,clip,time);
 result[joint.id]={...result[joint.id],position:joint.position.map((v,i)=>v+(i===1?height:0)),rotation:[0,0,0,1]};
 return result;
}
