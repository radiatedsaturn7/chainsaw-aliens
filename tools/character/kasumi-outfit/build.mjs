import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
// Pink and black varsity jacket, camo tank, denim shorts and pink sneakers.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface,topSurface,nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Kasumi_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Kasumi_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

const body=add(source('Casual_body'),'body','skin');
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{shortsHem:.765,frayedHem:true});
const neckline=p=>1.283+.065*(Math.abs(p[0])/.085)**2-p[1];
const top=add(cut(casual.find(m=>m.name==='Casual_tank_top'),[p=>p[1]-.925,p=>1.335-p[1],neckline]),'top','kasumiBlush');
// Let the dotted camisole flare gently over the waistband.
for(let i=0;i<top.position.length;i+=3){const [x,y,z]=top.position.slice(i,i+3),t=Math.max(0,Math.min(1,(1.18-y)/.255));top.position[i]+=Math.sign(x)*.018*t;top.position[i+2]+=(z>.025?1:-1)*.012*t;}
top.uv=[];for(let i=0;i<top.position.length;i+=3){const [x,y,z]=top.position.slice(i,i+3);top.uv.push(Math.atan2(x,z-.025)/Math.PI/2+.5,(y-.925)*1.4);}
function trim(m,fields,name,material,d=.0018){const part=offset(cut(structuredClone(m),fields),d);delete part.normal;return add(part,name,material);}
trim(top,[p=>p[1]-1.19],'upper','kasumiPink');
trim(top,[p=>p[1]-1.19,p=>Math.abs(p[0])-(.012+(p[1]-1.19)*.43)],'cups','kasumiWhite',.0035);
trim(top,[p=>p[1]-1.183,p=>1.193-p[1]],'underbust_ribbon','kasumiPink',.004);
const lace=trim(top,[p=>.970-p[1]],'lace_hem','kasumiLace',.003);for(let i=0;i<lace.uv.length/2;i++)lace.uv[i*2+1]=(lace.position[i*3+1]-.925)/.045;
for(const y of [.925,.968])trim(top,[p=>p[1]-y,p=>y+.008-p[1]],'hem_ribbon_'+y,'kasumiPink',.0045);
const front=frontSurface(top),on=(x,y,d=.007)=>{const h=front([x,y,0]);if(!h)throw Error('Missing camisole surface');return [x,y,h.point[2]+d];};
for(const side of [-1,1]){
 tube('bow_loop_'+side,'kasumiPink',[on(0,1.19),on(side*.023,1.204),on(side*.032,1.18),on(side*.012,1.166),on(0,1.19)],.003);
 tube('bow_tail_'+side,'kasumiPink',[on(side*.005,1.185),on(side*.014,1.15),on(side*.016,1.11)],.003);
 const pts=[[side*.100,1.325,.115],[side*.095,1.39,.071],[side*.101,1.443,.024],[side*.109,1.420,-.029],[side*.108,1.34,-.045]];
 const curve=new T.CatmullRomCurve3(pts.map(vec));grid('shoulder_strap_'+side,'kasumiPink',4,60,(u,v)=>{const p=curve.getPoint(v);return [p.x+(u-.5)*.009,p.y,p.z];});
 tube('fine_strap_'+side,'kasumiPink',pts.map(p=>[p[0]+side*.015,p[1]-.004,p[2]]),.0015);
 const c=on(side*.10,1.323,.007);for(const s of [-1,1])tube('strap_bow_'+side+'_'+s,'kasumiPink',[c,[c[0]+s*.015,c[1]+.007,c[2]+.003],[c[0]+s*.013,c[1]-.006,c[2]+.004],c],.0024);
}
add(casual.find(m=>m.name==='Casual_denim_shorts'),'shorts','jeans');
for(const [i,m]of casual.filter(m=>/fray/i.test(m.name)).entries())add(m,'shorts_fray_'+i,'denimFray');
add(cut(data.anatomy,[p=>.790-p[1],p=>p[1]-.018]),'legs_feet','skin');
const footTop=topSurface(cut(data.anatomy,[p=>.11-p[1]]));
for(const side of [-1,1]){
 const fixed=[[ids['foot_'+(side>0?'L':'R')],1]],cx=side*.174;
 grid('sole_'+side,'kasumiSole',64,6,(u,v)=>[cx+Math.sin(u*Math.PI*2)*.041,.002+v*.015,.092+Math.cos(u*Math.PI*2)*.112],fixed);
 grid('sole_top_'+side,'kasumiSole',64,12,(u,v)=>[cx+Math.sin(u*Math.PI*2)*.041*v,.017,.092+Math.cos(u*Math.PI*2)*.112*v],fixed);
 for(const cross of [-1,1])grid('sandal_strap_'+side+'_'+cross,'kasumiLeather',24,12,(u,v)=>{const x=cx+(u-.5)*.088,z=.103+cross*(u-.5)*.065+(v-.5)*.026,h=footTop([x,0,z]);return [x,(h?.point[1]??.020)+.005,z];},fixed);
 grid('ankle_strap_'+side,'kasumiLeather',48,6,(u,v)=>[cx+Math.sin(u*Math.PI*2)*.033,.104+v*.009,.005+Math.cos(u*Math.PI*2)*.037],fixed);
 tube('heel_strap_'+side,'kasumiLeather',[[cx-.026,.026,-.012],[cx-.029,.075,-.015],[cx-.026,.107,-.015]],.003,fixed);
}
for(const side of ['L','R']){const b=data.bones[ids['wrist_'+side]],axis=vec(b.tail).sub(vec(b.head)).normalize(),u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u).normalize();for(let i=0;i<(side==='L'?3:1);i++)grid('bracelet_'+side+'_'+i,side==='L'?['kasumiPink','kasumiGold','kasumiBlue'][i]:'kasumiWatch',48,6,(a,t)=>vec(b.head).addScaledVector(axis,-.015+i*.014+(t-.5)*(side==='L'?.004:.015)).addScaledVector(u,.029*Math.cos(a*Math.PI*2)).addScaledVector(v,.029*Math.sin(a*Math.PI*2)).toArray(),[[ids['wrist_'+side],1]]);}
const skinFront=frontSurface(data.anatomy),chain=(x,y)=>[x,y,(skinFront([x,y,0])?.point[2]??.04)+.006];tube('necklace','kasumiSilver',[chain(-.055,1.437),chain(-.04,1.39),chain(0,1.345),chain(.04,1.39),chain(.055,1.437)],.0008);oval('pendant','kasumiSilver',chain(0,1.338),[.004,.006,.0015]);
const skinQuery=nearestSurface(data.anatomy);
for(const m of meshes.filter(m=>/shoulder_strap|fine_strap|ankle_strap|heel_strap/.test(m.name)))for(let i=0;i<m.position.length;i+=3){const h=skinQuery(m.position.slice(i,i+3),.12);if(!h)throw Error('Strap misses body');for(let k=0;k<3;k++)m.position[i+k]=h.point[k]+h.normal[k]*.004;const w=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[id*4+k];w.set(b,(w.get(b)||0)+data.anatomy.skinWeight[id*4+k]*h.weights[j]);}});const top=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);while(top.length<4)top.push([0,0]);const total=top.reduce((s,p)=>s+p[1],0);m.skinIndex.splice(i/3*4,4,...top.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...top.map(p=>p[1]/total));}
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('kasumi'))d.wardrobe.push('kasumi');d.outfitLabels.kasumi='Kasumi · pink lace & denim shorts';
for(const [name,color,roughness]of [['kasumiBlush','#ffffff',.95],['kasumiWhite','#ffffff',.90],['kasumiLace','#ffffff',.95],['kasumiPink','#ba527b',.75],['kasumiLeather','#e5e0dc',.65],['kasumiSole','#82725b',.95],['kasumiGold','#ad944f',.4],['kasumiSilver','#b6bcc1',.3],['kasumiBlue','#40a4b4',.85],['kasumiWatch','#252322',.6]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:['kasumiGold','kasumiSilver'].includes(name)?.6:0,doubleSided:true};}
d.textureOverrides??={};for(const [mat,name]of [['kasumiBlush','blush'],['kasumiWhite','white'],['kasumiLace','lace']])d.textureOverrides[mat]='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-kasumi/'+name+'.png',import.meta.url)).toString('base64');fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Kasumi:',meshes.length,'meshes');
