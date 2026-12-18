import * as T from '../vendorBridge/three.js';
import {jointMatrices,sampleAnimation} from '../model3d/ModelRig.js';
const boundsCache=new WeakMap();
export const rectsOverlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
// Same centering, actor yaw and fit scale as LevelScene3D. A component proxy
// belongs to one articulated link, not an entire limb chain in its rest pose.
export function creatureComponentRects(model,visual,shapes=model.collision.shapes){
 if(!visual)return [];
 let bounds=boundsCache.get(model);
 if(!bounds){const box=new T.Box3();for(const v of model.vertices)box.expandByPoint(new T.Vector3(...v.position));bounds={origin:box.getCenter(new T.Vector3()),size:box.getSize(new T.Vector3())};boundsCache.set(model,bounds);}
 const {origin,size}=bounds,binding=visual.model;
 const fit=Math.min(Math.max(1,visual.w)/Math.max(.001,size.z),Math.max(1,visual.h)/Math.max(.001,size.y));
 const rotation=binding.rotation||[0,0,0],yaw=visual.facing<0?-Math.PI/2:Math.PI/2;
 const turn=new T.Matrix4().compose(new T.Vector3(),new T.Quaternion().setFromEuler(new T.Euler(rotation[0],rotation[1]+yaw,rotation[2])),new T.Vector3(...(binding.scale||[1,1,1])));
 const offset=new T.Vector3(...(binding.position||[0,0,0])).sub(origin);
 const matrices=jointMatrices(model,visual.pose||sampleAnimation(model,binding.clip,visual.time||0));
 // An affine transform maps a box center directly; absolute matrix rows map
 // its half extents. This is exactly the eight-corner AABB, without allocating
 // and transforming eight vectors for every component query.
 const localToWorld=new T.Matrix4().makeTranslation(offset.x,offset.y,offset.z).premultiply(turn).premultiply(new T.Matrix4().makeScale(fit,fit,fit));
 const transform=new T.Matrix4(),center=new T.Vector3();
 return shapes.map(shape=>{
  transform.multiplyMatrices(localToWorld,matrices.get(shape.joint));
  center.fromArray(shape.center).applyMatrix4(transform);
  const m=transform.elements,hx=shape.size[0]/2,hy=shape.size[1]/2,hz=shape.size[2]/2;
  const ex=Math.abs(m[0])*hx+Math.abs(m[4])*hy+Math.abs(m[8])*hz;
  const ey=Math.abs(m[1])*hx+Math.abs(m[5])*hy+Math.abs(m[9])*hz;
  return {component:shape.component,joint:shape.joint,type:'hurtbox',x:visual.x+visual.w/2+center.x-ex,y:visual.y+visual.h/2-center.y-ey,w:Math.max(.1,2*ex),h:Math.max(.1,2*ey)};
 });
}
// Slab intersection of a swept flame segment and an expanded component box.
// Avoid the old whole-enemy radius, which let ankle flames damage ceiling optics.
export function streamTouchesRect(points,radius,rect){
 const min=[rect.x-radius,rect.y-radius],max=[rect.x+rect.w+radius,rect.y+rect.h+radius];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];let lo=0,hi=1;
  for(const [axis,key]of ['x','y'].entries()){
   const delta=b[key]-a[key];
   if(Math.abs(delta)<1e-9){if(a[key]<min[axis]||a[key]>max[axis]){hi=-1;break;}continue;}
   const t0=(min[axis]-a[key])/delta,t1=(max[axis]-a[key])/delta;lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
  }
  if(lo<=hi)return true;
 }
 return false;
}

// Rob's platform collision box is deliberately smaller than his drawn body.
// Creature attacks use a narrow body column at the rendered height, excluding
// the chainsaw/extended hands. Traversal and legacy combat collision stay intact.
export function creaturePlayerHurtbox(player,visual=null){
 if(!visual||![visual.y,visual.h].every(Number.isFinite))return player.rect||{x:player.x-11,y:player.y-17,w:22,h:34};
 const width=Math.max(12,(Number(player.width)||22)*1.25);
 return {x:player.x-width/2,y:visual.y+visual.h*.1,w:width,h:visual.h*.9};
}

export function creatureSocketPoint(model,visual,socket){
 if(!model||!visual||!socket)return null;
 const point=creatureComponentRects(model,visual,[{joint:socket.joint,component:socket.component,center:socket.position,size:[0,0,0]}])[0];
 return point?{x:point.x,y:point.y}:null;
}
