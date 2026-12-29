import * as T from '../vendorBridge/three.js';
import {createHuskModel} from './HuskModel.js';
import {addJoint,jointMatrices} from '../model3d/ModelRig.js';
// Reuse the anatomical husk torso and rig, with its lower body fused into the seat.
export function addCouchOccupant(model,joints){
 const source=createHuskModel('husk'),world=jointMatrices(source),map=new Map();
 const point=p=>[p[0]*.82,(p[1]-.85)*.82+.90,p[2]*.82+.07];
 for(const bone of source.joints){
  if(/Leg|Knee|Foot/.test(bone.name))continue;
  if(bone.name==='body'){map.set(bone.id,joints.body);continue;}
  const p=point(new T.Vector3().setFromMatrixPosition(world.get(bone.id)).toArray());
  joints[bone.name]=addJoint(model,p,map.get(bone.parent)||joints.body,bone.name);map.set(bone.id,joints[bone.name]);
 }
 const vertices=new Map(source.vertices.map(v=>[v.id,v]));
 const selected=source.faces.filter(f=>f.vertices.every(id=>vertices.get(id).weights.every(w=>map.has(w.joint))));
 const ids=new Set(selected.flatMap(f=>f.vertices)),remap=new Map();
 for(const v of source.vertices)if(ids.has(v.id)){const id=`v-${model.nextId++}`;remap.set(v.id,id);model.vertices.push({...v,id,position:point(v.position),weights:v.weights.map(w=>({...w,joint:map.get(w.joint)}))});}
 for(const f of selected)model.faces.push({...f,id:`f-${model.nextId++}`,vertices:f.vertices.map(id=>remap.get(id)),material:f.material==='gum'?'groove':f.material});
}
