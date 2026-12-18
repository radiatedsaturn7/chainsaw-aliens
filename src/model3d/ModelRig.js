import * as THREE from '../vendorBridge/three.js';
import {legClearance,legRadii,separateLegs} from './LegCollision.js';
import {modelId} from './ModelDocument.js';
const identity=[0,0,0,1];
const v=value=>new THREE.Vector3(...value);
const q=value=>new THREE.Quaternion(...value);
const rad=degrees=>degrees*Math.PI/180;
export function defaultJointRotationLimits(name=''){
  const n=String(name).toLowerCase();let degrees=[[-90,90],[-90,90],[-90,90]];
  if(/elbow|forearm|lower.?arm/.test(n))degrees=[[-8,150],[-35,35],[-20,20]];
  else if(/knee|shin|calf|lower.?leg|left.?leg|right.?leg/.test(n))degrees=[[0,145],[-18,18],[-12,12]];
  else if(/wrist/.test(n))degrees=[[-65,65],[-45,45],[-55,55]];
  else if(/ankle|foot/.test(n))degrees=[[-35,45],[-18,18],[-28,28]];
  else if(/neck|head/.test(n))degrees=[[-45,45],[-70,70],[-55,55]];
  else if(/shoulder|upper.?arm|arm/.test(n))degrees=[[-110,160],[-75,75],[-95,95]];
  else if(/hip|thigh|upper.?leg|up.?leg/.test(n))degrees=[[-105,105],[-55,55],[-65,65]];
  return {min:degrees.map(([min])=>rad(min)),max:degrees.map(([,max])=>rad(max))};
}
export function normalizeJointRotationLimits(limits,name=''){
  const fallback=defaultJointRotationLimits(name),min=Array.isArray(limits?.min)?limits.min:[],max=Array.isArray(limits?.max)?limits.max:[];
  return {min:[0,1,2].map(i=>Number.isFinite(Number(min[i]))?Number(min[i]):fallback.min[i]),max:[0,1,2].map(i=>Number.isFinite(Number(max[i]))?Number(max[i]):fallback.max[i])};
}
export function clampJointRotation(rotation,limits,name=''){
  // YXZ keeps a mechanical yaw swivel continuous through a full turn without
  // interpreting its rear-facing half as a forbidden pitch/roll inversion.
  const order=limits?.rotationOrder==='YXZ'?'YXZ':'XYZ';
  const euler=new THREE.Euler().setFromQuaternion(q(rotation||identity),order),bounds=normalizeJointRotationLimits(limits,name);
  const angles=[euler.x,euler.y,euler.z].map((angle,i)=>Math.max(bounds.min[i],Math.min(bounds.max[i],angle)));
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(...angles,order)).normalize().toArray();
}
export function clampPoseRotations(model,pose={}){
  const result={...pose};
  for(const joint of model.joints){const state=result[joint.id];if(state?.rotation)result[joint.id]={...state,rotation:clampJointRotation(state.rotation,joint.rotationLimits,joint.name)};}
  return result;
}
const torsoCollisionCache=new WeakMap();
export function invalidatePoseCollisionCache(model){torsoCollisionCache.delete(model);}
function torsoCollisionShape(model){
  if(torsoCollisionCache.has(model))return torsoCollisionCache.get(model);
  const central=model.joints.filter(j=>/hips?|pelvis|spine|chest|torso|abdomen|^root$/i.test(j.name));
  const priority=j=>/hips?|pelvis/i.test(j.name)?0:/spine|chest|torso|abdomen/i.test(j.name)?1:2;
  const primary=[...central].sort((a,b)=>priority(a)-priority(b))[0];if(!primary){torsoCollisionCache.set(model,null);return null;}
  const ids=new Set(central.map(j=>j.id)),bind=jointMatrices(model),inverse=bind.get(primary.id).clone().invert();
  const points=[];
  for(const vertex of model.vertices){const centralWeight=(vertex.weights||[]).reduce((sum,w)=>sum+(ids.has(w.joint)?w.weight:0),0),limbWeight=(vertex.weights||[]).reduce((sum,w)=>sum+(/arm|shoulder|elbow|forearm|wrist|hand|finger|thigh|leg|knee|calf|shin|ankle|foot/i.test(model.joints.find(j=>j.id===w.joint)?.name||'')?w.weight:0),0);if(centralWeight<.3||limbWeight>.55)continue;points.push(new THREE.Vector3(...vertex.position).applyMatrix4(inverse));}
  if(points.length<8){torsoCollisionCache.set(model,null);return null;}
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const p of points)for(let i=0;i<3;i++){min[i]=Math.min(min[i],p.toArray()[i]);max[i]=Math.max(max[i],p.toArray()[i]);}
  const center=min.map((n,i)=>(n+max[i])/2),radius=min.map((n,i)=>Math.max(.035,(max[i]-n)*.56));
  const boundsMin=[Infinity,Infinity,Infinity],boundsMax=[-Infinity,-Infinity,-Infinity];for(const vertex of model.vertices)for(let i=0;i<3;i++){boundsMin[i]=Math.min(boundsMin[i],vertex.position[i]);boundsMax[i]=Math.max(boundsMax[i],vertex.position[i]);}const height=Math.max(.01,...boundsMax.map((n,i)=>n-boundsMin[i]));
  const shape={joint:primary.id,centralIds:ids,center,radius,margin:height*.045};torsoCollisionCache.set(model,shape);return shape;
}
function limbSide(name){const n=name.toLowerCase();if(/left|(?:^|[_\-.])l(?:$|[_\-.])|_l$/.test(n))return 'left';if(/right|(?:^|[_\-.])r(?:$|[_\-.])|_r$/.test(n))return 'right';return n;}
function groupPenetratesTorso(model,pose,shape,group){
  const matrices=jointMatrices(model,pose),inverse=matrices.get(shape.joint).clone().invert(),joints=new Map(model.joints.map(j=>[j.id,j]));
  for(const joint of group){if(!joint.parent||!joints.has(joint.parent)||shape.centralIds.has(joint.parent))continue;const a=new THREE.Vector3().setFromMatrixPosition(matrices.get(joint.parent)).applyMatrix4(inverse),b=new THREE.Vector3().setFromMatrixPosition(matrices.get(joint.id)).applyMatrix4(inverse);let deep=0;
    for(let i=1;i<=7;i++){const p=a.clone().lerp(b,i/8),d=Math.sqrt(((p.x-shape.center[0])/shape.radius[0])**2+((p.y-shape.center[1])/shape.radius[1])**2+((p.z-shape.center[2])/shape.radius[2])**2),penetration=(1-d)*Math.min(...shape.radius);if(penetration>shape.margin&&++deep>=2)return true;}
  }return false;
}
export function constrainPoseAgainstBody(model,pose={}){
  const shape=torsoCollisionShape(model);if(!shape)return pose;
  const limbPattern=/arm|shoulder|elbow|forearm|wrist|hand|thigh|upper.?leg|lower.?leg|knee|calf|shin|ankle|foot/i;
  const groups=new Map();for(const joint of model.joints){if(!limbPattern.test(joint.name)||/finger|thumb|toe/i.test(joint.name))continue;const side=limbSide(joint.name);if(!groups.has(side))groups.set(side,[]);groups.get(side).push(joint);}
  let result=pose;
  for(const group of groups.values()){
    if(!groupPenetratesTorso(model,result,shape,group))continue;
    const target=result,base={...result};for(const joint of group)base[joint.id]={...(target[joint.id]||{}),rotation:joint.rotation};
    if(groupPenetratesTorso(model,base,shape,group))continue;
    let low=0,high=1;
    for(let step=0;step<7;step++){const alpha=(low+high)/2,trial={...target};for(const joint of group){const from=new THREE.Quaternion(...joint.rotation),to=new THREE.Quaternion(...(target[joint.id]?.rotation||joint.rotation));trial[joint.id]={...(target[joint.id]||{}),rotation:from.slerp(to,alpha).normalize().toArray()};}if(groupPenetratesTorso(model,trial,shape,group))high=alpha;else low=alpha;}
    for(const joint of group){const from=new THREE.Quaternion(...joint.rotation),to=new THREE.Quaternion(...(target[joint.id]?.rotation||joint.rotation));result={...result,[joint.id]:{...(target[joint.id]||{}),rotation:from.slerp(to,low).normalize().toArray()}};}
  }
  return result;
}
export function constrainPoseAgainstLegs(model,pose={}){
 const chain=side=>{
  const upper=model.joints.find(j=>limbSide(j.name)===side&&/thigh|upper.?leg|up.?leg|^leftLeg$|^rightLeg$/i.test(j.name));
  const lower=upper&&model.joints.find(j=>j.parent===upper.id&&/knee|shin|calf|lower.?leg/i.test(j.name));
  const foot=lower&&model.joints.find(j=>j.parent===lower.id&&/foot|ankle/i.test(j.name));
  return foot?[upper,lower,foot]:null;
 };
 const left=chain('left'),right=chain('right');if(!left||!right)return pose;
 const points=(chain,matrices)=>chain.map(j=>new THREE.Vector3().setFromMatrixPosition(matrices.get(j.id)));
 const bind=jointMatrices(model),radii=legRadii(points(left,bind),points(right,bind));
 const joints=[...left.slice(0,2),...right.slice(0,2)];let result=pose;
 separateLegs(t=>{
  result={...pose};for(const j of joints)result[j.id]={...pose[j.id],rotation:q(j.rotation||identity).slerp(q(pose[j.id]?.rotation||j.rotation||identity),t).toArray()};
 },()=>{const m=jointMatrices(model,result);return legClearance(points(left,m),points(right,m),radii);});
 return result;
}
export function constrainPose(model,pose={}){return constrainPoseAgainstLegs(model,constrainPoseAgainstBody(model,clampPoseRotations(model,pose)));}
export function jointMatrices(model, pose={}) {
  const matrices=new Map(),visiting=new Set();
  const visit=id=>{
    if(matrices.has(id))return matrices.get(id);
    if(visiting.has(id))throw Error('Joint hierarchy contains a cycle');
    const joint=model.joints.find(j=>j.id===id);if(!joint)throw Error('Joint parent not found');
    visiting.add(id);const state=pose[id]||{};
    const matrix=new THREE.Matrix4().compose(v(state.position||joint.position),q(state.rotation||joint.rotation||identity),v(state.scale||joint.scale||[1,1,1]));
    if(joint.parent)matrix.premultiply(visit(joint.parent));
    visiting.delete(id);matrices.set(id,matrix);return matrix;
  };
  for(const joint of model.joints)visit(joint.id);return matrices;
}
export function addJoint(model, worldPosition, parent=null, name='Joint') {
  if(parent&&!model.joints.some(j=>j.id===parent))throw Error('Select a valid parent joint');
  const local=v(worldPosition);if(parent)local.applyMatrix4(jointMatrices(model).get(parent).clone().invert());
  const joint={id:modelId(model,'joint'),name,parent,position:local.toArray(),rotation:[...identity],scale:[1,1,1]};
  model.joints.push(joint);return joint.id;
}
export function assignVerticesToJoint(model, vertices, jointId, weight=1) {
  if(!model.joints.some(j=>j.id===jointId))throw Error('Select a joint');
  weight=Math.max(0,Math.min(1,Number(weight)));if(!Number.isFinite(weight))throw Error('Invalid weight');
  for(const vertex of model.vertices.filter(v=>vertices.includes(v.id))){
    const previous=(vertex.weights||[]).find(w=>w.joint===jointId);
    const other=(vertex.weights||[]).filter(w=>w.joint!==jointId),total=other.reduce((n,w)=>n+w.weight,0);
    vertex.weights=other.map(w=>({...w,weight:total?w.weight*(1-weight)/total:0})).filter(w=>w.weight>0);
    if(weight>0)vertex.weights.push({...(previous||{}),joint:jointId,weight});
  }
}
export function addAnimation(model,name='Animation',duration=1){
  const clip={id:modelId(model,'clip'),name,duration:Math.max(0.01,duration),fps:24,loop:true,tracks:{}};model.animations.push(clip);return clip.id;
}
export function setKeyframe(model,clipId,jointId,time,transform){
  const clip=model.animations.find(c=>c.id===clipId),joint=model.joints.find(j=>j.id===jointId);
  if(!clip||!joint)throw Error('Select an animation and joint');
  if(!Number.isFinite(time)||time<0)throw Error('Invalid keyframe time');
  clip.duration=Math.max(clip.duration,time);clip.tracks[jointId] ||= [];
  const key={time,position:[...(transform.position||joint.position)],rotation:clampJointRotation(q(transform.rotation||joint.rotation||identity).normalize().toArray(),joint.rotationLimits,joint.name),scale:[...(transform.scale||joint.scale||[1,1,1])]};
  clip.tracks[jointId]=clip.tracks[jointId].filter(k=>Math.abs(k.time-time)>1e-6).concat(key).sort((a,b)=>a.time-b.time);
}
export function sampleAnimation(model,clipId,time,{loop=true}={}){
  const clip=model.animations.find(c=>c.id===clipId);if(!clip)return {};
  const t=loop&&clip.loop?((time%clip.duration)+clip.duration)%clip.duration:Math.max(0,Math.min(clip.duration,time));const pose={};
  for(const [id,keys] of Object.entries(clip.tracks)){
    if(!keys.length)continue;let a=keys[0],b=keys.at(-1);
    if(t<=a.time)b=a;else if(t>=b.time)a=b;else for(let i=1;i<keys.length;i++)if(keys[i].time>=t){a=keys[i-1];b=keys[i];break;}
    const alpha=a===b?0:(t-a.time)/(b.time-a.time);
    pose[id]={position:v(a.position).lerp(v(b.position),alpha).toArray(),rotation:q(a.rotation).slerp(q(b.rotation),alpha).normalize().toArray(),scale:v(a.scale).lerp(v(b.scale),alpha).toArray()};
  }return clampPoseRotations(model,pose);
}
export function skinVertices(model,pose={}, {normals=false}={}){
  const bind=jointMatrices(model),animated=jointMatrices(model,pose),skin=new Map([...bind].map(([id,matrix])=>[id,animated.get(id).clone().multiply(matrix.clone().invert())]));
  const referenced=new Map();for(const vertex of model.vertices)for(const influence of vertex.weights||[]){const ref=influence.bindMatrixRef,key=influence.joint+':'+ref;if(ref&&!referenced.has(key)&&model.bindMatrices?.[ref]&&animated.has(influence.joint))referenced.set(key,animated.get(influence.joint).clone().multiply(new THREE.Matrix4().fromArray(model.bindMatrices[ref])));}
  return model.vertices.map(vertex=>{
    const output=new THREE.Vector3(),blended=normals?new THREE.Matrix4():null; if(blended)blended.elements.fill(0);let total=0;
    for(const influence of vertex.weights||[]){const matrix=influence.bindMatrixRef?referenced.get(influence.joint+':'+influence.bindMatrixRef):influence.bindMatrix&&animated.has(influence.joint)?animated.get(influence.joint).clone().multiply(new THREE.Matrix4().fromArray(influence.bindMatrix)):skin.get(influence.joint);if(!matrix||!(influence.weight>0))continue;output.addScaledVector(v(vertex.position).applyMatrix4(matrix),influence.weight);total+=influence.weight;if(blended)for(let i=0;i<16;i++)blended.elements[i]+=matrix.elements[i]*influence.weight;}
    if(total<1)output.addScaledVector(v(vertex.position),1-total);else if(total>1)output.divideScalar(total);
    if(blended){if(total<1)for(const i of [0,5,10,15])blended.elements[i]+=1-total;else if(total>1)for(let i=0;i<16;i++)blended.elements[i]/=total;}
    return {id:vertex.id,position:output.toArray(),...(blended?{normalMatrix:new THREE.Matrix3().getNormalMatrix(blended)}:{})};
  });
}
export function solveIK(model,pose,endJointId,target,{chainLength=3,iterations=24,tolerance=0.001}={}){
  const end=model.joints.find(j=>j.id===endJointId);if(!end)throw Error('Select the chain end joint');
  const result=structuredClone(pose),goal=v(target),chain=[];let parent=end.parent;
  while(parent&&chain.length<chainLength){const joint=model.joints.find(j=>j.id===parent);if(!joint)break;chain.push(joint);parent=joint.parent;}
  for(let step=0;step<iterations;step++){
    for(const joint of chain){
      const matrices=jointMatrices(model,result),origin=new THREE.Vector3().setFromMatrixPosition(matrices.get(joint.id));
      const tip=new THREE.Vector3().setFromMatrixPosition(matrices.get(end.id));if(tip.distanceTo(goal)<tolerance)return result;
      const from=tip.sub(origin),to=goal.clone().sub(origin);if(from.lengthSq()<1e-10||to.lengthSq()<1e-10)continue;
      const delta=new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize());
      const world=new THREE.Quaternion().setFromRotationMatrix(matrices.get(joint.id));
      const parentRotation=joint.parent?new THREE.Quaternion().setFromRotationMatrix(matrices.get(joint.parent)):new THREE.Quaternion();
      result[joint.id]={...(result[joint.id]||{}),rotation:clampJointRotation(parentRotation.invert().multiply(delta).multiply(world).normalize().toArray(),joint.rotationLimits,joint.name)};
    }
  }return result;
}

function matrixTransform(matrix){
  const position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();
  matrix.decompose(position,rotation,scale);return {position:position.toArray(),rotation:rotation.toArray(),scale:scale.toArray()};
}
export function reparentJoint(model,jointId,parent=null){
  const joint=model.joints.find(j=>j.id===jointId);if(!joint)throw Error('Select a joint');
  if(parent===joint.parent)return;
  let ancestor=parent;
  while(ancestor){if(ancestor===jointId)throw Error('A joint cannot be parented to its descendant');const next=model.joints.find(j=>j.id===ancestor);if(!next)throw Error('Parent joint not found');ancestor=next.parent;}
  const bind=jointMatrices(model),local=bind.get(jointId).clone();
  if(parent)local.premultiply(bind.get(parent).clone().invert());
  // Bake the old world motion into the new parent's local coordinates.
  const tracks=new Map();
  for(const clip of model.animations){
    if(!Object.keys(clip.tracks).length)continue;
    const times=new Set([0,clip.duration,...Object.values(clip.tracks).flatMap(keys=>keys.map(k=>k.time))]);
    for(let t=0;t<clip.duration;t+=1/Math.max(1,Number(clip.fps)||24))times.add(t);
    const keys=[...times].sort((a,b)=>a-b).map(time=>{
      const world=jointMatrices(model,sampleAnimation(model,clip.id,time,{loop:false})),matrix=world.get(jointId).clone();
      if(parent)matrix.premultiply(world.get(parent).clone().invert());
      return {time,...matrixTransform(matrix)};
    });tracks.set(clip.id,keys);
  }
  Object.assign(joint,matrixTransform(local),{parent});
  for(const clip of model.animations)if(tracks.has(clip.id))clip.tracks[jointId]=tracks.get(clip.id);
}
export function deleteJoint(model,jointId){
  const joint=model.joints.find(j=>j.id===jointId);if(!joint)throw Error('Select a joint');
  for(const child of model.joints.filter(j=>j.parent===jointId))reparentJoint(model,child.id,joint.parent);
  model.joints=model.joints.filter(j=>j.id!==jointId);
  for(const clip of model.animations)delete clip.tracks[jointId];
  for(const vertex of model.vertices){const weights=(vertex.weights||[]).filter(w=>w.joint!==jointId),total=weights.reduce((n,w)=>n+w.weight,0);vertex.weights=weights.map(w=>({...w,weight:total?w.weight/total:0}));}
}
