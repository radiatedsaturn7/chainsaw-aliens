import {bindBootDetails,bootSoleColor,fitCuffWeights} from '../boot-details.mjs';
// Rebuild Gaby's tie-neck blouse, fitted trousers and tan boots on Cait's rig.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Gaby_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Gaby_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

const body=add(source('Casual_body'),'body','skin');
// Hide the covered torso without changing Cait's exposed head or hand vertices.
body.index=body.index.filter((_,i,a)=>{const start=i-i%3;return !a.slice(start,start+3).every(v=>body.position[v*3+1]<1.36&&Math.abs(body.position[v*3])<.22);});
// The torso and sleeves share Cait's original weights and a small cloth allowance.
const sleeveEnd=p=>{if(Math.abs(p[0])<.3)return 1;const b=data.bones[ids['wrist_'+(p[0]>0?'L':'R')]],axis=vec(b.tail).sub(vec(b.head)).normalize();return -.012-vec(p).sub(vec(b.head)).dot(axis);};
const blouse=add(offset(cut(data.anatomy,[p=>p[1]-(.905+.025*Math.min(1,Math.abs(p[0])/.15)),p=>1.445-p[1],sleeveEnd,p=>p[2]<.025?1:Math.max(Math.abs(p[0])-(.010+.4*Math.max(0,p[1]-1.375)),(1.375-p[1]))]),.012),'blouse','gabyCloth');
// A relaxed waist and soft vertical folds keep the blouse from reading as body paint.
for(let i=0;i<blouse.position.length;i+=3){const x=blouse.position[i],y=blouse.position[i+1],z=blouse.position[i+2];if(Math.abs(x)<.17&&y<1.23){const f=Math.sin(Math.max(0,Math.min(1,(y-.90)/.33))*Math.PI);blouse.position[i+2]+=Math.sign(z)*(.010*f+.002*Math.sin(x*135)*f);}}
const shirtFront=frontSurface(source('Casual_shirt'));
for(let i=0;i<blouse.position.length;i+=3){const [x,y,z]=blouse.position.slice(i,i+3);if(z>0&&Math.abs(x)<.17&&y>.94&&y<1.39){const h=shirtFront([x,y,0]);if(h){const blend=Math.min(1,(.17-Math.abs(x))/.025,(y-.94)/.03,(1.39-y)/.025);blouse.position[i+2]=z*(1-blend)+(h.point[2]+.005)*blend;}}}
delete blouse.normal;
const trousers=add(clip(source('Casual_jeans'),p=>p[1]-.415),'trousers','gabyPants');
const boots=add(JSON.parse(execFileSync('python',[new URL('boots.py',import.meta.url).pathname],{maxBuffer:16*1024*1024})),'boots','gabyLeather');
const front=frontSurface(blouse),on=(x,y,d=.003)=>{const h=front([x,y,0]);if(!h)throw Error('Missing blouse surface '+x+','+y);return [x,y,h.point[2]+d];};
// Button placket and small dark buttons.
grid('placket','gabyTrim',8,40,(u,v)=>on((u-.5)*.016,.935+v*.423,.002));
for(let i=0;i<6;i++)oval('button_'+i,'gabyButtons',on(.002,.96+i*.067,.006),[.0035,.0035,.002]);
// Neck band and tied ends lie over the blouse instead of floating in front of it.
const neck=add(offset(cut(data.anatomy,[p=>p[1]-1.422,p=>1.447-p[1]]),.014),'neckband','gabyTrim');
const skinFront=frontSurface(data.anatomy),knot=[0,1.419,skinFront([0,1.419,0]).point[2]+.022];oval('tie_knot','gabyTrim',knot,[.016,.018,.012],[[ids.spine01,1]]);
for(const s of [-1,1])grid('tie_tail_'+s,'gabyCloth',10,48,(u,v)=>{const y=1.412-v*(s<0?.235:.17),x=s*(.012+v*.020)+(u-.5)*(.024+v*.018),h=front([x,y,0])||skinFront([x,y,0]);return [x,y,(h?.point[2]??.07)+.017+.005*Math.sin(u*Math.PI*2+v*4)];});
function wristFrame(side){const b=data.bones[ids['wrist_'+side]],axis=vec(b.tail).sub(vec(b.head)).normalize(),u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u).normalize();return {center:vec(b.head),axis,u,v};}
function band(name,side,shift,width,radius,material){const f=wristFrame(side);return grid(name,material,48,6,(u,v)=>f.center.clone().addScaledVector(f.axis,shift+(v-.5)*width).addScaledVector(f.u,radius*Math.cos(u*Math.PI*2)).addScaledVector(f.v,radius*Math.sin(u*Math.PI*2)).toArray(),[[ids['wrist_'+side],1]]);}
for(const side of ['L','R'])band('cuff_'+side,side,-.022,.036,.033,'gabyTrim');
band('watch_strap','L',.007,.015,.027,'gabyWatch');
const wf=wristFrame('L'),watch=wf.center.clone().addScaledVector(wf.axis,.007).addScaledVector(wf.v,.029).toArray();
oval('watch_case','gabySilver',watch,[.012,.012,.005],[[ids.wrist_L,1]]);oval('watch_face','gabyWatch',[watch[0],watch[1],watch[2]+.005],[.009,.009,.002],[[ids.wrist_L,1]]);
// An understated seam follows the front of each tall leather shaft.
const bootFront=frontSurface(boots);
for(const side of [-1,1]){const points=[];for(let i=0;i<=27;i++){const y=.15+i*.010,x=side*(.174-(y-.074)*.08),h=bootFront([x,y,0]);if(h)points.push([x,y,h.point[2]+.001]);}tube('boot_seam_'+side,'gabyStitch',points,.00065);}
fitCuffWeights(boots,source('Casual_jeans'));bootSoleColor(boots);bindBootDetails(boots,meshes.filter(m=>m.name.startsWith('Gaby_boot_')));
for(const m of meshes){if(!m.index.length)throw Error('Empty mesh '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('gaby'))d.wardrobe.push('gaby');d.outfitLabels.gaby='Gaby · tie-neck blouse & tan boots';
for(const [name,parent,color,roughness] of [['gabyCloth','metal','#18191b',.91],['gabyTrim','metal','#121315',.8],['gabyButtons','metal','#262728',.45],['gabyPants','jeans','#242426',.50],['gabyLeather','metal','#ac7444',.62],['gabyStitch','metal','#85512b',.85],['gabyWatch','metal','#17191b',.35],['gabySilver','metal','#777c80',.3]]){d.materialTemplates[name]=parent;d.materialOverrides[name]={color,roughness,metalness:name==='gabySilver'?.7:0,doubleSided:true};}
d.materialOverrides.gabyLeather.vertexColors=true;d.surfaceMaterials??={};d.surfaceMaterials.gabyLeather={normalStrength:.7,heightScale:.00045,maps:{map:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-wardrobe-refinement/leather-color.png',import.meta.url)).toString('base64'),heightMap:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-wardrobe-refinement/leather-height.png',import.meta.url)).toString('base64')}};fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Gaby outfit:',meshes.length,'meshes');
