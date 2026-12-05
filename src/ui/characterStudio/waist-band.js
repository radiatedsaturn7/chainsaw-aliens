import * as T from './vendor/three.module.js';
import {nearestSurface} from './surface-fitting.js';
import {attachmentCurve,radialSurface} from './garment-attachment.js';
export function validateWaistBand(c){
 if(typeof c.mesh!=='string'||typeof c.target!=='string')throw Error('Waist band needs mesh and support names');
 if(c.loopExtension!==undefined&&(!Number.isFinite(c.loopExtension)||c.loopExtension<0||c.loopExtension>.02))throw Error('Invalid belt loop extension');if(c.loops&&(!Array.isArray(c.loops)||c.loops.length>16||c.loops.some(v=>!Number.isFinite(v)||v<0||v>=1)))throw Error('Invalid belt loop positions');
 for(const [key,min,max] of [['height',.5,1.5],['width',.01,.1],['thickness',.0005,.015],['radiusX',.08,.35],['radiusZ',.05,.3],['centerZ',-.1,.15],['frontDrop',-.05,.05],['buckleWidth',.02,.1],['buckleHeight',.02,.1],['buckleThickness',.001,.02]])if(!Number.isFinite(c[key])||c[key]<min||c[key]>max)throw Error('Invalid waist band '+key);
 if(c.edgeRadius!==undefined&&(!Number.isFinite(c.edgeRadius)||c.edgeRadius<0||c.edgeRadius>.003))throw Error('Invalid belt edge radius');
 if(c.clearance!==undefined&&(!Number.isFinite(c.clearance)||c.clearance<0||c.clearance>.02))throw Error('Invalid belt contact clearance');
 if(c.fitToTarget!==undefined&&typeof c.fitToTarget!=='boolean')throw Error('Invalid belt attachment mode');
 return c;
}
export function buildWaistBand(data,c){
 validateWaistBand(c);
 const target=data.meshes.find(m=>m.name===c.target);if(!target)throw Error('Missing waist band support');
 const query=nearestSurface(target),points=[];
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;points.push(new T.Vector3(Math.sin(a)*c.radiusX,c.height-c.frontDrop*Math.cos(a),c.centerZ+Math.cos(a)*c.radiusZ));}
 const curve=c.fitToTarget?attachmentCurve(target,c):new T.CatmullRomCurve3(points,true,'centripetal'),radial=radialSurface(target,c.centerZ);
 let beltQuery=null;
 const frame=t=>{t=t%1;const p=curve.getPoint(t),tangent=curve.getTangent(t).normalize(),up=new T.Vector3(0,1,0);up.addScaledVector(tangent,-up.dot(tangent)).normalize();const normal=new T.Vector3().crossVectors(tangent,up).normalize();return {p,up,normal};};
 function band(name,steps,width,thickness,sample){
  const r=Math.min(c.edgeRadius||0,width/4,thickness/3),rx=r/width,ry=r/thickness,section=r?[[ -.5+rx,0],[.5-rx,0],[.5,ry],[.5,1-ry],[.5-rx,1],[-.5+rx,1],[-.5,1-ry],[-.5,ry],[-.5+rx,0]]:[[-.5,0],[.5,0],[.5,1],[-.5,1],[-.5,0]],stridePlaceholder=section.length;
  // Sample across the band's width as well as around its circumference. A single
  // quad bridges convex waist taper and penetrates the supporting waistband.
  const fittedSection=[];for(let k=1;k<section.length;k++){const a=section[k-1],b=section[k],count=c.fitToTarget?Math.max(1,Math.ceil(Math.abs(b[0]-a[0])*width/.003)):1;for(let j=0;j<count;j++)fittedSection.push(a.map((v,n)=>v+(b[n]-v)*j/count));}fittedSection.push(section.at(-1));const stride=fittedSection.length;
  const m={sectionVertices:stride,name,material:'darkleather',position:[],uv:[],index:[],skinIndex:[],skinWeight:[]};
  for(let i=0;i<=steps;i++){
   const t=i/steps,{p,up,normal}=sample(t),hit=query(p.toArray(),.09),weights=new Map();
   if(!hit)throw Error('Waist band lies outside support surface');
   hit.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=target.skinIndex[id*4+k];weights.set(b,(weights.get(b)||0)+target.skinWeight[id*4+k]*hit.weights[j]);}});
   const skin=[...weights].filter(([,w])=>w>0).sort((a,b)=>b[1]-a[1]).slice(0,4);while(skin.length<4)skin.push([0,0]);const total=skin.reduce((s,[,w])=>s+w,0);
   for(const [u,v] of fittedSection){const q=p.clone().addScaledVector(up,width*u).addScaledVector(normal,thickness*v);let fittedHit=null;if(c.fitToTarget){const angle=Math.atan2(q.x,q.z-c.centerZ),h=radial(angle,q.y);if(!h)throw Error(name+' boundary at '+q.y.toFixed(4)+' m leaves '+c.target+': reduce height or width');fittedHit=h;if(h){const beltHit=name!==c.mesh&&beltQuery?.(angle,q.y),support=beltHit||h,offset=beltHit ? .0006+thickness*v : (c.clearance??.001)+thickness*v+(name===c.mesh?0:c.thickness*Math.sin(t*Math.PI)**.35+.0005);q.x=support.point[0]+Math.sin(angle)*offset;q.z=support.point[2]+Math.cos(angle)*offset;}}m.position.push(...q.toArray());m.uv.push(t*4,u+.5);m.skinIndex.push(...skin.map(([b])=>b));m.skinWeight.push(...skin.map(([,w])=>w/total));if(fittedHit){const w=new Map();fittedHit.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=target.skinIndex[id*4+k];w.set(b,(w.get(b)||0)+target.skinWeight[id*4+k]*fittedHit.weights[j]);}});const top=[...w].filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,4);while(top.length<4)top.push([0,0]);const sum=top.reduce((s,[,v])=>s+v,0)||1;m.skinIndex.splice(-4,4,...top.map(([b])=>b));m.skinWeight.splice(-4,4,...top.map(([,v])=>v/sum));}}
   if(i)for(let j=0;j<stride-1;j++){const a=(i-1)*stride+j,b=a+stride;m.index.push(a,b,b+1,a,b+1,a+1);}
  }
  return m;
 }
 const main=band(c.mesh,128,c.width,c.thickness,frame),loops=[];
 // Vertex-only fitting can still let a triangle's interior cut across a convex fold.
 // Relax only offending face neighborhoods, then use the actual band for loop contact.
 if(c.fitToTarget){const aliases=new Map();for(let i=0;i<main.position.length;i+=3){const key=main.position.slice(i,i+3).map(v=>Math.round(v*1e7)).join(',');if(!aliases.has(key))aliases.set(key,[]);aliases.get(key).push(i/3);}for(let pass=0;pass<8;pass++){const moves=new Float64Array(main.position.length/3);let worst=0;for(let i=0;i<main.index.length;i+=3){const ids=main.index.slice(i,i+3),p=[0,1,2].map(k=>ids.reduce((sum,id)=>sum+main.position[id*3+k],0)/3),angle=Math.atan2(p[0],p[2]-c.centerZ),h=radial(angle,p[1]);if(!h)continue;const deficit=h.distance+.0003-Math.hypot(p[0],p[2]-c.centerZ);if(deficit>0){worst=Math.max(worst,deficit);for(const id of ids)moves[id]=Math.max(moves[id],Math.min(.0015,deficit*1.15));}}if(worst<.00003)break;for(const ids of aliases.values()){const move=Math.max(...ids.map(i=>moves[i]));for(const i of ids){const x=main.position[i*3],z=main.position[i*3+2]-c.centerZ,r=Math.hypot(x,z);main.position[i*3]+=x/r*move;main.position[i*3+2]+=z/r*move;}}}beltQuery=radialSurface(main,c.centerZ);}

 for(const [i,t] of (c.loops||[.13,.36,.64,.87]).entries()){
  const f=frame(t),side=new T.Vector3().crossVectors(f.up,f.normal).normalize();
  loops.push(band(c.mesh+'_loop_'+i,16,.008,.0015,s=>({p:f.p.clone().addScaledVector(f.up,(s-.5)*(c.width+(c.loopExtension??.012))).addScaledVector(f.normal,c.thickness+.001+Math.sin(s*Math.PI)*.0015),up:side,normal:f.normal})));
 }
 data.meshes=data.meshes.filter(m=>m.name!==c.mesh&&!m.name.startsWith(c.mesh+'_loop_'));data.meshes.push(main,...loops);
 main.attachmentCurve=Array.from({length:65},(_,i)=>curve.getPoint(i/64).toArray());return {vertices:main.position.length/3,closed:true,attachment:main.attachmentCurve};
}
