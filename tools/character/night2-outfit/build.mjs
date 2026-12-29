import {garmentInterior} from '../../../src/ui/characterStudio/garment-interior.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../../src/ui/characterStudio/skirt-surface.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface,topSurface,nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Night2_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Night2_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));if(near.length<4)for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}



add(source('Casual_body'),'body','skin');
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{shortsHem:.79,frayedHem:false});
const neckline=p=>p[2]>.015?1.265+.08*(p[0]/.095)**2-p[1]:1.365-p[1];
const top=add(offset(cut(casual.find(m=>m.name==='Casual_tank_top'),[p=>p[1]-.965,neckline]),.002),'tank','night2Red');
function trim(m,fields,name,material,d=.0015){const part=offset(cut(structuredClone(m),fields),d);delete part.normal;return add(part,name,material);}
trim(top,[p=>.012-neckline(p)],'neck_binding','night2Binding');
trim(top,[p=>.981-p[1]],'hem','night2Binding');
trim(top,[p=>.009-Math.abs(p[0]),p=>p[1]-1.20,p=>1.267-p[1],p=>p[2]-.02],'placket','night2Binding');
const front=frontSurface(top),on=(x,y,d=.004)=>[x,y,(front([x,y,0])?.point[2]??.1)+d];
for(let i=0;i<3;i++)oval('button_'+i,'night2Button',on(0,1.252-i*.019),[.003,.003,.0015]);
const hem=p=>.785+.025*Math.max(0,(Math.abs(p[0])-.14)/.08);
const shorts=add(cut(source('Casual_jeans'),[p=>p[1]-hem(p),p=>.94-p[1]]),'shorts','night2Dark');
trim(shorts,[p=>.008-(p[1]-hem(p))],'shorts_piping','night2Cream');
trim(shorts,[p=>p[1]-.917],'waistband','night2Dark',.0025);
trim(shorts,[p=>Math.abs(p[0])-.14,p=>.008-Math.abs(p[2]-.022)],'side_piping','night2Cream');
const waist=frontSurface(shorts),w=(x,y,d=.007)=>[x,y,(waist([x,y,0])?.point[2]??.10)+d];
for(const side of [-1,1]){tube('tie_loop_'+side,'night2Cream',[w(0,.925),w(side*.018,.937),w(side*.025,.917),w(side*.01,.908),w(0,.925)],.0017);tube('tie_tail_'+side,'night2Cream',[w(side*.004,.925),w(side*.012,.897),w(side*.011,.858)],.0017);}
add(cut(data.anatomy,[p=>.94-p[1],p=>p[1]-.435,p=>.27-Math.abs(p[0])]),'legs','skin');
const socks=add(offset(cut(data.anatomy,[p=>.45-p[1],p=>p[1]-.065]),.0025),'socks','night2Sock');
for(const y of [.409,.430])trim(socks,[p=>p[1]-y,p=>y+.010-p[1]],'sock_stripe_'+y,'night2Cream',.001);
for(const side of [-1,1])oval('sock_foot_'+side,'night2Sock',[side*.174,.044,.087],[.043,.041,.118],[[ids['foot_'+(side>0?'L':'R')],1]]);
const skin=nearestSurface(data.anatomy);
for(const side of [-1,1]){const curve=new T.CatmullRomCurve3([[side*.105,1.35,.12],[side*.10,1.40,.07],[side*.10,1.44,.02],[side*.11,1.39,-.035],[side*.11,1.365,-.05]].map(vec));const m=grid('strap_'+side,'night2Red',4,64,(u,v)=>{const p=curve.getPoint(v);return [p.x+(u-.5)*.025,p.y,p.z];});for(let i=0;i<m.position.length;i+=3){const h=skin(m.position.slice(i,i+3),.15);for(let k=0;k<3;k++)m.position[i+k]=h.point[k]+h.normal[k]*.005;const w=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[id*4+k];w.set(b,(w.get(b)||0)+data.anatomy.skinWeight[id*4+k]*h.weights[j]);}});const pairs=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);while(pairs.length<4)pairs.push([0,0]);const total=pairs.reduce((s,p)=>s+p[1],0);m.skinIndex.splice(i/3*4,4,...pairs.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...pairs.map(p=>p[1]/total));}}

for(const m of meshes.filter(m=>['night2Red','night2Binding','night2Sock'].includes(m.material))){m.uv=[];for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3),cx=m.material==='night2Sock'?Math.sign(x)*.174:0;m.uv.push(Math.atan2(x-cx,z-.025)/(Math.PI*2)+.5,y*.7);}}
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('night2'))d.wardrobe.push('night2');d.outfitLabels.night2='Night 2 · red tank & striped socks';for(const [name,color,roughness]of [['night2Red','#ffffff',.95],['night2Binding','#6c2928',.96],['night2Dark','#242123',.95],['night2Button','#352626',.7],['night2Cream','#c2b3a4',.96],['night2Sock','#ffffff',.98]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}d.textureOverrides??={};for(const [mat,file]of [['night2Red','rib'],['night2Sock','sock']])d.textureOverrides[mat]='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-night2/'+file+'.png',import.meta.url)).toString('base64');fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Night 2:',meshes.length,'meshes');
