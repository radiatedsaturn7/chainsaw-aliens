import * as T from '../vendorBridge/three.js';
import {jointMatrices,sampleAnimation} from '../model3d/ModelRig.js';
export function demolisherFootTarget(time,side,failedSide=null,projectedScale=46){
 const duration=failedSide?2.4:2,failed=side===failedSide,duty=failed?.83:.65,speed=24/projectedScale*(failedSide?.675:1);
 const phase=((time/duration+(side==='R'?.5:0))%1+1)%1,stride=speed*duration*duty;
 if(phase<duty)return {y:.28,z:-.03+stride*(.5-phase/duty),planted:true};
 const swing=(phase-duty)/(1-duty),ease=swing*swing*(3-2*swing);
 return {y:.28+Math.sin(Math.PI*swing)*(failed?.035:.20),z:-.03+stride*(ease-.5),planted:false};
}
export function bakeDemolisherGait(model,joints,{make,key,definition}){
 const bounds=new T.Box3();for(const v of model.vertices)bounds.expandByPoint(new T.Vector3(...v.position));
 const size=bounds.getSize(new T.Vector3()),projectedScale=Math.min(definition.size[0]*46/size.z,definition.size[1]*46/size.y)*Math.cos(.25);
 for(const [name,failedSide] of [['locomotion',null],['damaged-locomotion','L'],['damaged-left-locomotion','L'],['damaged-right-locomotion','R']]){
  const duration=failedSide?2.4:2;
  const previous=model.animations.find(c=>c.id===name);if(previous){previous.tracks={};previous.duration=duration;previous.loop=true;}else make(name,duration,true);
  const clip=model.animations.find(c=>c.id===name);clip.events=[{time:0,type:'foot-plant',side:'L'},{time:duration*.5,type:'foot-plant',side:'R'}];
  for(let i=0;i<=Math.round(duration*60);i++){
   const time=i/60,phase=time/duration*Math.PI*2,compression=.12+(failedSide?.045*(1+Math.sin(phase*(failedSide==='L'?1:-1))):.02*(1-Math.cos(phase*2))),pitch=.035;
   key(name,'chassis',time,[pitch,0,0],[0,-compression,0]);key(name,'pendulum',time,[Math.sin(phase-.6)*.09,0,Math.sin(phase)*.025]);
   for(const side of ['L','R']){key(name,'drive'+side,time);key(name,'actuator'+side,time);key(name,'sole'+side,time);}
   const matrices=jointMatrices(model,sampleAnimation(model,name,time,{loop:false}));
   for(const side of ['L','R']){
    const hip=model.joints.find(j=>j.id===joints['drive'+side]),knee=model.joints.find(j=>j.id===joints['actuator'+side]),foot=model.joints.find(j=>j.id===joints['sole'+side]);
    const origin=new T.Vector3().setFromMatrixPosition(matrices.get(hip.id)),target=demolisherFootTarget(time,side,failedSide,projectedScale),dy=target.y-origin.y,dz=target.z-origin.z;
    const l1=Math.hypot(knee.position[1],knee.position[2]),l2=Math.hypot(foot.position[1],foot.position[2]),bend=-Math.acos(Math.max(-1,Math.min(1,(dy*dy+dz*dz-l1*l1-l2*l2)/(2*l1*l2))));
    const restUpper=Math.atan2(-knee.position[2],-knee.position[1]),restLower=Math.atan2(-foot.position[2],-foot.position[1]);
    const upper=Math.atan2(-dz,-dy)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend))-restUpper,lower=bend+restUpper-restLower;
    key(name,'drive'+side,time,[upper-pitch,0,0]);key(name,'actuator'+side,time,[lower,0,0]);key(name,'sole'+side,time,[-upper-lower,0,0]);
   }
  }
 }
}
