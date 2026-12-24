// Photo-fitted fringed vest, denim shorts and western boots.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Cowgirl_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Cowgirl_'+name;m.material=material;meshes.push(m);return m;}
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
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{shortsHem:.755});
add(source('Casual_body'),'body','skin');
const vest=add(clip(casual.find(m=>m.name==='Casual_tank_top'),p=>p[1]-1.055),'vest','cowgirlTan');
const shorts=add(casual.find(m=>m.name==='Casual_denim_shorts'),'shorts','jeans');
add(shortsFray(shorts,.755),'shorts_fray','denimFray');
add(cut(data.anatomy,[p=>.775-p[1],p=>p[1]-.395]),'legs','skin');
const boots=add(JSON.parse(execFileSync('python',[new URL('boots.py',import.meta.url).pathname],{maxBuffer:16*1024*1024})),'boots','cowgirlBoot');
boots.color=[];for(let i=0;i<boots.position.length;i+=3){const y=boots.position[i+1],c=new T.Color(y>.155?'#253447':'#a0754e');boots.color.push(...c.toArray(),1);}
const front=frontSurface(vest),skin=frontSurface(data.anatomy),on=(x,y,d=.004)=>{const h=front([x,y,0])||skin([x,y,0]);return [x,y,h.point[2]+d];};
for(let i=0;i<5;i++)oval('button_'+i,'cowgirlSilver',on(0,1.085+i*.047,.009),[.0045,.0045,.002]);
oval('vest_knot','cowgirlTan',on(0,1.06,.012),[.018,.013,.013]);
for(const s of [-1,1]){
 grid('tie_'+s,'cowgirlTan',10,16,(u,v)=>{const x=s*(.008+v*.03)+(u-.5)*.018*(1-v*.8),y=1.06-v*.05;return on(x,y,.013);});
 grid('collar_'+s,'cowgirlTan',12,12,(u,v)=>{const x=s*(.035+u*.073),y=1.385-v*(.040+.025*u);return on(x,y,.010+v*.008);});
 grid('yoke_'+s,'cowgirlDark',16,12,(u,v)=>{const x=s*(.040+u*.080),y=1.335-v*(.02+.028*Math.sin(u*Math.PI));return on(x,y,.006);});
 for(let j=0;j<10;j++){const x=s*(.042+j*.008),y=1.315-.022*Math.sin(j/9*Math.PI),points=Array.from({length:7},(_,k)=>on(x+s*.002*Math.sin(k),y-k*.009,.009+k*.0006));tube('fringe_'+s+'_'+j,'cowgirlCream',points,.0018);oval('fringe_bead_'+s+'_'+j,'cowgirlTan',points[5],[.0025,.004,.0025]);}
}
// Red bandana around the neck with a front triangular fold.
grid('bandana_wrap','cowgirlRed',80,8,(u,v)=>{const a=u*Math.PI*2;return [.068*Math.sin(a),1.425-v*.028-.025*Math.max(0,Math.cos(a)),.02+.072*Math.cos(a)];},[[ids.spine01,1]]);
grid('bandana_point','cowgirlRed',16,18,(u,v)=>{const x=(u-.5)*.11*(1-v),y=1.405-v*.065;const h=skin([x,y,0]);return [x,y,(h?.point[2]??.10)+.011];},[[ids.spine01,1]]);
const waist=radialSurface(shorts);
grid('belt','cowgirlDark',96,5,(u,v)=>{const a=u*Math.PI*2,y=.905+v*.022,h=waist(a,y)||waist(a,.905)||waist(a+.001,.90);return [h.point[0]+Math.sin(a)*.006,y,h.point[2]+Math.cos(a)*.006];});
const shortsFront=frontSurface(shorts),b=shortsFront([0,.919,0]).point;
oval('buckle','cowgirlSilver',[0,.919,b[2]+.016],[.027,.020,.005]);oval('buckle_turquoise','cowgirlTurquoise',[0,.917,b[2]+.022],[.006,.007,.003]);
for(const side of ['R','L']){const wrist=vec(data.bones[ids['wrist_'+side]].head),axis=vec(data.bones[ids['finger3-1_'+side]].head).sub(wrist).normalize(),sign=side==='L'?1:-1,along=p=>vec(p).sub(wrist).dot(axis);add(offset(cut(data.anatomy,[p=>sign*p[0]-.40,p=>along(p)+.014,p=>.081-along(p)]),.0025),'glove_'+side,'cowgirlDark');}
// Empty leather hip holster and thigh strap, following the reference accessories.
const thigh=data.bones[ids.upperleg02_R],cx=thigh.head[0];
grid('thigh_strap','cowgirlDark',64,5,(u,v)=>[cx+.075*Math.sin(u*Math.PI*2),.705+v*.018,.015+.077*Math.cos(u*Math.PI*2)],[[ids.upperleg02_R,1]]);
grid('holster','cowgirlDark',40,12,(u,v)=>[-.205+.024*Math.sin(u*Math.PI*2),.69+v*.16,.025+.035*Math.cos(u*Math.PI*2)],[[ids.upperleg02_R,1]]);
const bf=frontSurface(boots);
for(const side of [-1,1])for(const s of [-1,1]){const points=[];for(let i=0;i<=36;i++){const t=i/36,y=.18+t*.20,x=side*(.174-(y-.074)*.08)+s*(.008+.015*Math.sin(t*Math.PI*2)),h=bf([x,y,0]);if(h)points.push([x,y,h.point[2]+.002]);}tube('boot_embroidery_'+side+'_'+s,'cowgirlCream',points,.0013);}
for(const m of meshes){if(!m.index.length)throw Error('Empty mesh '+m.name);for(const k of ['position','normal','uv','skinWeight','color'])if(m[k])m[k]=m[k].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('cowgirl'))d.wardrobe.push('cowgirl');d.outfitLabels.cowgirl='Cowgirl · fringed vest & denim shorts';for(const [n,c,r]of [['cowgirlTan','#a47743',.83],['cowgirlCream','#d3c3a2',.9],['cowgirlDark','#252324',.7],['cowgirlRed','#873b40',.95],['cowgirlBoot','#ffffff',.67],['cowgirlSilver','#9c9689',.4],['cowgirlTurquoise','#319c94',.4]]){d.materialTemplates[n]='metal';d.materialOverrides[n]={color:c,roughness:r,metalness:n==='cowgirlSilver'?.6:0,doubleSided:true};}d.materialOverrides.cowgirlBoot.vertexColors=true;fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built cowgirl:',meshes.length,'meshes');
