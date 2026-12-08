import * as T from './vendor/three.module.js';
// Horizontal rays intersect the garment itself, retaining barycentric skinning.
// This is an attachment query, not a body-copying garment generator.
export function radialSurface(mesh,centerZ=0,{outermost=true}={}){
 const triangles=[],heightBins=new Map(),cell=.01;
 for(let i=0;i<mesh.index.length;i+=3){const ids=mesh.index.slice(i,i+3),v=ids.map(j=>new T.Vector3(...mesh.position.slice(j*3,j*3+3)));triangles.push({ids,v,min:Math.min(...v.map(p=>p.y)),max:Math.max(...v.map(p=>p.y))});}
 for(const triangle of triangles)for(let bin=Math.floor(triangle.min/cell);bin<=Math.floor(triangle.max/cell);bin++){if(!heightBins.has(bin))heightBins.set(bin,[]);heightBins.get(bin).push(triangle);}
 const ray=new T.Ray(),hit=new T.Vector3(),bary=new T.Vector3();
 const query=(angle,height,retry=true)=>{ray.origin.set(0,height,centerZ);ray.direction.set(Math.sin(angle),0,Math.cos(angle));let result=null;
 for(const t of heightBins.get(Math.floor(height/cell))||[]){if(height<t.min||height>t.max)continue;if(!ray.intersectTriangle(...t.v,false,hit))continue;const distance=hit.distanceTo(ray.origin);if(result&&(outermost?distance<=result.distance:distance>=result.distance))continue;const tri=new T.Triangle(...t.v);tri.getBarycoord(hit,bary);const normal=tri.getNormal(new T.Vector3());if(normal.dot(ray.direction)<0)normal.negate();result={point:hit.toArray(),normal:normal.toArray(),distance,ids:t.ids,weights:bary.toArray()};}return result|| (retry?query(angle+1e-9,height,false):null);};return query;
}
export function attachmentCurve(mesh,{height,frontDrop=0,centerZ=0,clearance=.001,samples=64}){
 const query=radialSurface(mesh,centerZ),points=[];
 for(let i=0;i<samples;i++){const angle=i/samples*Math.PI*2,y=height-frontDrop*Math.cos(angle),h=query(angle,y);if(!h)throw Error('Attachment curve misses garment at '+i);points.push(new T.Vector3(...h.point).addScaledVector(new T.Vector3(Math.sin(angle),0,Math.cos(angle)),clearance));}
 return new T.CatmullRomCurve3(points,true,'centripetal');
}
