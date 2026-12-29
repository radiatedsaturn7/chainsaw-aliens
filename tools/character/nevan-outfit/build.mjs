import {cleanNeckline} from './neckline.mjs';
import {cleanShoulders} from './shoulders.mjs';
import {garmentInterior} from '../../../src/ui/characterStudio/garment-interior.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../../src/ui/characterStudio/skirt-surface.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface,topSurface,nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Nevan_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Nevan_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));if(near.length<4)for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}



const body=add(source('Casual_body'),'body','skin');
body.index=body.index.filter((_,i,a)=>!a.slice(i-i%3,i-i%3+3).every(v=>body.position[v*3+1]<.94));
// Reuse Reporter 2's authored torso without changing its shape or skinning.
const bodice=add(source('Reporter2_dress'),'bodice','nevanSkinTone');
cleanShoulders(bodice,data.anatomy);
cleanNeckline(bodice,data.anatomy);
const upper=radialSurface(bodice);
const skirt=grid('skirt','nevanVelvet',112,64,(u,v)=>{
 const vSplit=Math.max(0,(v-.36)/.64),gap=.38*vSplit,a=gap+u*(Math.PI*2-2*gap),hem=.075+.10*Math.pow(.5+.5*Math.cos(a*8),2),y=.938*(1-v)+hem*v;
 const sampleY=Math.max(.60,y),pts=[];for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3);if(Math.abs(p[0])<.25&&Math.abs(p[1]-sampleY)<.025)pts.push(p);}
 const rx=Math.max(.14,...pts.map(p=>Math.abs(p[0])))+.022,lo=Math.min(...pts.map(p=>p[2])),hi=Math.max(...pts.map(p=>p[2])),cz=(lo+hi)/2,rz=(hi-lo)/2+.025;
 const flare=Math.max(0,(.65-y)/.60)*.12,fold=.009*Math.sin(a*20)*v;
 const rounded=q=>Math.sign(q)*Math.pow(Math.abs(q),.72);
 const p=[rounded(Math.sin(a))*(rx+flare+fold),y,cz+rounded(Math.cos(a))*(rz+flare+fold)];
 const h=upper(a,.938);if(h){const f=Math.max(0,1-v/.14);p[0]=p[0]*(1-f)+(h.point[0]+Math.sin(a)*.003)*f;p[2]=p[2]*(1-f)+(h.point[2]+Math.cos(a)*.003)*f;}
 return p;
});
smoothSkirtRows(skirt,112,64,{closed:false});
for(let i=0;i<skirt.position.length;i+=3){const [x,y]=skirt.position.slice(i,i+3);if(y>.65)continue;const side=x>=0?'L':'R',t=Math.max(0,Math.min(1,(.93-y)/.34)),k=i/3*4;skirt.skinIndex.splice(k,4,ids['pelvis_'+side],ids['upperleg01_'+side],ids['lowerleg02_'+side],0);const knee=Math.max(0,Math.min(1,(.5-y)/.2));skirt.skinWeight.splice(k,4,1-t,t*(1-knee),t*knee,0);}
smoothSkirtWeights(skirt,112,64,{closed:false,passes:24});
// Close the front seam above the deliberate split, including its skin weights.
for(let row=0;row<=23;row++){
 const a=row*113,b=a+112;
 for(let k=0;k<3;k++){const mean=(skirt.position[a*3+k]+skirt.position[b*3+k])/2;skirt.position[a*3+k]=skirt.position[b*3+k]=mean;}
 for(let k=0;k<4;k++){skirt.skinIndex[b*4+k]=skirt.skinIndex[a*4+k];skirt.skinWeight[b*4+k]=skirt.skinWeight[a*4+k];}
}

// Keep the skirt's top row attached to the exact Reporter 2 waist skinning.
for(let c=0;c<=112;c++){const a=c/112*Math.PI*2,h=upper(a,.938);if(!h)continue;const k=c*3;skirt.position.splice(k,3,h.point[0]+Math.sin(a)*.003,.938,h.point[2]+Math.cos(a)*.003);const map=new Map();h.ids.forEach((id,j)=>{for(let n=0;n<4;n++){const b=bodice.skinIndex[id*4+n];map.set(b,(map.get(b)||0)+bodice.skinWeight[id*4+n]*h.weights[j]);}});const w=[...map].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const total=w.reduce((s,p)=>s+p[1],0);skirt.skinIndex.splice(c*4,4,...w.map(p=>p[0]));skirt.skinWeight.splice(c*4,4,...w.map(p=>p[1]/total));}
add(source('Reporter_pumps'),'shoes','nevanBlack');
add(cut(data.anatomy,[p=>.94-p[1],p=>p[1]-.075,p=>.27-Math.abs(p[0])]),'legs','skin');
for(const side of [-1,1])add(offset(cut(data.anatomy,[p=>p[0]*side-(.39+.025*Math.sin(p[2]*25)),p=>.67-Math.abs(p[0])]),.005),'sleeve_'+side,'nevanBlack');
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));d.outfitLabels.nevan='Nevan · Black bat-wing gown';
for(const [name,color,roughness]of [['nevanSkinTone','#bf947e',.72],['nevanVelvet','#180e20',.72],['nevanBlack','#100b16',.72]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}
fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Nevan with Reporter 2 torso:',meshes.length,'meshes');
