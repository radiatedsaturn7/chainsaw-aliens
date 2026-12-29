import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {load} from '../wardrobe-creases-v2/glb.mjs';
import {nearestSurfaceBVH} from '../../../src/ui/characterStudio/wardrobe-fit-repair.js';

const root='artifacts/emerald-nevan-complexion',file=root+'/emerald.glb',backup=root+'/nape-before.glb';
if(!fs.existsSync(backup))fs.copyFileSync(file,backup);
const d=load(backup),before=structuredClone(d.g),mesh=name=>d.meshes.find(m=>m.name===name),cap=mesh('Emerald_hair_cap'),head=mesh('Classic_body_face');
assert(cap&&head,'Emerald hair cap and Cait head must exist');
const headSurface=nearestSurfaceBVH(head),smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const moved={};
function sideBackWeight(p){const angle=Math.atan2(p[0]/.088,(p[2]-.025)/.109),rear=Math.max(0,-Math.cos(angle));return smooth(.04,.26,rear)*(1-smooth(.58,.86,rear));}
function earSideWeight(p){const lateral=smooth(.045,.075,Math.abs(p[0])),aroundEar=1-smooth(.055,.085,Math.abs(p[2]-.025));return lateral*aroundEar;}
function sideLowerWeight(p){return smooth(1.47,1.535,p[1])*(1-smooth(1.615,1.68,p[1]));}
function napeWeight(p){const angle=Math.atan2(p[0]/.088,(p[2]-.025)/.109),rear=Math.max(0,-Math.cos(angle)),back=smooth(0,.68,rear),lower=smooth(1.44,1.495,p[1])*(1-smooth(1.625,1.69,p[1])),sideFitHeight=smooth(1.42,1.49,p[1])*(1-smooth(1.66,1.72,p[1])),sides=Math.max(sideBackWeight(p),earSideWeight(p))*sideFitHeight;return Math.max(back*lower,sides);}
function extendRearCap(){let maxDrop=0;for(let i=0;i<cap.position.length;i+=3){const p=cap.position.slice(i,i+3),row=Math.floor(i/3/65),v=row/24,angle=Math.atan2(p[0]/.088,(p[2]-.025)/.109),rear=smooth(.15,.9,Math.max(0,-Math.cos(angle))),extension=.41*rear*smooth(.68,.96,v),phi=Math.acos(Math.max(-1,Math.min(1,(p[1]-1.588)/.110)))+extension;if(extension>0){cap.position[i]=Math.sin(angle)*.088*Math.sin(phi);cap.position[i+1]=1.588+.110*Math.cos(phi);cap.position[i+2]=.025+.109*Math.cos(angle)*Math.sin(phi);maxDrop=Math.max(maxDrop,p[1]-cap.position[i+1]);}}return maxDrop;}
function fitMesh(m,pad){let changed=0,max=0;for(let i=0;i<m.position.length;i+=3){const p=m.position.slice(i,i+3),weight=napeWeight(p);if(weight<.015)continue;const hit=headSurface(p,.12);if(!hit)continue;const signed=p.reduce((sum,v,k)=>sum+(v-hit.point[k])*hit.normal[k],0),move=(pad-signed)*weight;if(Math.abs(move)<1e-6)continue;for(let k=0;k<3;k++)m.position[i+k]+=hit.normal[k]*move;changed++;max=Math.max(max,Math.abs(move));}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(m.position,3));geom.setIndex(m.index);geom.computeVertexNormals();m.normal=Array.from(geom.attributes.normal.array);geom.dispose();d.update(m);return{vertices:changed,maxMove:max};}
const drop=extendRearCap();moved.Emerald_hair_cap={loweredAtNape:drop,fit:fitMesh(cap,.004)};
for(const name of ['Emerald_hair_locks','Emerald_hair_highlights']){const m=mesh(name);if(m)moved[name]=fitMesh(m,.010);}
function lowerSideHair(m){let vertices=0,maxDrop=0;for(let i=0;i<m.position.length;i+=3){const p=m.position.slice(i,i+3),weight=Math.max(sideBackWeight(p),earSideWeight(p))*sideLowerWeight(p);if(weight<.015)continue;const amount=.01905*weight;m.position[i+1]-=amount;vertices++;maxDrop=Math.max(maxDrop,amount);}return{vertices,maxDrop,fit:fitMesh(m,.004)};}
for(const name of ['Emerald_hair_cap','Emerald_hair_locks','Emerald_hair_highlights']){const m=mesh(name);if(m)moved[name].sideAdjustment=lowerSideHair(m);}
const check=structuredClone(d.g);check.accessors=before.accessors;check.bufferViews=before.bufferViews;
for(let i=0;i<check.meshes.length;i++)for(let j=0;j<check.meshes[i].primitives.length;j++){const p=check.meshes[i].primitives[j],q=before.meshes[i].primitives[j],n=check.materials[p.material]?.name;if(['Emerald_hair_cap','Emerald_hair_locks','Emerald_hair_highlights'].includes(n)){p.attributes=q.attributes;p.indices=q.indices;}}
assert.deepEqual(check,before,'The nape fit may change only Emerald scalp and strand meshes');
d.save(file);const hash=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const validation=JSON.parse(fs.readFileSync(root+'/validation.json'));Object.assign(validation,{sha256:hash,napeFit:moved,otherGeometryUnchanged:true});fs.writeFileSync(root+'/validation.json',JSON.stringify(validation,null,2));
const manifest=JSON.parse(fs.readFileSync(root+'/cait-current.json'));manifest.output_sha256=hash;manifest.validation=validation;manifest.emeraldHairNapeFit=moved;fs.writeFileSync(root+'/cait-current.json',JSON.stringify(manifest,null,2));
console.log(JSON.stringify({hash,moved,otherGeometryUnchanged:true},null,2));
