// Pink and black varsity jacket, camo tank, denim shorts and pink sneakers.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Hitomi_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Hitomi_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

const body=add(source('Casual_body'),'body','skin');
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{shortsHem:.765,frayedHem:false});
const top=add(casual.find(m=>m.name==='Casual_tank_top'),'tank','hitomiCamo');
top.uv=[];for(let i=0;i<top.position.length;i+=3){const [x,y,z]=top.position.slice(i,i+3);top.uv.push(Math.atan2(x,z-.02)/Math.PI/2+.5,(y-.90)/.60);}
const shorts=add(casual.find(m=>m.name==='Casual_denim_shorts'),'shorts','jeans');
function trim(m,fields,name,material){const part=offset(cut(m,fields),material==='hitomiWhite'?.003:material==='hitomiBlack'?.002:.001);delete part.normal;return add(part,name,material);}
trim(shorts,[p=>.788-p[1]],'rolled_cuffs','hitomiDenimTrim');
add(cut(data.anatomy,[p=>.788-p[1],p=>p[1]-.095]),'legs','skin');
const opening=p=>p[2]>.025?Math.abs(p[0])-(.057+.60*Math.max(0,p[1]-1.30)):1;
const sleeveEnd=p=>{if(Math.abs(p[0])<.30)return 1;const b=data.bones[ids['wrist_'+(p[0]>0?'L':'R')]],axis=vec(b.tail).sub(vec(b.head)).normalize();return -.075-vec(p).sub(vec(b.head)).dot(axis);};
const jacket=offset(cut(data.anatomy,[p=>p[1]-.910,p=>1.445-p[1],sleeveEnd,opening]),.022);
const shirt=frontSurface(top);
for(let i=0;i<jacket.position.length;i+=3){const [x,y,z]=jacket.position.slice(i,i+3);if(z>.025&&Math.abs(x)<.18&&y>1.10&&y<1.39){const h=shirt([x,y,0]);if(h){const samples=[[x,y],[x-.012,y],[x+.012,y],[x,y-.01],[x,y+.01]].map(([a,b])=>shirt([a,b,0])).filter(Boolean),target=samples.reduce((sum,h)=>sum+h.point[2],0)/samples.length+.022,blend=Math.max(0,Math.min(1,(.18-Math.abs(x))/.015,(y-1.10)/.03,(1.39-y)/.03));jacket.position[i+2]=Math.max(z,h.point[2]+.018,z*(1-blend)+target*blend);}}}
// The loose camo tank extends beyond the anatomy-derived jacket at the back.
// Keep a continuous outer back panel with clearance over that actual garment.
const tankBack=frontSurface(top,.025,-1);
for(let i=0;i<jacket.position.length;i+=3){const [x,y,z]=jacket.position.slice(i,i+3);if(z>=.01||Math.abs(x)>.18||y<.925||y>1.425)continue;const h=tankBack([x,y,0]);if(h)jacket.position[i+2]=Math.min(z,h.point[2]-.012);}
const jacketGeometry=new T.BufferGeometry();jacketGeometry.setAttribute('position',new T.Float32BufferAttribute(jacket.position,3));jacketGeometry.setIndex(jacket.index);jacketGeometry.computeVertexNormals();jacket.normal=Array.from(jacketGeometry.getAttribute('normal').array);
add(jacket,'jacket','hitomiPink');
trim(jacket,[p=>Math.abs(p[0])-.183],'sleeves','hitomiBlack');
trim(jacket,[p=>.939-p[1]],'hem','hitomiPink');
trim(jacket,[p=>p[1]-.923,p=>.929-p[1]],'hem_white','hitomiWhite');
trim(jacket,[p=>p[1]-.933,p=>.939-p[1]],'hem_black','hitomiBlack');
trim(jacket,[p=>p[2]-.03,p=>.010-opening(p)],'plackets','hitomiPink');
trim(jacket,[p=>p[1]-1.30,p=>p[2]-.025,p=>.019-opening(p)],'collar_black','hitomiBlack');
trim(jacket,[p=>p[1]-1.30,p=>p[2]-.025,p=>opening(p)-.006,p=>.011-opening(p)],'collar_white','hitomiWhite');
const front=frontSurface(jacket),on=(x,y,d=.003)=>{const h=front([x,y,0]);if(!h)throw Error('Missing jacket surface '+x+','+y);return [x,y,h.point[2]+d];};
for(const side of [-1,1]){
 for(let i=0;i<6;i++){const y=.934+i*.062,x=side*(.069+.6*Math.max(0,y-1.30));oval('snap_'+side+'_'+i,'hitomiBlack',on(x,y,.005),[.0038,.005,.0025]);}
 grid('pocket_'+side,'hitomiBlack',4,20,(u,v)=>on(side*(.115+v*.025)+(u-.5)*.008,.970+v*.065,.004));
}
// White varsity H: raised strokes conform to the right chest panel.
for(const [name,cx,cy,w,h]of [['left',.113,1.307,.008,.053],['right',.143,1.307,.008,.053],['bar',.128,1.307,.030,.008],['serif1',.113,1.332,.017,.005],['serif2',.143,1.332,.017,.005],['serif3',.113,1.282,.017,.005],['serif4',.143,1.282,.017,.005]])grid('letter_'+name,'hitomiWhite',8,12,(u,v)=>on(cx+(u-.5)*w,cy+(v-.5)*h,.006));
for(const side of ['L','R']){const b=data.bones[ids['wrist_'+side]],axis=vec(b.tail).sub(vec(b.head)).normalize(),u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u).normalize();const band=(name,shift,width,r,material)=>grid(name,material,48,8,(a,t)=>vec(b.head).addScaledVector(axis,shift+(t-.5)*width).addScaledVector(u,r*Math.cos(a*Math.PI*2)).addScaledVector(v,r*Math.sin(a*Math.PI*2)).toArray(),[[ids['lowerarm02_'+side],1]]);
 band('cuff_'+side,-.084,.046,.039,'hitomiPink');band('cuff_black_'+side,-.082,.016,.0398,'hitomiBlack');band('cuff_white_'+side,-.080,.006,.0404,'hitomiWhite');}
const shoes=add(source('Casual_shoes'),'shoes','hitomiPink');
for(let i=0;i<shoes.position.length;i+=3)if(shoes.position[i+1]>.09)shoes.position[i+1]=.09+(shoes.position[i+1]-.09)*.35;
trim(shoes,[p=>.021-p[1]],'soles','hitomiWhite');trim(shoes,[p=>p[2]-.145,p=>.065-p[1]],'toe_caps','hitomiWhite');
for(const side of [-1,1])for(let i=0;i<5;i++){
 const z=.055+i*.017,y=.087-i*.005,cx=side*.174;
 tube('lace_'+side+'_'+i,'hitomiWhite',[[cx-.022,y,z],[cx,y+.003,z+.005],[cx+.022,y,z+.010]],.0013,[[ids['foot_'+(side>0?'L':'R')],1]]);
}
delete jacket.normal;
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite)||m.skinIndex.some(v=>!Number.isInteger(v)))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('hitomi'))d.wardrobe.push('hitomi');d.outfitLabels.hitomi='Hitomi · pink varsity jacket & shorts';
for(const [name,color,roughness]of [['hitomiPink','#b34070',.78],['hitomiBlack','#16171d',.55],['hitomiWhite','#e7e4de',.82],['hitomiCamo','#ffffff',.94],['hitomiDenimTrim','#a1a7ad',.85]]){d.materialTemplates[name]=name==='hitomiDenimTrim'?'jeans':'metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}
d.textureOverrides??={};d.textureOverrides.hitomiCamo='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-hitomi/camo.png',import.meta.url)).toString('base64');fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Hitomi:',meshes.length,'meshes');
