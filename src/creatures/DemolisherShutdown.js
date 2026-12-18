import * as T from '../vendorBridge/three.js';
import {jointMatrices,sampleAnimation} from '../model3d/ModelRig.js';
// Collapse within the articulated leg range, retaining both sole contacts.
export function bakeDemolisherShutdown(model,joints,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};clip.events=name==='defeat'?[{time:.9,type:'body-settle'}]:[];
  const times=name==='defeat'?Array.from({length:55},(_,i)=>i/30):[0,clip.duration];
  for(const time of times){
   const t=name==='post-defeat'?1.8:time,u=Math.min(1,t/.9),fall=u*u*(3-2*u),settle=t>.9?Math.sin((t-.9)/.9*Math.PI)*.035:0,pitch=.32*fall;
   key(name,'chassis',time,[pitch,0,0],[0,-1.10*fall+settle,0]);
   key(name,'pendulum',time,[-pitch+Math.sin(t*7)*.10*Math.sin(Math.PI*Math.min(1,t/1.8)),0,0]);
   for(const side of ['L','R']){key(name,'drive'+side,time);key(name,'actuator'+side,time);key(name,'sole'+side,time);}
   const matrices=jointMatrices(model,sampleAnimation(model,name,time,{loop:false}));
   for(const side of ['L','R']){
    const hip=model.joints.find(j=>j.id===joints['drive'+side]),knee=model.joints.find(j=>j.id===joints['actuator'+side]),foot=model.joints.find(j=>j.id===joints['sole'+side]);
    const origin=new T.Vector3().setFromMatrixPosition(matrices.get(hip.id)),dy=.28-origin.y,dz=-.03-origin.z,l1=Math.hypot(knee.position[1],knee.position[2]),l2=Math.hypot(foot.position[1],foot.position[2]);
    const bend=-Math.acos(Math.max(-1,Math.min(1,(dy*dy+dz*dz-l1*l1-l2*l2)/(2*l1*l2))));
    const restUpper=Math.atan2(-knee.position[2],-knee.position[1]),restLower=Math.atan2(-foot.position[2],-foot.position[1]),upper=Math.atan2(-dz,-dy)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend))-restUpper,lower=bend+restUpper-restLower;
    key(name,'drive'+side,time,[upper-pitch,0,0]);key(name,'actuator'+side,time,[lower,0,0]);key(name,'sole'+side,time,[-upper-lower,0,0]);
   }
  }
 }
}
