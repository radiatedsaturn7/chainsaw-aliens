import * as T from '../vendorBridge/three.js';
import {jointMatrices,solveIK,setKeyframe} from '../model3d/ModelRig.js';
// Alternating tripods keep at least three feet attached. In the authored rest
// frame feet are below the body; the runtime ceiling mount inverts this frame.
export function watcherFootTarget(time,side,index,speed){
 const phase=((time+((index+(side==='L'?0:1))%2)*.5)%1+1)%1,duty=.65,stride=speed*duty,z=(index-1)*.31*1.7;
 if(phase<duty)return {position:[side==='L'?-.88:.88,.30,z+stride*(.5-phase/duty)],planted:true};
 const t=(phase-duty)/(1-duty),ease=t*t*(3-2*t);
 return {position:[side==='L'?-.88:.88,.30+Math.sin(Math.PI*t)*.09,z+stride*(ease-.5)],planted:false};
}
export function bakeWatcherGait(model,joints){
 const clip=model.animations.find(c=>c.id==='locomotion');clip.duration=1;clip.loop=true;clip.tracks={};clip.events=[{time:0,type:'foot-plant',tripod:0},{time:.5,type:'foot-plant',tripod:1}];
 const bounds=new T.Box3();for(const v of model.vertices)bounds.expandByPoint(new T.Vector3(...v.position));const size=bounds.getSize(new T.Vector3()),fit=Math.min(1.8*46/size.z,.85*46/size.y),speed=34/fit;
 for(let i=0;i<=60;i++){
  const time=i/60;let pose={};
  for(const side of ['L','R'])for(let n=0;n<3;n++){
   const label=side+n,target=watcherFootTarget(time,side,n,speed);
   pose=solveIK(model,pose,joints['pad'+label],target.position,{chainLength:2,iterations:36,tolerance:.0001});
   const matrices=jointMatrices(model,pose),parent=new T.Quaternion().setFromRotationMatrix(matrices.get(joints['link'+label]));
   // Keep the contact pad level instead of rolling it through the ceiling.
   pose[joints['pad'+label]]={rotation:parent.invert().toArray()};
  }
  for(const [id,transform] of Object.entries(pose))setKeyframe(model,'locomotion',id,time,transform);
 }
}
