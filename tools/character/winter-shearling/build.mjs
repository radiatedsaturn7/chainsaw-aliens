import {fitBelt} from './belt-fit.mjs';
import {fillSleeves} from './sleeves.mjs';
import {bindBootDetails,bootSoleColor,fitCuffWeights} from '../boot-details.mjs';
// Photo-fitted shearling coat and narrow winter boots.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Shearling_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Shearling_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import {shortsFray} from '../../../src/ui/characterStudio/denim-fray.js';
const coat=add(source('Winter_jacket'),'coat','shearlingSuede');delete coat.color;
add(source('Winter_body'),'body','skin');add(source('Winter_sweater'),'sweater','shearlingKnit');
for(let i=0;i<3;i++)add(source('Winter_scarf_wrap_'+i),'scarf_'+i,'shearlingKnit');
const collar=add(source('Winter_fur_collar'),'fur_collar','shearlingFur');
for(let i=0;i<collar.position.length;i+=3){collar.position[i]*=.70;collar.position[i+1]=1.385+(collar.position[i+1]-1.385)*.80+.055;collar.position[i+2]=.02+(collar.position[i+2]-.02)*.70;}delete collar.normal;
add(clip(source('Casual_jeans'),p=>p[1]-.405),'trousers','shearlingPants');
const socks=add(offset(cut(data.anatomy,[p=>p[1]-.415,p=>.455-p[1]]),.003),'socks','shearlingKnit');
const boots=add(JSON.parse(execFileSync('python',[new URL('boots.py',import.meta.url).pathname],{maxBuffer:16*1024*1024})),'boots','shearlingLeather');
const front=frontSurface(coat),shirt=frontSurface(source('Casual_shirt'));
const frontZ=(x,y)=>Math.max(front([x,y,0])?.point[2]??.13,front([-.085,y,0])?.point[2]??.13,front([.085,y,0])?.point[2]??.13,(shirt([x,y,0])?.point[2]??.13)+.015);
// Close the expedition coat's opening with an overlapping zipped suede front.
const panel=grid('front_panel','shearlingSuede',24,64,(u,v)=>{const y=.864+v*.467,x=(u-.5)*.17;return [x,y,frontZ(x,y)+.005];});
const on=(x,y,d=.012)=>[x,y,frontZ(x,y)+d];
tube('zipper','shearlingMetal',Array.from({length:50},(_,i)=>on(0,.87+i*.009)),.002);
oval('zip_pull','shearlingMetal',on(0,1.30,.019),[.005,.011,.002]);
const closed={position:[...coat.position,...panel.position],index:[...coat.index,...panel.index.map(i=>i+coat.position.length/3)]},coatRadial=radialSurface(closed,0,{outermost:false}),shirtRadial=radialSurface(source('Casual_shirt')),hipsRadial=radialSurface(source('Casual_jeans')),radial=(a,y)=>{const h=coatRadial(a,y);if(h)return h;const f=(y>.92?shirtRadial(a,y):hipsRadial(a,y));if(f)return {point:[f.point[0]+Math.sin(a)*.025,y,f.point[2]+Math.cos(a)*.025]};return {point:[Math.sin(a)*.19,y,Math.cos(a)*.16]};};
grid('belt','shearlingBelt',96,6,(u,v)=>{const a=u*Math.PI*2,y=1.045+v*.036,h=radial(a,y)||radial(a+.15,y);return [h.point[0]+Math.sin(a)*.012,y,h.point[2]+Math.cos(a)*.012];});
const buckle=on(0,1.063,.028);tube('belt_buckle','shearlingMetal',[[-.023,1.047,buckle[2]],[.023,1.047,buckle[2]],[.023,1.079,buckle[2]],[-.023,1.079,buckle[2]]],.003,undefined,true);
for(const s of [-1,1]){
 grid('pocket_'+s,'shearlingSuede',16,16,(u,v)=>{const x=s*(.10+(u-.5)*.075),y=.913+v*.095;return on(x,y,.015+.006*Math.sin(u*Math.PI)*Math.sin(v*Math.PI));});
 grid('flap_'+s,'shearlingSuede',16,6,(u,v)=>{const x=s*(.10+(u-.5)*.080),y=1.008-v*(.022+.012*(1-Math.abs(u-.5)*2));return on(x,y,.025);});
 oval('pocket_button_'+s,'shearlingBelt',on(s*.10,.985,.032),[.007,.007,.003]);
 tube('panel_seam_'+s,'shearlingStitch',Array.from({length:30},(_,i)=>on(s*.075,1.09+i*.008,.010)),.0009);
}
// Sculpted short-pile trim follows the actual coat hem, with deterministic tufts.
grid('fur_hem','shearlingFur',192,16,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI*2,h=radial(a,.88)||radial(a+.10,.88),r=.013+.005*Math.max(0,Math.sin(a*61+b*7)*Math.cos(a*29-b*11));return [h.point[0]+Math.sin(a)*r*Math.cos(b),.873+r*Math.sin(b),h.point[2]+Math.cos(a)*r*Math.cos(b)];});
for(const side of [-1,1])for(const y of [.14,.39]){const p=boots.position;const samples=[];for(let i=0;i<p.length;i+=3)if(p[i]*side>0&&Math.abs(p[i+1]-y)<.025)samples.push(p.slice(i,i+3));const cx=samples.reduce((s,p)=>s+p[0],0)/samples.length,cz=samples.reduce((s,p)=>s+p[2],0)/samples.length,rx=Math.max(...samples.map(p=>Math.abs(p[0]-cx)))+.002,rz=Math.max(...samples.map(p=>Math.abs(p[2]-cz)))+.002;grid('boot_strap_'+side+'_'+y,'shearlingBelt',64,4,(u,v)=>[cx+Math.sin(u*Math.PI*2)*rx,y+(v-.5)*.018,cz+Math.cos(u*Math.PI*2)*rz],[[ids['lowerleg02_'+(side>0?'L':'R')],1]]);}
// Fit to the existing corset silhouette with lining clearance. Move trim by the
// same radial displacement as the coat, preserving pockets and the belt relief.
const fitCoatRadial=radialSurface(closed,0,{outermost:false});
const corset=radialSurface(source('Classic_vest')),hipFit=radialSurface(source('Casual_jeans'));
for(const m of meshes.filter(m=>/^Shearling_(coat|front_panel|zipper|zip_pull|belt|pocket|flap|panel_seam|fur_hem)/.test(m.name))){
 for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3);if(y<.84||y>1.42||Math.abs(x)>.235)continue;
 const a=Math.atan2(x,z),r=Math.hypot(x,z),ref=fitCoatRadial(a,y),h=(y>.98?corset:hipFit)(a,y);if(!ref||!h||r<.001)continue;
 const target=h.distance+(y>.98?.012:.020),delta=target-ref.distance;
 const fade=Math.max(0,Math.min(1,(1.42-y)/.075,y<1.23?1:(.235-Math.abs(x))/.035));
 const next=r+delta*fade*.90;m.position[i]*=next/r;m.position[i+2]*=next/r;
 }delete m.normal;
}
fillSleeves(coat,data.bones);
fitBelt(meshes);
fitCuffWeights(boots,source('Casual_jeans'));bootSoleColor(boots);bindBootDetails(boots,meshes.filter(m=>m.name.startsWith('Shearling_boot_')));
for(const m of meshes){if(!m.index.length)throw Error('Empty mesh '+m.name);for(const k of ['position','normal','uv','skinWeight'])if(m[k])m[k]=m[k].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('winter2'))d.wardrobe.push('winter2');d.outfitLabels.winter2='Winter · shearling coat';for(const [n,c,r]of [['shearlingSuede','#b9b2a6',.95],['shearlingFur','#dedbd4',1],['shearlingKnit','#48494a',1],['shearlingPants','#342e2b',.83],['shearlingLeather','#756252',.8],['shearlingBelt','#403831',.75],['shearlingMetal','#77736a',.4],['shearlingStitch','#898072',1]]){d.materialTemplates[n]='metal';d.materialOverrides[n]={color:c,roughness:r,metalness:n==='shearlingMetal'?.5:0,doubleSided:true};}d.materialOverrides.shearlingLeather.vertexColors=true;d.surfaceMaterials??={};d.surfaceMaterials.shearlingLeather={normalStrength:.7,heightScale:.00045,maps:{map:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-wardrobe-refinement/leather-color.png',import.meta.url)).toString('base64'),heightMap:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-wardrobe-refinement/leather-height.png',import.meta.url)).toString('base64')}};fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built shearling:',meshes.length,'meshes');
