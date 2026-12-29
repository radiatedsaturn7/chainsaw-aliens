import fs from 'node:fs';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Yoga_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Yoga_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}


const body=source('Casual_body');
// Hide fully covered torso triangles without changing face vertices or UV ordering.
body.index=body.index.filter((_,i,a)=>!a.slice(i-i%3,i-i%3+3).every(id=>{const [x,y]=body.position.slice(id*3,id*3+2);return Math.abs(x)<.28&&y>.94&&y<1.315;}));
add(body,'body','skin');
const sleeveEnd=p=>{if(Math.abs(p[0])<.30)return 1;const b=data.bones[ids['wrist_'+(p[0]>0?'L':'R')]],axis=vec(b.tail).sub(vec(b.head)).normalize();return .012-vec(p).sub(vec(b.head)).dot(axis);};
const neckline=p=>p[2]>.02?1.325+Math.abs(p[0])*1.7-p[1]:1.455-p[1];
const top=offset(cut(data.anatomy,[p=>p[1]-.925,p=>1.465-p[1],sleeveEnd,neckline]),.012);
const shirt=frontSurface(source('Casual_shirt'));
for(let i=0;i<top.position.length;i+=3){const [x,y,z]=top.position.slice(i,i+3);if(z>.035&&Math.abs(x)<.17&&y>1.09&&y<1.38){const h=shirt([x,y,0]);if(h){const samples=[[x,y],[x-.012,y],[x+.012,y],[x,y-.015],[x,y+.015]].map(([a,b])=>shirt([a,b,0])).filter(Boolean);const target=samples.reduce((sum,h)=>sum+h.point[2],0)/samples.length+.015;top.position[i+2]=Math.max(z+.006,target);}}}
add(top,'top','yogaTeal');
grid('collar','yogaTeal',48,8,(u,v)=>{const a=.68+u*(Math.PI*2-1.36);return [Math.sin(a)*(.066+v*.003),1.409+v*.052,.022+Math.cos(a)*(.061+v*.003)];});
function trim(m,fields,name,material,d=.001){const part=offset(cut(structuredClone(m),fields),d);delete part.normal;return add(part,name,material);}
trim(top,[p=>.943-p[1]],'hem','yogaTrim');
trim(top,[p=>.011-neckline(p),p=>p[1]-1.325],'neck_binding','yogaTrim');
trim(top,[p=>.004-Math.abs(p[0]),p=>p[2]-.03,p=>p[1]-1.225,p=>1.329-p[1]],'zipper','yogaZip',.002);
const front=frontSurface(top),on=(x,y,d=.002)=>{const h=front([x,y,0]);if(!h)throw Error('Missing top surface');return [x,y,h.point[2]+d];};
oval('zip_pull','yogaZip',on(0,1.319,.005),[.003,.008,.002]);
for(const side of [-1,1]){
 tube('torso_seam_'+side,'yogaTrim',Array.from({length:24},(_,i)=>{const y=.946+i*.013;return on(side*(.13-.028*Math.sin(i/23*Math.PI)),y);}),.00065);
}
const leggings=add(offset(cut(data.anatomy,[p=>p[1]-.355,p=>.955-p[1],p=>.27-Math.abs(p[0])]),.004),'capris','yogaBlack');
trim(leggings,[p=>.369-p[1]],'capri_hems','yogaSeam');
trim(leggings,[p=>p[1]-.928],'waistband','yogaBlack',.0015);
add(cut(data.anatomy,[p=>.36-p[1],p=>p[1]-.077]),'calves','skin');
for(const m of data.meshes.filter(m=>/^Hitomi_(shoes|toe_caps|lace_)/.test(m.name))){const n=m.name.slice(7);add(n==='shoes'?cut(structuredClone(m),[p=>.105-p[1]]):structuredClone(m),n,n==='soles'?'yogaSole':n==='toe_caps'?'yogaRubber':n.startsWith('lace')?'yogaLace':'yogaBlack');}
trim(meshes.find(m=>m.name==='Yoga_shoes'),[p=>.026-p[1]],'soles','yogaSole',.0025);
delete top.normal;
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('yoga'))d.wardrobe.push('yoga');d.outfitLabels.yoga='Yoga · teal top & black capris';
for(const [name,color,roughness]of [['yogaTeal','#12516b',.86],['yogaTrim','#10465c',.9],['yogaBlack','#17191b',.94],['yogaSeam','#202326',.94],['yogaZip','#303638',.6],['yogaSole','#b7b7b0',.9],['yogaRubber','#22272a',.85],['yogaLace','#383b3d',.95]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Yoga:',meshes.length,'meshes');
