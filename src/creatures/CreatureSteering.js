import * as T from '../vendorBridge/three.js';
import {jointMatrices} from '../model3d/ModelRig.js';
const geometryCache=new WeakMap();
const smooth=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
// Robotic wheel-module steering: align the wheel planes while stationary,
// pivot with tangent rolling contact, then straighten before driving again.
export const steeredTurnFraction=p=>smooth((p-.15)/.7);
export function steeringWeight(p){return p<.15?smooth(p/.15):p>.85?smooth((1-p)/.15):1;}
export function wheelPivotGeometry(x,z){
 let steer=Math.atan2(z,-x);
 if(steer>Math.PI/2)steer-=Math.PI;
 if(steer< -Math.PI/2)steer+=Math.PI;
 return {steer,travelPerRadian:z*Math.sin(steer)-x*Math.cos(steer)};
}
export function recordSteeredTurn(e,angle,progress){
 e.steeringWeight=steeringWeight(progress);
 e.steeringYaw=(e.steeringYaw||0)+angle;
}
export function applyCreatureSteering(e,pose){
 if(!['loader','conduit'].includes(e.creatureId))return pose;
 for(const {steer,wheel,...geometry} of steeredWheelGeometry(e.inspectionModel)){
  pose[steer.id]={...pose[steer.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),geometry.steerAngle*(e.steeringWeight||0)).toArray()};
  pose[wheel.id]={...pose[wheel.id],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),(e.wheelAngle||0)+(e.steeringYaw||0)*geometry.travelPerRadian/(e.creatureId==='conduit'?.1:.3)).toArray()};
 }
 return pose;
}

// Renderer yaw pivots about mesh bounds, not necessarily the chassis origin.
// Bind matrices include the Conduit's nested segment offsets.
export function steeredWheelGeometry(model){
 if(geometryCache.has(model))return geometryCache.get(model);
 const bounds=new T.Box3();for(const v of model.vertices)bounds.expandByPoint(new T.Vector3(...v.position));
 const center=bounds.getCenter(new T.Vector3()),matrices=jointMatrices(model,{});
 const result=model.joints.filter(j=>j.name.startsWith('steerwheel')).map(steer=>{
  const wheel=model.joints.find(j=>j.name===steer.name.slice(5)),p=new T.Vector3().setFromMatrixPosition(matrices.get(steer.id)).sub(center);
  const turn=wheelPivotGeometry(p.x,p.z);
  return {steer,wheel,x:p.x,z:p.z,steerAngle:turn.steer,travelPerRadian:turn.travelPerRadian};
 });geometryCache.set(model,result);return result;
}
