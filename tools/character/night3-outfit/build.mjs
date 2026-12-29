import {garmentInterior} from '../../../src/ui/characterStudio/garment-interior.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../../src/ui/characterStudio/skirt-surface.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface,topSurface,nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Night3_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Night3_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));if(near.length<4)for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}



const body=source('Casual_body');
// Keep the canonical head topology and replace only covered lower body triangles.
body.index=body.index.filter((_,i,a)=>!a.slice(i-i%3,i-i%3+3).every(id=>body.position[id*3+1]<1.34&&Math.abs(body.position[id*3])<.28));
add(body,'body','skin');
add(cut(data.anatomy,[p=>1.345-p[1],p=>.275-Math.abs(p[0]),p=>p[1]-.68]),'torso_legs','skin');
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{});
const neckline=p=>p[2]>.02?1.205+Math.abs(p[0])*.95-p[1]:1.235-p[1];
const bra=add(offset(cut(casual.find(m=>m.name==='Casual_tank_top'),[p=>p[1]-1.18,p=>1.35-p[1],neckline]),.003),'top','night3Burgundy');
function trim(m,fields,name,material,d=.0015){const part=offset(cut(structuredClone(m),fields),d);delete part.normal;return add(part,name,material);}
trim(bra,[p=>.025-neckline(p)],'top_lace','night3Lace');
trim(bra,[p=>1.193-p[1]],'underband','night3Lace');
const panties=add(offset(cut(source('Casual_jeans'),[p=>.917-p[1],p=>p[1]-(.780+.50*Math.abs(p[0]))]),-.001),'briefs','night3Burgundy');
trim(panties,[p=>p[1]-.904],'waist_binding','night3Lace');
trim(panties,[p=>.018-(p[1]-(.780+.50*Math.abs(p[0])))],'leg_binding','night3Lace');
const skin=nearestSurface(data.anatomy);
function fit(m,clearance=.004){for(let i=0;i<m.position.length;i+=3){const h=skin(m.position.slice(i,i+3),.16);if(!h)throw Error('Surface not found '+m.name);for(let k=0;k<3;k++)m.position[i+k]=h.point[k]+h.normal[k]*clearance;const w=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[id*4+k];w.set(b,(w.get(b)||0)+data.anatomy.skinWeight[id*4+k]*h.weights[j]);}});const pairs=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);while(pairs.length<4)pairs.push([0,0]);const total=pairs.reduce((s,p)=>s+p[1],0);m.skinIndex.splice(i/3*4,4,...pairs.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...pairs.map(p=>p[1]/total));}return m;}
for(const side of [-1,1]){const curve=new T.CatmullRomCurve3([[side*.105,1.31,.12],[side*.10,1.40,.07],[side*.10,1.44,.02],[side*.11,1.39,-.035],[side*.11,1.235,-.05]].map(vec));fit(grid('strap_'+side,'night3Black',4,64,(u,v)=>{const p=curve.getPoint(v);return [p.x+(u-.5)*.009,p.y,p.z];}));
 fit(grid('garter_'+side,'night3Black',4,40,(u,v)=>[side*(.14+.016*v)+(u-.5)*.009,.903-v*.211,.13]),.007);
}
const stockings=add(offset(cut(data.anatomy,[p=>.705-p[1],p=>p[1]-.065]),.002),'stockings','night3Stocking');
trim(stockings,[p=>p[1]-.65],'stocking_lace','night3Lace',.0015);
for(const side of [-1,1])oval('stocking_foot_'+side,'night3Stocking',[side*.174,.044,.087],[.043,.041,.118],[[ids['foot_'+(side>0?'L':'R')],1]]);
// Use the already fitted robe cut, retaining its tested inner surfaces and seams.
for(const m of data.meshes.filter(m=>m.name.startsWith('Nightgown_robe'))){const q=structuredClone(m);q.name=q.name.replace('Nightgown_','Night3_');q.material=q.name.includes('binding')?'night3Lace':'night3Robe';meshes.push(q);}
const robeHem=meshes.find(m=>m.name==='Night3_robe_skirt');trim(robeHem,[p=>.395-p[1]],'robe_hem_lace','night3Lace');
const front=frontSurface(bra),on=(x,y,d=.004)=>[x,y,(front([x,y,0])?.point[2]??.10)+d];
for(const side of [-1,1])tube('bow_'+side,'night3Black',[on(0,1.205),on(side*.012,1.215),on(side*.017,1.202),on(0,1.205)],.0018);
meshes.push(...garmentInterior(bra,.0015));
for(const m of meshes.filter(m=>['night3Burgundy','night3Lace'].includes(m.material))){m.uv=[];for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3),cx=m.name.includes('stocking')?Math.sign(x)*.14:0;const range=m.name.includes('stocking')?[.65,.705]:m.name.includes('robe')?[.36,1.26]:/briefs|waist_binding|leg_binding/.test(m.name)?[.78,.917]:[1.18,1.35];m.uv.push(Math.atan2(x-cx,z-.025)/(Math.PI*2)+.5,Math.max(0,Math.min(1,(y-range[0])/(range[1]-range[0]))));}}
for(const m of meshes)if(m.name.startsWith('Night3_robe'))m.material='night3Sheer';
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('night3'))d.wardrobe.push('night3');d.outfitLabels.night3='Night 3 · burgundy lace & dark robe';for(const [name,color,roughness]of [['night3Burgundy','#ffffff',.8],['night3Lace','#ffffff',.92],['night3Black','#151015',.85],['night3Stocking','#453431',.96],['night3Robe','#201921',.58]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}d.textureOverrides??={};for(const [mat,file]of [['night3Burgundy','burgundy'],['night3Lace','lace']])d.textureOverrides[mat]='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-night3/'+file+'.png',import.meta.url)).toString('base64');d.materialTemplates.night3Sheer='metal';d.materialOverrides.night3Sheer={color:'#201921',roughness:.8,metalness:0,transparent:true,opacity:.30,depthWrite:false,doubleSided:false};fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Night 3:',meshes.length,'meshes');
