import * as T from '../vendorBridge/three.js';
import {sampleAnimation,setKeyframe} from '../model3d/ModelRig.js';
// Only non-support joints move: idle gestures must not slide feet or wheels.
const gestures={
 demolisher:[['pendulum',[.08,0,.05]]],watcher:[['optics',[.08,.35,0]]],
 excavator:[['bucket',[-.13,0,0]]],caretaker:[['patient',[.07,.12,0]]],
 loader:[['carriage',[0,0,0],[0,.045,0]]],scroller:[['head',[.12,-.1,0]]],
 compactor:[['jaw',[-.09,0,0]]],display:[['head',[0,.2,.04]]],
 conduit:[['tool',[-.12,0,0]]],broadcaster:[['speakerL',[0,.12,0]],['speakerR',[0,-.1,0]]],
 extinguisher:[['nozzle',[-.09,0,0]]],assembler:[['gripL0',[0,0,.16]],['gripL1',[0,0,-.16]]]
};
export function bakeCreatureIdleVariation(model,id){
 const profile=gestures[id],idle=model.animations.find(c=>c.id==='idle'),alt=model.animations.find(c=>c.id==='alternate-idle');
 // Employee already has an independently authored slower typing pattern.
 if(!profile||!idle||!alt)return;
 alt.tracks=structuredClone(idle.tracks);alt.duration=idle.duration;alt.events=[];
 for(let frame=0;frame<=60;frame++){
  const time=alt.duration*frame/60,weight=Math.sin(Math.PI*frame/60)**2,pose=sampleAnimation(model,'idle',time);
  for(const [name,angles,offset=[0,0,0]]of profile){
   const joint=model.joints.find(j=>j.name===name);if(!joint)throw Error('Missing idle gesture joint '+id+':'+name);
   const base=pose[joint.id]||joint;
   const extra=new T.Quaternion().setFromEuler(new T.Euler(...angles.map(a=>a*weight)));
   setKeyframe(model,alt.id,joint.id,time,{rotation:new T.Quaternion().fromArray(base.rotation).multiply(extra).toArray(),position:base.position.map((v,i)=>v+offset[i]*weight),scale:base.scale});
  }
 }
}
const healthy=e=>!e.creatureState.heatAgitated&&!(e.hurtTimer>0)&&!Object.values(e.creatureState.components).some(c=>c.failed||c.heat>.05);
export function tickCreatureIdleVariation(e,dt){
 const calm=healthy(e)&&e.creatureDefinition.physical&&!e.dead&&e.creatureState.phase==='idle'&&!e.creatureState.attack&&!e.moving&&!e.restrainingPlayer&&!e.pivotTurn&&!e.chairTurn&&!e.trackedTurn;
 e.idleVariationTime=calm?(e.idleVariationTime||0)+Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)):0;
}
export function creatureIdleVariation(e,clip){
 if(clip!=='idle'||!healthy(e)||!e.creatureDefinition.physical||e.creatureState.phase!=='idle'||e.creatureState.attack||e.moving||e.dead||e.restrainingPlayer||e.pivotTurn||e.chairTurn||e.trackedTurn)return null;
 const time=(e.idleVariationTime||0)%14;
 return time>=6&&time<8?{clip:'alternate-idle',time:time-6}:null;
}
