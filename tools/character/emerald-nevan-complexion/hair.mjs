import {nearestSurfaceBVH} from '../../../src/ui/characterStudio/wardrobe-fit-repair.js';
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';import {load} from '../wardrobe-creases-v2/glb.mjs';
const root='artifacts/emerald-nevan-complexion',d=load(root+'/emerald.glb'),before=structuredClone(d.g),changes=[];
const headSurface=nearestSurfaceBVH(d.meshes.find(m=>m.name==='Classic_body_face'));
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
for(const m of d.meshes.filter(m=>m.name.startsWith('Emerald_hair_'))){
 let max=0;
 for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3);let dy=0,dz=0;
 if(m.name==='Emerald_hair_cap'){
 const a=Math.atan2(x/.088,(z-.025)/.107),p=Math.acos(Math.max(-1,Math.min(1,(y-1.588)/.110))),limit=1.6-.5*Math.cos(a),front=Math.max(0,Math.cos(a)),q=p+.19*front*(p/limit)**2;
 m.position[i]=Math.sin(a)*.088*Math.sin(q);m.position[i+1]=1.588+.110*Math.cos(q);m.position[i+2]=.025+.109*Math.cos(a)*Math.sin(q);
 }else{
 const influence=smooth(.03,.105,z)*smooth(1.585,1.625,y)*(1-smooth(1.67,1.71,y));dy=-.020*influence;dz=.014*influence;m.position[i+1]+=dy;m.position[i+2]+=dz;
 }
 const pos=m.position.slice(i,i+3),hit=headSurface(pos,.06);if(hit&&m.name==='Emerald_hair_cap'){const signed=pos.reduce((s,v,k)=>s+(v-hit.point[k])*hit.normal[k],0),pad=m.name==='Emerald_hair_cap'?.004:.006;if(signed<pad)for(let k=0;k<3;k++)m.position[i+k]+=(pad-signed)*hit.normal[k];}
 max=Math.max(max,Math.hypot(m.position[i]-x,m.position[i+1]-y,m.position[i+2]-z));
 }
 if(max<1e-7)continue;
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(m.position,3));geom.setIndex(m.index);geom.computeVertexNormals();d.setAttribute(m,'POSITION',m.position,3);d.setAttribute(m,'NORMAL',Array.from(geom.attributes.normal.array),3);geom.dispose();changes.push({name:m.name,maxDisplacement:max,triangles:m.index.length/3});
}
const check=structuredClone(d.g);check.accessors=before.accessors;check.bufferViews=before.bufferViews;
for(let i=0;i<check.meshes.length;i++)for(let j=0;j<check.meshes[i].primitives.length;j++){const p=check.meshes[i].primitives[j],q=before.meshes[i].primitives[j];if(changes.some(c=>c.name===check.materials[p.material].name)){p.attributes.POSITION=q.attributes.POSITION;p.attributes.NORMAL=q.attributes.NORMAL;}}
assert.deepEqual(check,before);d.save(root+'/emerald.glb');const hash=crypto.createHash('sha256').update(fs.readFileSync(root+'/emerald.glb')).digest('hex'),v=JSON.parse(fs.readFileSync(root+'/validation.json'));v.sha256=hash;v.binary_unchanged=false;v.original_binary_preserved=true;v.hairChanges=changes;v.other_geometry_unchanged=true;fs.writeFileSync(root+'/validation.json',JSON.stringify(v,null,2));const manifest=JSON.parse(fs.readFileSync(root+'/cait-current.json'));manifest.output_sha256=hash;manifest.validation=v;fs.writeFileSync(root+'/cait-current.json',JSON.stringify(manifest,null,2));console.log(changes);
