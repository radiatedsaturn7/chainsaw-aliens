// Rebuild the reference chevron blouse, tailored trousers and pumps on Cait’s rig.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
execFileSync('python',[new URL('stripes.py',import.meta.url).pathname]);
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Reporter_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Reporter_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
const body=add(source('Casual_body'),'body','skin');
const blouse=add(casualTwoMeshes({...data,meshes:[source('Casual_shirt')]}).find(m=>m.name==='Casual_tank_top'),'blouse','reporterStripe');
for(let i=0;i<blouse.position.length;i+=3){const y=blouse.position[i+1];if(y<1.05){const t=(1.05-y)/.133;blouse.position[i+1]-=.035*t;blouse.position[i]*=1+.07*t;blouse.position[i+2]*=1+.07*t;}}
function stripe(m,vertical=false){m.uv=[];for(let i=0;i<m.position.length;i+=3){const [x,y]=m.position.slice(i,i+3);m.uv.push(x*3,(vertical?x*1.8:y+Math.abs(x)*.82)/.078);}return m;}
const hipSurface=radialSurface(source('Casual_jeans'));
for(let i=0;i<blouse.position.length;i+=3){const [x,y,z]=blouse.position.slice(i,i+3);if(y>.963)continue;const a=Math.atan2(x,z),h=hipSurface(a,y);if(h){const r=Math.max(Math.hypot(x,z),h.distance+.009);blouse.position[i]=Math.sin(a)*r;blouse.position[i+2]=Math.cos(a)*r;}}
delete blouse.normal;
stripe(blouse);
body.index=body.index.filter((_,i,a)=>!a.slice(i-i%3,i-i%3+3).every(v=>body.position[v*3+1]<1.30&&Math.abs(body.position[v*3])<.15));
add(clip(source('Casual_jeans'),p=>p[1]-.13),'trousers','reporterNavy');
const radial=radialSurface(blouse),front=frontSurface(blouse),back=frontSurface(blouse,.025,-1);
const on=(x,y,d=.004,rear=false)=>{const h=(rear?back:front)([x,y,0]);if(!h)throw Error('Missing blouse surface');return [x,y,h.point[2]+(rear?-d:d)];};
stripe(grid('waist_sash','reporterStripe',96,6,(u,v)=>{const a=u*Math.PI*2,y=1.035+v*.022,h=radial(a,y);return [h.point[0]+Math.sin(a)*.004,y,h.point[2]+Math.cos(a)*.004];}),true);
for(const [label,x,rear] of [['front',.105,false],['back',-.075,true]]){
 const p=on(x,1.042,.012,rear);stripe(oval('knot_'+label,'reporterStripe',p,[.017,.016,.012]),true);
 for(const s of [-1,1])stripe(grid('sash_tail_'+label+'_'+s,'reporterStripe',10,42,(u,v)=>{const y=1.037-v*(s<0?.19:.15),xx=x+s*.018*v+(u-.5)*.030,h=(rear?back:front)([xx,Math.max(.90,y),0]);return [xx,y,(h?.point[2]??p[2])+(rear?-1:1)*(.012+.008*Math.sin(v*Math.PI))];}),true);
}
for(const side of [-1,1])add(offset(cut(blouse,[p=>Math.abs(p[0])-.095,p=>.12-Math.abs(p[0]),p=>p[1]-1.29,p=>side*p[0]]),.001),'shoulder_panel_'+side,'reporterBrown');
const lift=([x,y,z])=>[x,y+.05*Math.max(0,1-z/.18)*Math.max(0,Math.min(1,(.18-y)/.08)),z];
const feet=add(cut(data.anatomy,[p=>.145-p[1],p=>p[1]-.025,p=>.12-p[2]]),'feet','skin');for(let i=0;i<feet.position.length;i+=3)feet.position.splice(i,3,...lift(feet.position.slice(i,i+3)));delete feet.normal;
for(const side of [-1,1]){
 const fixed=[[ids['foot_'+(side>0?'L':'R')],1]],cx=side*.174;
 const outline=a=>[cx+side*.018*(Math.cos(a)+1)/2+Math.sin(a)*(.046-.005*Math.cos(a)),.085+.129*Math.cos(a)];
 grid('pump_'+side,'reporterNude',96,18,(u,v)=>{const a=u*Math.PI*2,[x,z]=outline(a),ix=cx+side*.006+Math.sin(a)*.030,iz=.038+.075*Math.cos(a),sole=.008+.055*Math.pow((.214-z)/.258,2),rim=.095-.023*Math.cos(a);return [x*(1-v)+ix*v,sole*(1-v)+rim*v+.010*Math.sin(v*Math.PI),z*(1-v)+iz*v];},fixed);
 grid('sole_'+side,'reporterSole',96,3,(u,v)=>{const a=u*Math.PI*2,[x,z]=outline(a),y=.008+.055*Math.pow((.214-z)/.258,2);return [x,y-v*.006,z];},fixed);
 grid('heel_'+side,'reporterNude',32,10,(u,v)=>{const a=u*Math.PI*2,r=.008+v*.009;return [cx+Math.sin(a)*r,.003+v*.071,-.020+Math.cos(a)*r];},fixed);
}
const merged={position:[],uv:[],index:[],skinIndex:[],skinWeight:[]};
for(const m of meshes.filter(m=>m.material==='reporterNude')){const n=merged.position.length/3;for(const k of ['position','uv','skinIndex','skinWeight'])merged[k].push(...m[k]);merged.index.push(...m.index.map(i=>i+n));meshes.splice(meshes.indexOf(m),1);}add(merged,'pumps','reporterNude');
for(const m of meshes){if(!m.index.length)throw Error('Empty mesh '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('reporter'))d.wardrobe.push('reporter');d.outfitLabels.reporter='Reporter · chevron blouse & pumps';
for(const [name,color,roughness] of [['reporterStripe','#ffffff',.8],['reporterNavy','#1a202c',.84],['reporterNude','#bc906f',.3],['reporterSole','#554237',.8],['reporterBrown','#59402c',.85]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}
d.surfaceMaterials??={};d.surfaceMaterials.reporterStripe={maps:{map:'data:image/png;base64,'+fs.readFileSync(new URL('assets/generated/reporter-stripes.png',root)).toString('base64')}};
fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Reporter outfit:',meshes.length,'meshes');
