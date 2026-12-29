import * as T from '../vendorBridge/three.js';
import {sampleAnimation,solveIK} from '../model3d/ModelRig.js';
const cache=new WeakMap();
const failureParts={demolisher:['left-actuator','right-actuator'],watcher:['legs'],caretaker:['restraint-arm','treatment-arm'],broadcaster:['speaker-left','speaker-right'],extinguisher:['nozzle'],assembler:['arm-left','arm-right']};
export const creatureFailureParts=id=>failureParts[id]||[];
export function creatureArmFailurePoses(model){
 if(cache.has(model))return cache.get(model);
 const joints=Object.fromEntries(model.joints.map(j=>[j.name,j.id])),poses={};
 for(const [component,upper,tip,end,target]of [
  ['restraint-arm','restraint','restraintTip','cuffContact',[-.70,.72,.50]],
  ['treatment-arm','treatment','treatmentTip','needle',[.70,.72,.50]]
 ]){
  if(!joints[end])continue;
  const pose=solveIK(model,{},joints[end],target,{chainLength:2,iterations:100,tolerance:.0001});
  poses[component]={[joints[upper]]:pose[joints[upper]]||{rotation:[0,0,0,1]},[joints[tip]]:pose[joints[tip]]||{rotation:[0,0,0,1]}};
 }
 for(const [side,component]of [['L','speaker-left'],['R','speaker-right']]){
  const speaker=joints['speaker'+side],diaphragm=joints['diaphragm'+side];if(!speaker||!diaphragm)continue;
  poses[component]={[speaker]:{rotation:new T.Quaternion().setFromEuler(new T.Euler(.55,0,side==='L'?.12:-.12)).toArray()},[diaphragm]:{rotation:[0,0,0,1],position:model.joints.find(j=>j.id===diaphragm).position.slice()}};
 }
 if(joints.nozzle&&joints.nozzleTip)poses.nozzle=Object.fromEntries([[joints.nozzle,.45],[joints.nozzleTip,.15]].map(([joint,angle])=>[joint,{rotation:new T.Quaternion().setFromEuler(new T.Euler(angle,0,0)).toArray()}]));
 for(const [side,component]of [['L','arm-left'],['R','arm-right']]){
  const upper=joints['fabricator'+side],tip=joints['fabricator'+side+'Tip'];if(!upper||!tip)continue;
  poses[component]={[upper]:{rotation:new T.Quaternion().setFromEuler(new T.Euler(.55,side==='L'?-.5:.5,0)).toArray()},[tip]:{rotation:new T.Quaternion().setFromEuler(new T.Euler(.4,0,0)).toArray()}};
 }
 if(poses['arm-left'])for(let i=0;i<3;i++){const grip=joints['gripL'+i];if(grip)poses['arm-left'][grip]={rotation:[0,0,0,1]};}
 if(joints.coreHatch)poses.legs={[joints.coreHatch]:{rotation:new T.Quaternion().setFromEuler(new T.Euler(-1.1,0,0)).toArray()}};
 cache.set(model,poses);return poses;
}
export function tickCreatureDamagePose(entity,dt){
 const parts=creatureFailureParts(entity.creatureId);if(!parts.length)return;
 entity.failurePoseWeights ||= {};
 const step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))/.3;
 for(const id of parts){const old=entity.failurePoseWeights[id]||0;entity.failurePoseWeights[id]=Math.max(0,Math.min(1,old+(entity.creatureState.components[id].failed?step:-step)));}
}
export function creatureDamagePose(model,clip,time,weights){
 if(!weights||!Object.values(weights).some(w=>w>0))return null;
 const result=sampleAnimation(model,clip,time),failures=creatureArmFailurePoses(model);
 for(const [id,weight]of Object.entries(weights)){
  const w=Math.max(0,Math.min(1,weight));if(!w)continue;
  for(const [joint,transform]of Object.entries(failures[id]||{})){
   const bind=model.joints.find(j=>j.id===joint),current=result[joint]||{};
   const position=transform.position?{position:(current.position||bind.position).map((v,i)=>v+(transform.position[i]-v)*w)}:{};
   result[joint]={...current,...position,rotation:new T.Quaternion().fromArray(current.rotation||bind.rotation||[0,0,0,1]).slerp(new T.Quaternion().fromArray(transform.rotation||[0,0,0,1]),w).toArray()};
  }
 }
 // Both disabled speaker banks silence the shared vocal tissue. A single
 // failed bank must not freeze the surviving bank's sound preparation.
 const vocal=model.joints.find(j=>j.name==='vocalFold');
 const silence=Math.min(weights['speaker-left']||0,weights['speaker-right']||0);
 if(vocal&&silence>0){const current=result[vocal.id]||{};result[vocal.id]={...current,position:(current.position||vocal.position).map((v,i)=>v+(vocal.position[i]-v)*Math.min(1,silence))};}
 // Both fabrication arms disabled release the chamber's protective shutters.
 const chamberOpen=Math.min(weights['arm-left']||0,weights['arm-right']||0);
 if(chamberOpen>0)for(const [side,direction]of [['L',-1],['R',1]]){
  const door=model.joints.find(j=>j.name==='chamberDoor'+side);if(!door)continue;
  const current=result[door.id]||{},position=(current.position||door.position).slice();position[0]+=(door.position[0]+direction*.30-position[0])*Math.min(1,chamberOpen);result[door.id]={...current,position};
 }
 // Both support actuators must fail before the Demolisher's core shields release.
 const coreOpen=Math.min(weights['left-actuator']||0,weights['right-actuator']||0);
 if(coreOpen>0)for(const [side,direction]of [['L',-1],['R',1]]){
  const door=model.joints.find(j=>j.name==='coreDoor'+side);if(!door)continue;
  const current=result[door.id]||{};result[door.id]={...current,rotation:new T.Quaternion().setFromEuler(new T.Euler(0,direction*1.3*Math.min(1,coreOpen),0)).toArray()};
 }
 return result;
}
