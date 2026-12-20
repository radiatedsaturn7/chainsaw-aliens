import {cleanWaist} from './waist.mjs';
import {completeSkirtCoverage} from '../../../src/ui/characterStudio/dress-coverage.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../../src/ui/characterStudio/skirt-surface.js';
// Bronze ribbed sleeveless dress and fitted tall boots from reporter2.jpg.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Reporter2_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Reporter2_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

const body=add(source('Casual_body'),'body','skin');

const arm=p=>Math.min(.185,.10+(1.445-p[1])*.70)-Math.abs(p[0]);
const dress=add(offset(cut(data.anatomy,[p=>p[1]-.930,p=>1.445-p[1],arm]),.010),'dress','reporter2Rib');
const shirt=frontSurface(source('Casual_shirt'));
for(let i=0;i<dress.position.length;i+=3){const [x,y,z]=dress.position.slice(i,i+3);if(z>.025&&y>1.12&&y<1.37){const h=shirt([x,y,0]);if(h){const t=Math.min(1,(y-1.12)/.035,(1.37-y)/.035);dress.position[i+2]=Math.max(z,z*(1-t)+(h.point[2]+.004)*t);}}}delete dress.normal;
const jeans=source('Casual_jeans'),rings=[];
for(let row=0;row<=40;row++){const y=.95-row/40*.235,pts=[];for(let i=0;i<jeans.position.length;i+=3)if(Math.abs(jeans.position[i+1]-y)<.022)pts.push(jeans.position.slice(i,i+3));const lo=Math.min(...pts.map(p=>p[2])),hi=Math.max(...pts.map(p=>p[2]));rings.push({y,rx:Math.max(...pts.map(p=>Math.abs(p[0])))+.012,cz:(hi+lo)/2,rz:(hi-lo)/2+.016});}
const upperSurface=radialSurface(dress);
const skirt=grid('skirt','reporter2Rib',128,40,(u,v)=>{const a=u*Math.PI*2,r=rings[Math.round(v*40)],round=q=>Math.sign(q)*Math.pow(Math.abs(q),.78);const p=[round(Math.sin(a))*(r.rx+.003*v),r.y,r.cz+round(Math.cos(a))*(r.rz+.003*v)],h=upperSurface(a,.95);if(h){const blend=Math.max(0,1-v/.32);p[0]=p[0]*(1-blend)+(h.point[0]+Math.sin(a)*.001)*blend;p[2]=p[2]*(1-blend)+(h.point[2]+Math.cos(a)*.001)*blend;}return p;});
smoothSkirtRows(skirt,128,40);
smoothSkirtWeights(skirt,128,40);
cleanWaist(skirt,dress);
for(const m of [dress,skirt]){m.uv=[];for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3);m.uv.push(Math.atan2(x,z-.025)/(Math.PI*2)+.5,y*.6);}}
add(cut(data.anatomy,[p=>.724-p[1],p=>p[1]-.610]),'legs','skin');
const boots=add(JSON.parse(execFileSync('python',[new URL('boots.py',import.meta.url).pathname],{maxBuffer:16*1024*1024})),'boots','reporter2Boot');
// Subtle slouch at the ankles; retain the close calf fit used by the shearling boots.
for(let i=0;i<boots.position.length;i+=3){const [x,y,z]=boots.position.slice(i,i+3);if(y>.16&&y<.40){const f=.0016*Math.sin(y*135);boots.position[i]+=Math.sign(x)*f;boots.position[i+2]+=f;}}
// Raise the heel seat while leaving the toes planted, then add compact block heels.
for(let i=0;i<boots.position.length;i+=3){const y=boots.position[i+1],z=boots.position[i+2];if(y<.15)boots.position[i+1]+=.038*Math.max(0,Math.min(1,(.17-z)/.18))*Math.max(0,Math.min(1,(.15-y)/.09));}
for(const side of [-1,1])grid('heel_'+side,'reporter2Boot',32,8,(u,v)=>[side*.174+Math.sin(u*Math.PI*2)*(.013+v*.005),.002+v*.060,.005+Math.cos(u*Math.PI*2)*(.016+v*.006)],[[ids['foot_'+(side>0?'L':'R')],1]]);
const front=frontSurface(dress),on=(x,y,d=.004)=>[x,y,(front([x,y,0])?.point[2]??.08)+d];
oval('microphone','reporter2Black',on(0,1.419,.012),[.008,.012,.008],[[ids.spine01,1]]);
grid('mic_clip','reporter2Black',4,8,(u,v)=>on((u-.5)*.011,1.391+v*.028,.005),[[ids.spine01,1]]);
for(const side of ['L','R']){const b=data.bones[ids['wrist_'+side]],axis=vec(b.tail).sub(vec(b.head)).normalize(),u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u).normalize();grid('bracelet_'+side,'reporter2Silver',64,6,(a,t)=>vec(b.head).addScaledVector(axis,-.009+(t-.5)*.004).addScaledVector(u,.028*Math.cos(a*Math.PI*2)).addScaledVector(v,.028*Math.sin(a*Math.PI*2)).toArray(),[[ids['wrist_'+side],1]]);}
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
completeSkirtCoverage(meshes,data.anatomy,source('Casual_jeans'));
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('reporter2'))d.wardrobe.push('reporter2');d.outfitLabels.reporter2='Reporter 2 · bronze dress & tall boots';
for(const [name,color,roughness,metalness]of [['reporter2Rib','#ffffff',.68,.20],['reporter2Boot','#151315',.89,0],['reporter2Black','#111115',.8,0],['reporter2Silver','#c2b7a5',.3,.7]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness,doubleSided:true};}
d.surfaceMaterials??={};d.surfaceMaterials.reporter2Rib={normalStrength:.14,maps:{map:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-reporter2/rib-color.png',import.meta.url)).toString('base64'),normalMap:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-reporter2/rib-normal.png',import.meta.url)).toString('base64')}};
fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Reporter 2:',meshes.length,'meshes');
