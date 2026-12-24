import {resolveFaceAppearance} from './face-appearance.js';
import * as T from './vendor/three.module.js';
import {buildFaceMaps} from './face-material.js';
// Largest connected UV chart above an authored height. Interior mouth/eye islands
// remain on the body material. Selection is topology-based, never vertex IDs.
export function faceChart(mesh,minHeight){
 const parent=Array.from({length:mesh.position.length/3},(_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},triangles=[];
 for(let k=0;k<mesh.index.length;k+=3){const t=mesh.index.slice(k,k+3);if(t.every(i=>mesh.position[i*3+1]>=minHeight)){triangles.push(t);for(const i of t)parent[find(i)]=find(t[0]);}}
 const groups=new Map();for(const t of triangles){const id=find(t[0]);if(!groups.has(id))groups.set(id,[]);groups.get(id).push(...t);}const selected=[...groups.values()].sort((a,b)=>b.length-a.length)[0];if(!selected?.length)throw Error('Face atlas region contains no surface');
 const ids=new Set(selected),bounds=[Infinity,Infinity,-Infinity,-Infinity];for(const i of ids)for(let k=0;k<2;k++){bounds[k]=Math.min(bounds[k],mesh.uv[i*2+k]);bounds[k+2]=Math.max(bounds[k+2],mesh.uv[i*2+k]);}
 // Two percent gutter retains filtering room without changing chart orientation.
 const span=[bounds[2]-bounds[0],bounds[3]-bounds[1]];for(let k=0;k<2;k++){bounds[k]-=span[k]*.02;bounds[k+2]+=span[k]*.02;}
 return {indices:selected,ids,bounds};
}
export function buildDedicatedFace(data,skin,settings,cfg){
 const body=data.meshes.find(m=>m.name==='Classic_body'),chart=faceChart(body,cfg.minHeight),[u0,v0,u1,v1]=chart.bounds,size=cfg.resolution;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;canvas.getContext('2d').drawImage(skin.image,u0*skin.image.width,(1-v1)*skin.image.height,(u1-u0)*skin.image.width,(v1-v0)*skin.image.height,0,0,size,size);
 const uv=body.uv.map((v,i)=>i%2?(v-v0)/(v1-v0):(v-u0)/(u1-u0)),mesh={...body,index:chart.indices,uv};
 const maps=buildFaceMaps({...data,meshes:[mesh]}, {image:canvas},resolveFaceAppearance({appearance:settings,faceAtlas:cfg}),{size,dedicated:true,regions:cfg.regions||[],lipRegion:cfg.lipRegion});return {...maps,bounds:chart.bounds};
}
export function splitFaceGeometry(geometry,cfg){
 const mesh={position:Array.from(geometry.attributes.position.array),uv:Array.from(geometry.attributes.uv.array),index:Array.from(geometry.index.array)},chart=faceChart(mesh,cfg.minHeight),head=new Set(chart.indices),rest=[];
 for(let k=0;k<mesh.index.length;k+=3){const t=mesh.index.slice(k,k+3);if(!t.every(i=>head.has(i)))rest.push(...t);}
 const subset=(index,isFace)=>{const remap=new Map(),ids=[];for(const i of index)if(!remap.has(i)){remap.set(i,ids.length);ids.push(i);}const g=new T.BufferGeometry();for(const [name,a]of Object.entries(geometry.attributes)){const array=new a.array.constructor(ids.length*a.itemSize);ids.forEach((id,i)=>{for(let k=0;k<a.itemSize;k++)array[i*a.itemSize+k]=a.getComponent(id,k);});g.setAttribute(name,new T.BufferAttribute(array,a.itemSize,a.normalized));}g.setIndex(index.map(i=>remap.get(i)));if(isFace){const uv=g.attributes.uv,[u0,v0,u1,v1]=cfg.bounds;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-u0)/(u1-u0),(uv.getY(i)-v0)/(v1-v0));}return g;};
 const body=subset(rest,false),face=subset(chart.indices,true);
 if(cfg.uvRegistration){
  const {source,coordinates}=cfg.uvRegistration,uv=face.attributes.uv;
  if(source.length!==uv.array.length||coordinates.length!==source.length||source.some((v,i)=>Math.abs(v-uv.array[i])>2e-6))throw Error('Face UV registration does not match this mesh; recalibrate before applying');
  uv.array.set(coordinates);uv.needsUpdate=true;
 }
 return {body,face};
}
export function validateFaceAtlas(cfg){if(!cfg)return;if(cfg.uvRegistration){const {source,coordinates}=cfg.uvRegistration;if(!Array.isArray(source)||!Array.isArray(coordinates)||source.length!==coordinates.length||source.length%2||!source.length||[...source,...coordinates].some(v=>!Number.isFinite(v)))throw Error('Invalid face UV registration');}if(![512,1024,2048].includes(cfg.resolution)||!Number.isFinite(cfg.minHeight)||cfg.minHeight<0||cfg.minHeight>3)throw Error('Face atlas requires a 512/1024/2048 resolution and a valid lower boundary');if(cfg.lipRegion)for(const [key,lo,hi]of [['centerY',0,3],['upperHeight',.001,.03],['lowerHeight',.001,.03],['width',.005,.1],['bowDepth',0,.01],['coverage',0,1]])if(cfg.lipRegion[key]!==undefined&&(!Number.isFinite(cfg.lipRegion[key])||cfg.lipRegion[key]<lo||cfg.lipRegion[key]>hi))throw Error('Invalid facial lip region');for(const [key,value]of Object.entries(cfg.appearance||{})){if(['upperLipColor','lowerLipColor','lipRecessColor'].includes(key)){if(!/^#[a-f0-9]{6}$/i.test(value))throw Error('Invalid face atlas pigment');}else if(!Number.isFinite(value)||value<0||value>1)throw Error('Face atlas appearance must be within 0–1');}for(const r of cfg.regions||[]){if(!Array.isArray(r.center)||r.center.length!==3||r.center.some(x=>!Number.isFinite(x))||!Array.isArray(r.radius)||r.radius.length!==3||r.radius.some(x=>!Number.isFinite(x)||x<=0)||!/^#[a-f0-9]{6}$/i.test(r.color)||!Number.isFinite(r.opacity)||r.opacity<0||r.opacity>1||r.roughness!==undefined&&(!Number.isFinite(r.roughness)||r.roughness<0||r.roughness>1))throw Error('Invalid authored facial region');}}
