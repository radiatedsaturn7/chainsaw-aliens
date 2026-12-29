import {garmentInterior} from '../../../src/ui/characterStudio/garment-interior.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../../src/ui/characterStudio/skirt-surface.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface,topSurface,nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Nightgown_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Nightgown_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));if(near.length<4)for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}


add(source('Casual_body'),'body','skin');
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{});
const neckline=p=>p[2]>.02?1.247+Math.abs(p[0])*.73-p[1]:1.30-p[1];
const dress=add(offset(cut(casual.find(m=>m.name==='Casual_tank_top'),[p=>p[1]-.93,p=>1.34-p[1],neckline]),.004),'bodice','nightgownSatin');
const surface=radialSurface(dress),jeans=source('Casual_jeans');
const rings=[];for(let r=0;r<=40;r++){const y=.945-r/40*.255,pts=[];for(let i=0;i<jeans.position.length;i+=3)if(Math.abs(jeans.position[i+1]-Math.max(y,.73))<.025)pts.push(jeans.position.slice(i,i+3));const lo=Math.min(...pts.map(p=>p[2])),hi=Math.max(...pts.map(p=>p[2]));rings.push({rx:Math.max(...pts.map(p=>Math.abs(p[0])))+.010,cz:(hi+lo)/2,rz:(hi-lo)/2+.016});}
const skirt=grid('skirt','nightgownSatin',128,40,(u,v)=>{const a=u*Math.PI*2,r=rings[Math.round(v*40)],slit=.10*Math.exp(-1*((a-.95)/.20)**2),y=.945-v*(.255-slit),round=q=>Math.sign(q)*Math.pow(Math.abs(q),.83);const p=[round(Math.sin(a))*(r.rx+.002*v),y,r.cz+round(Math.cos(a))*(r.rz+.003*v)],h=surface(a,.945);if(h){const f=Math.max(0,1-v/.30);p[0]=p[0]*(1-f)+(h.point[0]+Math.sin(a)*.002)*f;p[2]=p[2]*(1-f)+(h.point[2]+Math.cos(a)*.002)*f;}return p;});
smoothSkirtRows(skirt,128,40);smoothSkirtWeights(skirt,128,40);
function trim(m,fields,name,material,d=.002){const part=offset(cut(structuredClone(m),fields),d);delete part.normal;return add(part,name,material);}
trim(dress,[p=>.025-neckline(p)],'neck_lace','nightgownLace');
const hem=p=>.69+.10*Math.exp(-1*((Math.atan2(p[0],p[2]-.025)+Math.PI*2)%(Math.PI*2)-.95)**2/.04);
trim(skirt,[p=>hem(p)+.025-p[1]],'hem_lace','nightgownLace');
const front=frontSurface(dress),on=(x,y,d=.006)=>[x,y,(front([x,y,0])?.point[2]??.10)+d];
for(const side of [-1,1]){tube('bow_'+side,'nightgownLace',[on(0,1.247),on(side*.02,1.254),on(side*.027,1.235),on(0,1.247)],.0025);tube('bow_tail_'+side,'nightgownSatin',[on(0,1.245),on(side*.012,1.22),on(side*.015,1.195)],.003);}
const skin=nearestSurface(data.anatomy);
for(const side of [-1,1]){const curve=new T.CatmullRomCurve3([[side*.105,1.327,.12],[side*.10,1.40,.07],[side*.10,1.44,.02],[side*.11,1.39,-.035],[side*.11,1.30,-.05]].map(vec));const m=grid('strap_'+side,'nightgownSatin',4,64,(u,v)=>{const p=curve.getPoint(v);return [p.x+(u-.5)*.008,p.y,p.z];});for(let i=0;i<m.position.length;i+=3){const h=skin(m.position.slice(i,i+3),.15);for(let k=0;k<3;k++)m.position[i+k]=h.point[k]+h.normal[k]*.005;const w=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[id*4+k];w.set(b,(w.get(b)||0)+data.anatomy.skinWeight[id*4+k]*h.weights[j]);}});const pairs=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);while(pairs.length<4)pairs.push([0,0]);const total=pairs.reduce((s,p)=>s+p[1],0);m.skinIndex.splice(i/3*4,4,...pairs.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...pairs.map(p=>p[1]/total));}}
add(cut(data.anatomy,[p=>.945-p[1],p=>.27-Math.abs(p[0])]),'feet','skin');
add(offset(cut(jeans,[p=>p[1]-.78,p=>.93-p[1]]),-.002),'undershorts','nightgownLace');
// Robe falls from the upper arms; the open front remains clear of the slip dress.
const sleeveEnd=p=>{if(Math.abs(p[0])<.30)return 1;const b=data.bones[ids['wrist_'+(p[0]>0?'L':'R')]],axis=vec(b.tail).sub(vec(b.head)).normalize();return -.015-vec(p).sub(vec(b.head)).dot(axis);};
const robe=add(offset(cut(data.anatomy,[p=>p[1]-.93,p=>1.255-p[1],p=>p[2]>.025?Math.abs(p[0])-.15:1,sleeveEnd]),.030),'robe_upper','nightgownSatin');
const robeSurface=radialSurface(robe);
const lower=grid('robe_skirt','nightgownSatin',96,44,(u,v)=>{const a=.95+u*(Math.PI*2-1.9),y=.96-v*.60;const p=[Math.sin(a)*(.235+.025*v),y,.025+Math.cos(a)*(.155+.025*v)+.004*Math.sin(a*12)*v],h=robeSurface(a,.945);if(h){const f=Math.max(0,1-v/.16);p[0]=p[0]*(1-f)+h.point[0]*f;p[2]=p[2]*(1-f)+h.point[2]*f;}return p;});
smoothSkirtRows(lower,96,44,{closed:false});smoothSkirtWeights(lower,96,44,{closed:false});
for(const side of [0,96])tube('robe_binding_'+side,'nightgownTrim',Array.from({length:45},(_,r)=>lower.position.slice((r*97+side)*3,(r*97+side)*3+3)),.003);
for(const m of [dress,skirt,robe,lower])meshes.push(...garmentInterior(m,.0018));
for(const m of meshes)if(m.name.startsWith('Nightgown_robe'))m.material='nightgownSheer';
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('nightgown'))d.wardrobe.push('nightgown');d.outfitLabels.nightgown='Nightgown · burgundy satin & robe';for(const [name,color,roughness]of [['nightgownSatin','#562333',.55],['nightgownLace','#ffffff',.9],['nightgownTrim','#371220',.48]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}d.textureOverrides??={};d.textureOverrides.nightgownLace='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-nightgown/lace.png',import.meta.url)).toString('base64');d.materialTemplates.nightgownSheer='metal';d.materialOverrides.nightgownSheer={color:'#562333',roughness:.8,metalness:0,transparent:true,opacity:.30,depthWrite:false,doubleSided:false};fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Nightgown:',meshes.length,'meshes');
