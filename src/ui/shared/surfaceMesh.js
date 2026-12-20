import * as T from '../../vendorBridge/three.js';
import {triangulateFace} from '../../model3d/ModelRender.js';
import {barycentric,interpolate,triangleMetrics,meanCurvature} from './surfaceGeometry.js';
export function meshTriangles(meshes,annotations={},requireUV=true){
 const result=[];for(const [meshIndex,mesh] of meshes.entries()){if(!mesh.isMesh||!mesh.geometry?.attributes.position)continue;mesh.updateWorldMatrix(true,false);const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,ix=g.index;if(!uv&&requireUV)continue;
  const normalMatrix=new T.Matrix3().getNormalMatrix(mesh.matrixWorld),count=ix?.count||p.count;
  for(let i=0;i<count;i+=3){const group=g.groups.find(s=>i>=s.start&&i<s.start+s.count),mi=group?.materialIndex||0,m=Array.isArray(mesh.material)?mesh.material[mi]:mesh.material,indices=[0,1,2].map(k=>ix?ix.getX(i+k):i+k),id=(mesh.name||'part')+'@'+meshIndex+':'+i/3;
   result.push({id,part:mesh.name||'part-'+meshIndex,material:m?.name||'Material '+mi,mesh,faceIndex:i/3,indices,positions:indices.map(j=>new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld).toArray()),normals:n?indices.map(j=>new T.Vector3().fromBufferAttribute(n,j).applyMatrix3(normalMatrix).normalize().toArray()):null,uv:uv?indices.map(j=>[uv.getX(j),uv.getY(j)]):[[0,0],[1,0],[0,1]],...annotations[id]});
  }
 }return result;
}
export function documentTriangles(model){const vertices=new Map(model.vertices.map(v=>[v.id,v]));return model.faces.flatMap(f=>triangulateFace(model,f,id=>vertices.get(id),true).map((indices,i)=>({id:f.id+':'+i,faceId:f.id,vertexIds:indices.map(j=>f.vertices[j]),part:'model',material:f.material,positions:indices.map(j=>vertices.get(f.vertices[j]).position),uv:indices.map(j=>f.uv[j]),tag:f.surfaceTag||'',overlapGroup:f.overlapGroup||''})));}
export function serializableReport(report){return {...report,faces:report.faces.map(({mesh,...t})=>t)};}
export {validateSurfaceAuthoring} from './surfaceAuthoringState.js';
// A static triangle BVH bounds mesh-map work; it never changes the source mesh.
export function surfaceBVH(triangles){
 const items=triangles.map(t=>({t,a:new T.Vector3(...t.positions[0]),b:new T.Vector3(...t.positions[1]),c:new T.Vector3(...t.positions[2])}));
 const build=list=>{const box=new T.Box3();for(const i of list)box.expandByPoint(i.a).expandByPoint(i.b).expandByPoint(i.c);if(list.length<=12)return {box,list};const s=box.getSize(new T.Vector3()),axis=s.x>=s.y&&s.x>=s.z?'x':s.y>=s.z?'y':'z';list.sort((a,b)=>(a.a[axis]+a.b[axis]+a.c[axis])-(b.a[axis]+b.b[axis]+b.c[axis]));const mid=list.length>>1;return {box,left:build(list.slice(0,mid)),right:build(list.slice(mid))};};
 const root=build(items),hit=new T.Vector3(),boxHit=new T.Vector3();
 return (origin,direction,maxDistance=Infinity)=>{let best=null,dist=maxDistance;const ray=new T.Ray(new T.Vector3(...origin),new T.Vector3(...direction).normalize());
  const visit=node=>{if(!ray.intersectBox(node.box,boxHit))return;if(node.list){for(const i of node.list)if(ray.intersectTriangle(i.a,i.b,i.c,false,hit)){const d=hit.distanceTo(ray.origin);if(d>1e-7&&d<dist){dist=d;const w=T.Triangle.getBarycoord(hit,i.a,i.b,i.c,new T.Vector3()).toArray();best={distance:d,triangle:i.t,weights:w,point:hit.toArray()};}}}else{visit(node.left);visit(node.right);}};visit(root);return best;
 };
}
const normalized=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
export async function bakeMeshMaps(triangles,{size=128,occluders=triangles,highSource=null,distance=.1,onProgress=()=>{},signal}={}){
 const cast=surfaceBVH(occluders),high=highSource?surfaceBVH(highSource):null,ao=new Uint8ClampedArray(size*size*4),curvature=new Uint8ClampedArray(size*size*4),normal=new Uint8ClampedArray(size*size*4),coverage=new Uint8Array(size*size);
 const curvatures=meanCurvature(occluders),curvatureById=new Map(occluders.map((t,i)=>[t.id,curvatures[i]]));
 let misses=0,total=0;const directions=Array.from({length:12},(_,i)=>{const z=(i+.5)/12,r=Math.sqrt(1-z*z),a=i*2.399963;return [r*Math.cos(a),r*Math.sin(a),z];});
 for(let ti=0;ti<triangles.length;ti++){
  if(signal?.aborted)throw Error('Bake cancelled');const t=triangles[ti],metrics=triangleMetrics(t),faceNormal=metrics.normal,lo=[0,1].map(k=>Math.max(0,Math.floor(Math.min(...t.uv.map(p=>p[k]))*size))),hi=[0,1].map(k=>Math.min(size-1,Math.ceil(Math.max(...t.uv.map(p=>p[k]))*size)));
  for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){const w=barycentric([(x+.5)/size,(y+.5)/size],t.uv);if(!w)continue;const at=(size-1-y)*size+x;if(coverage[at])continue;coverage[at]=1;total++;
   const p=interpolate(t.positions,w),n=new T.Vector3(...normalized(t.normals?interpolate(t.normals,w):faceNormal)),u=new T.Vector3().crossVectors(Math.abs(n.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0),n).normalize(),v=new T.Vector3().crossVectors(n,u),eps=Math.max(1e-6,distance*1e-4),origin=p.map((a,k)=>a+n.getComponent(k)*eps);let blocked=0;
   for(const d of directions){const dir=u.clone().multiplyScalar(d[0]).addScaledVector(v,d[1]).addScaledVector(n,d[2]);if(cast(origin,dir.toArray(),distance))blocked++;}const a=Math.round(255*(1-blocked/directions.length));ao.set([a,a,a,255],at*4);
   const values=curvatureById.get(t.id)||[0,0,0],mean=values.reduce((sum,value,i)=>sum+value*w[i],0),c=Math.round((.5+Math.atan(mean*distance)/Math.PI)*255);curvature.set([c,c,c,255],at*4);
   let target=n.clone();if(high){const start=p.map((a,k)=>a+n.getComponent(k)*distance),h=high(start,n.clone().negate().toArray(),distance*2);if(h)target=new T.Vector3(...normalized(h.triangle.normals?interpolate(h.triangle.normals,h.weights):triangleMetrics(h.triangle).normal));else misses++;}
   const e1=new T.Vector3(...t.positions[1]).sub(new T.Vector3(...t.positions[0])),e2=new T.Vector3(...t.positions[2]).sub(new T.Vector3(...t.positions[0])),du=t.uv[1].map((a,k)=>a-t.uv[0][k]),dv=t.uv[2].map((a,k)=>a-t.uv[0][k]),det=du[0]*dv[1]-du[1]*dv[0];
   const tangent=e1.clone().multiplyScalar(dv[1]).addScaledVector(e2,-du[1]).multiplyScalar(1/(det||1));tangent.addScaledVector(n,-tangent.dot(n)).normalize();const bitangent=new T.Vector3().crossVectors(n,tangent).multiplyScalar(det<0?-1:1);normal.set([target.dot(tangent)*127.5+127.5,target.dot(bitangent)*127.5+127.5,target.dot(n)*127.5+127.5,255],at*4);
  }
  if(ti%32===0){onProgress(ti/triangles.length);await new Promise(resolve=>setTimeout(resolve,0));}
 }
 onProgress(1);return {ao,curvature,normal,coverage,misses,total,size,normalConvention:'OpenGL +Y; derivative tangent basis; verify target renderer tangents',curvatureMethod:'signed cotangent mean curvature; 0.5 flat, bright convex, dark concave; atan scaled by ray distance'};
}
