import {completeSkirtCoverage} from '../../../src/ui/characterStudio/dress-coverage.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../../src/ui/characterStudio/skirt-surface.js';
// Fit the green and white reference cheer uniform to Cait's unchanged anatomy.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Cheer_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Cheer_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

function trim(m,fields,name,material='cheerGreen'){const n=offset(cut(m,fields),.0008);delete n.normal;return add(n,name,material);}
const body=add(source('Casual_body'),'body','skin');
add(cut(data.anatomy,[p=>.81-p[1],p=>p[1]-.32]),'legs','skin');
const neck=p=>1.445-p[1],arm=p=>Math.min(.185,.058+(1.445-p[1])*.57)-Math.abs(p[0]);
const top=add(offset(cut(data.anatomy,[p=>p[1]-1.135,neck,arm]),.008),'top','cheerWhite');
trim(top,[p=>p[1]-1.363],'yoke');
trim(top,[p=>.005-arm(p)],'arm_binding');
trim(top,[p=>p[1]-1.435],'neck_binding');
trim(top,[p=>1.142-p[1]],'crop_binding');
trim(top,[p=>p[2]-.035,p=>p[1]-(1.158+p[0]*.18),p=>(1.190+p[0]*.18)-p[1]],'diagonal');
const front=frontSurface(top);
const logo=grid('logo','cheerLogo',32,24,(u,v)=>{const x=(u-.5)*.205,y=1.205+v*.142,h=front([x,y,0]);if(!h)throw Error('Missing chest surface');return [x,y,h.point[2]+.0018];});
// Opaque fitted undershorts under a genuinely pleated skirt.
add(cut(source('Casual_jeans'),[p=>p[1]-.765,p=>.944-p[1]]),'shorts','cheerGreen');
const jeans=source('Casual_jeans');
const rings=[];for(let row=0;row<=32;row++){const y=.975-row/32*.230,pts=[];for(let i=0;i<jeans.position.length;i+=3)if(Math.abs(jeans.position[i+1]-y)<.018)pts.push(jeans.position.slice(i,i+3));const lo=Math.min(...pts.map(p=>p[2])),hi=Math.max(...pts.map(p=>p[2]));rings.push({y,rx:Math.max(...pts.map(p=>Math.abs(p[0]))),cz:(hi+lo)/2,rz:(hi-lo)/2});}
const waistSurface=radialSurface(data.anatomy,.03,{outermost:false});
const skirt=grid('skirt','cheerGreen',192,32,(u,v)=>{const a=u*Math.PI*2,r=rings[Math.round(v*32)],pleat=(Math.abs(((u*16)%1)-.5)*2-.5)*.015*v,flare=v*.037;const rounded=q=>Math.sign(q)*Math.pow(Math.abs(q),.85);const p=[rounded(Math.sin(a))*(r.rx+.009+flare+pleat),r.y,r.cz+rounded(Math.cos(a))*(r.rz+.012+flare+pleat)],blend=Math.max(0,Math.min(1,(.35-v)/.23)),h=waistSurface(a,r.y);if(blend&&h){p[0]=p[0]*(1-blend)+(h.point[0]+h.normal[0]*.0035)*blend;p[2]=p[2]*(1-blend)+(h.point[2]+h.normal[2]*.0035)*blend;}return p;});
smoothSkirtRows(skirt,192,32,{startRow:4});
smoothSkirtWeights(skirt,192,32,{startRow:4});
// Reduce rear/side flare modestly while keeping the fitted waistband and hem height.
// Generate stripes and lining from this adjusted surface so they stay attached.
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
for(let i=0;i<skirt.position.length;i+=3){const y=skirt.position[i+1],z=skirt.position[i+2];skirt.position[i]*=1-.065*ease((.10-z)/.10)*ease((.94-y)/.17);}
// The stripe strips use the same pleated surface and skinning as the skirt.
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(skirt.position,3));geo.setIndex(skirt.index);geo.computeVertexNormals();skirt.normal=Array.from(geo.attributes.normal.array);
trim(skirt,[p=>p[1]-.768,p=>.785-p[1]],'hem_stripe','cheerWhite');trim(skirt,[p=>p[1]-.795,p=>.801-p[1]],'hem_pinstripe','cheerWhite');
for(const [i,y]of [.955,.968].entries())trim(skirt,[p=>p[1]-y,p=>y+.005-p[1]],'waist_stripe_'+i,'cheerWhite');
const socks=add(offset(cut(data.anatomy,[p=>.335-p[1],p=>p[1]-.085]),.004),'socks','cheerWhite');
for(let i=0;i<socks.position.length;i+=3){const y=socks.position[i+1],d=.003*(.5+.5*Math.sin(y*170))*Math.max(0,Math.min(1,(.29-y)/.10));socks.position[i]+=socks.normal[i]*d;socks.position[i+2]+=socks.normal[i+2]*d;}
for(const [i,y]of [.292,.317].entries())trim(socks,[p=>p[1]-y,p=>y+.012-p[1]],'sock_stripe_'+i);delete socks.normal;
const shoes=add(source('Casual_shoes'),'shoes','cheerWhite');
for(let i=0;i<shoes.position.length;i+=3)if(shoes.position[i+1]>.09)shoes.position[i+1]=.09+(shoes.position[i+1]-.09)*.35;
for(let j=0;j<2;j++)trim(shoes,[p=>p[1]-.025,p=>.075-p[1],p=>p[2]-(.065+j*.030)-p[1]*.3,p=>(.080+j*.030)+p[1]*.3-p[2]],'shoe_stripe_'+j);
for(const side of ['L','R']){const b=data.bones[ids['wrist_'+side]],axis=vec(b.tail).sub(vec(b.head)).normalize(),u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u).normalize();
 const band=(name,shift,width,r,material)=>grid(name,material,48,8,(a,t)=>vec(b.head).addScaledVector(axis,shift+(t-.5)*width).addScaledVector(u,r*Math.cos(a*Math.PI*2)).addScaledVector(v,r*Math.sin(a*Math.PI*2)).toArray(),[[ids['wrist_'+side],1]]);
 band('wrist_'+side,-.012,.047,.029,'cheerGreen');for(const [i,d]of [-.029,.005].entries())band('wrist_stripe_'+side+i,d,.004,.0298,'cheerWhite');
}
for(const m of meshes){if(!m.index.length)throw Error('Empty '+m.name);if(!m.position.every(Number.isFinite))throw Error('Invalid position '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
completeSkirtCoverage(meshes,data.anatomy,source('Casual_jeans'));
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('cheer'))d.wardrobe.push('cheer');d.outfitLabels.cheer='Cheerleader · green & white';
for(const [name,color]of [['cheerGreen','#126136'],['cheerWhite','#f5f4ec'],['cheerLogo','#ffffff']]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness:.86,metalness:0,doubleSided:true};}
d.textureOverrides??={};d.textureOverrides.cheerLogo='data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-cheer/chest-logo.png',import.meta.url)).toString('base64');
fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built cheer uniform:',meshes.length,'meshes');
