import * as T from '../../src/vendorBridge/three.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
// Independent corner enumeration is the reference for transformed collision bounds.
const boundsCache=new WeakMap();
export function corners(model,visual,shapes){
 let bounds=boundsCache.get(model);
 if(!bounds){const box=new T.Box3();for(const v of model.vertices)box.expandByPoint(new T.Vector3(...v.position));bounds={origin:box.getCenter(new T.Vector3()),size:box.getSize(new T.Vector3())};boundsCache.set(model,bounds);}
 const {origin,size}=bounds,binding=visual.model;
 const fit=Math.min(Math.max(1,visual.w)/Math.max(.001,size.z),Math.max(1,visual.h)/Math.max(.001,size.y));
 const rotation=binding.rotation||[0,0,0],turn=new T.Matrix4().compose(new T.Vector3(),new T.Quaternion().setFromEuler(new T.Euler(rotation[0],rotation[1]+(visual.facing<0?-Math.PI/2:Math.PI/2),rotation[2])),new T.Vector3(...(binding.scale||[1,1,1])));
 const offset=new T.Vector3(...(binding.position||[0,0,0])).sub(origin),matrices=jointMatrices(model,visual.pose||sampleAnimation(model,binding.clip,visual.time||0));
 return shapes.map(shape=>{
  const bounds=new T.Box3();
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
   const p=new T.Vector3(shape.center[0]+x*shape.size[0]/2,shape.center[1]+y*shape.size[1]/2,shape.center[2]+z*shape.size[2]/2);
   p.applyMatrix4(matrices.get(shape.joint)).add(offset).applyMatrix4(turn).multiplyScalar(fit);bounds.expandByPoint(p);
  }
  return {x:visual.x+visual.w/2+bounds.min.x,y:visual.y+visual.h/2-bounds.max.y,w:Math.max(.1,bounds.max.x-bounds.min.x),h:Math.max(.1,bounds.max.y-bounds.min.y)};
 });
}
