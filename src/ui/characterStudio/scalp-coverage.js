import {subdivideGarment} from './garment-subdivision.js';
import * as T from './vendor/three.module.js';
// A reusable coverage surface derived from the anatomical topology. The hairline is an asset curve.
export function buildScalp(data,cfg){
 if(!cfg)return;const source=structuredClone(data.anatomy);if(cfg.subdivision){const low=Math.min(...cfg.boundary.map(p=>p[1]))-.02;source.index=source.index.filter((_,i)=>source.index.slice(i-i%3,i-i%3+3).some(j=>source.position[j*3+1]>low));subdivideGarment(source,cfg.subdivision);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(source.position,3));g.setIndex(source.index);g.computeVertexNormals();const n=g.attributes.normal.array,boundary=cfg.boundary;
 if(!Array.isArray(boundary)||boundary.length<3||boundary.some(p=>p.length!==2||p.some(x=>!Number.isFinite(x))))throw Error('Scalp requires angle/height boundary samples');
 const edge=a=>{for(let i=1;i<boundary.length;i++)if(a<=boundary[i][0]){const t=(a-boundary[i-1][0])/(boundary[i][0]-boundary[i-1][0]);return boundary[i-1][1]*(1-t)+boundary[i][1]*t;}return boundary.at(-1)[1];};
 const m={name:cfg.mesh||'Hair_scalp',material:'hairbase',position:[],uv:[],index:[],skinIndex:[],skinWeight:[],color:[]},ids=new Map(),alpha=[];
 for(let i=0;i<source.position.length/3;i++){const [x,y,z]=source.position.slice(i*3,i*3+3),angle=Math.atan2(x-cfg.center[0],z-cfg.center[2]);alpha[i]=Math.max(0,Math.min(1,(y-edge(angle))/(cfg.feather||.006)));}
 for(let i=0;i<source.index.length;i+=3){const tri=source.index.slice(i,i+3);if(!tri.some(j=>alpha[j]>0))continue;for(const j of tri){if(!ids.has(j)){ids.set(j,m.position.length/3);for(let k=0;k<3;k++)m.position.push(source.position[j*3+k]+n[j*3+k]*(cfg.clearance||.001));const [x,y,z]=source.position.slice(j*3,j*3+3);m.uv.push(Math.atan2(x-cfg.center[0],z-cfg.center[2])/(2*Math.PI)+.5,y*8);m.skinIndex.push(...source.skinIndex.slice(j*4,j*4+4));m.skinWeight.push(...source.skinWeight.slice(j*4,j*4+4));m.color.push(1,1,1,alpha[j]);}m.index.push(ids.get(j));}}
 g.dispose();const index=data.meshes.findIndex(x=>x.name===m.name);if(index<0)data.meshes.push(m);else data.meshes[index]=m;return m;
}
