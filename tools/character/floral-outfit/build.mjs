import {cleanFloral} from './cleanup.mjs';
// Photo-fitted shearling coat and narrow winter boots.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {nearestSurface,frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Floral_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Floral_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){if(!m.normal){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.position,3));g.setIndex(m.index);g.computeVertexNormals();m.normal=Array.from(g.attributes.normal.array);g.dispose();}for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}


add(source('Casual_body'),'body','skin');
const top=add(casualTwoMeshes(data,'casual2').find(m=>m.name==='Casual_tank_top'),'top','floralPrint');
top.uv=[];delete top.color;for(let i=0;i<top.position.length;i+=3)top.uv.push(top.position[i]*1.5+.5,(top.position[i+1]-.9)*1.8);
add(clip(source('Casual_jeans'),p=>p[1]-.24),'jeans','floralDenim');
const coat=add(cut(offset(source('Winter_jacket'),.012),[p=>Math.max(.22-Math.abs(p[0]),-(Math.abs(p[0])-.375)*.5+(p[1]-1.11)*.5-(p[2]-.085)*.6),p=>p[2]<.02?1:Math.abs(p[0])-.065]),'blazer','floralBlack');delete coat.color;
// Keep the open coat construction; reduce the hem to hip length.
for(let i=0;i<coat.position.length;i+=3)if(coat.position[i+1]<1.07)coat.position[i+1]=1.07+(coat.position[i+1]-1.07)*.72;
delete coat.normal;
const front=frontSurface(coat);
for(const side of [-1,1]){
 grid('lapel_'+side,'floralLapel',8,30,(u,v)=>{const y=1.12+v*.32,x=side*(.064+v*.015+u*.043*Math.sin(v*Math.PI));return [x,y,(front([x,y,0])?.point[2]??.12)+.004];});
}
const boots=add(source('Winter_boots'),'boots','floralLeather');delete boots.color;
for(let i=0;i<boots.position.length;i+=3)if(boots.position[i+1]>.14)boots.position[i+1]=.14+(boots.position[i+1]-.14)*.47;
delete boots.normal;
for(const side of [-1,1])for(let row=0;row<7;row++){
 const y=.14+row*.019,points=[];
 for(let k=0;k<=8;k++){const x=side*.174+(k/8-.5)*.036;const h=frontSurface(boots)([x,y,0]);points.push([x,y+(k/8-.5)*.014,(h?.point[2]??.07)+.003]);}
 tube('lace_'+side+'_'+row,'floralLace',points,.0016,[[ids['foot_'+(side>0?'L':'R')],1]]);
}
const bootSurface=nearestSurface(boots);
for(const m of meshes.filter(m=>m.name.startsWith('Floral_lace_')))for(let i=0;i<m.position.length;i+=3){const h=bootSurface(m.position.slice(i,i+3),.05);if(!h)throw Error('Lace misses boot');const sums=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=boots.skinIndex[id*4+k];sums.set(b,(sums.get(b)||0)+boots.skinWeight[id*4+k]*h.weights[j]);}});const w=[...sums].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const total=w.reduce((s,p)=>s+p[1],0);m.skinIndex.splice(i/3*4,4,...w.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...w.map(p=>p[1]/total));}
cleanFloral(meshes,data);
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('floral'))d.wardrobe.push('floral');d.outfitLabels.floral='Floral · black blazer & jeans';for(const [n,c,r]of [['floralPrint','#ffffff',.9],['floralDenim','#96a8ba',.86],['floralBlack','#191a1d',.93],['floralLapel','#212226',.87],['floralLeather','#503225',.78],['floralLace','#a08260',.9]]){d.materialTemplates[n]=n==='floralDenim'?'jeans':'metal';d.materialOverrides[n]={color:c,roughness:r,metalness:0,doubleSided:true,vertexColors:false};}
d.textureOverrides??={};d.textureOverrides.floralPrint='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-wardrobe-dec7/floral-print.png',import.meta.url)).toString('base64');
for(const name of ['nightgownSheer','night3Sheer'])d.materialOverrides[name].opacity=.3;
fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built floral outfit',meshes.length);
