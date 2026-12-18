import * as T from '../vendorBridge/three.js';
import {jointMatrices,solveIK,setKeyframe} from '../model3d/ModelRig.js';
// The failed chassis settles into folded linkages. Feet stay on the same floor
// plane instead of rotating through it with the old generic body tilt.
export function bakeWatcherShutdown(model,joints){
 const defeat=model.animations.find(c=>c.id==='defeat'),rest=model.animations.find(c=>c.id==='post-defeat');
 defeat.tracks={};rest.tracks={};defeat.events=[{time:.6,type:'body-settle'}];
 const hub=model.joints.find(j=>j.id===joints.hub),stalk=model.joints.find(j=>j.id===joints.stalk);let finalPose;
 for(let i=0;i<=30;i++){
  const time=i/30,t=Math.min(1,time/.6),fall=t*t*(3-2*t),bounce=time>.6?Math.sin((time-.6)/.4*Math.PI)*.018:0;
  let pose={[hub.id]:{position:hub.position.map((v,k)=>v+(k===1?-.25*fall+bounce:0)),rotation:new T.Quaternion().setFromEuler(new T.Euler(0,0,.04*fall)).toArray()},[joints.optics]:{rotation:new T.Quaternion().setFromEuler(new T.Euler(-.18*fall,0,0)).toArray()},[joints.stalk]:{rotation:[0,0,0,1],position:stalk.position.map((v,k)=>v+(k===1?.20*fall:0))}};
  for(const side of ['L','R'])for(let n=0;n<3;n++){
   const label=side+n;
   pose=solveIK(model,pose,joints['pad'+label],[side==='L'?-.88:.88,.30,(n-1)*.31*1.7],{chainLength:2,iterations:48,tolerance:.0001});
   const matrix=jointMatrices(model,pose).get(joints['link'+label]);pose[joints['pad'+label]]={rotation:new T.Quaternion().setFromRotationMatrix(matrix).invert().toArray()};
  }
  for(const [id,transform]of Object.entries(pose))setKeyframe(model,defeat.id,id,time,transform);
  finalPose=pose;
 }
 for(const [id,transform]of Object.entries(finalPose)){
  setKeyframe(model,defeat.id,id,defeat.duration,transform);
  for(const time of [0,rest.duration])setKeyframe(model,rest.id,id,time,transform);
 }
}
