// Reference-fitted leather/denim wardrobe, using Cait's original anatomy and rig.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {shortsFray} from '../../../src/ui/characterStudio/denim-fray.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import {frontSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Julia_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Julia_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
function binding(m,fields,name,material='juliaOlive'){return add(offset(cut(m,fields),.001),name,material);}
const casual=casualTwoMeshes({...data,meshes:data.meshes.filter(m=>['Casual_shirt','Casual_jeans'].includes(m.name))},{skirtHem:.72,skirtBoots:false},true);
const top=add(clip(casual.find(m=>m.name==='Casual_tank_top'),p=>p[1]-1.155),'cropped_top','juliaLeather');
binding(top,[p=>1.18-p[1]],'underbust_band');
const neckline=([x,y,z])=>(z>0?1.323:1.365)+.10*(Math.abs(x)/.073)**2-y;
binding(top,[p=>.006-neckline(p)],'neck_binding');
const skirt=add(clip(casual.find(m=>m.name==='Casual_denim_skirt'),()=>1),'denim_skirt','juliaDenim');
add(shortsFray(skirt,.72),'skirt_fray','denimFray');
add(source('Casual_body'),'body','skin');
add(clip(data.anatomy,p=>Math.min(.735-p[1],p[1]-.47)),'exposed_legs','skin');
const sockEdge=([x,y,z])=>{const side=x>0?'L':'R',foot=data.bones[ids['foot_'+side]].head,leg=data.bones[ids['lowerleg02_'+side]].head,t=(y-foot[1])/(leg[1]-foot[1]),a=Math.atan2(x-(foot[0]+t*(leg[0]-foot[0])),z-(foot[2]+t*(leg[2]-foot[2])));return y-(.445-.058*Math.max(0,Math.cos(a))**6-.007);};
const socks=add(offset(cut(data.anatomy,[p=>.485-p[1],sockEdge]),.003),'socks','juliaKnit');
// Subtle ribbed knit is carried in vertex colors, preserved in GLB export.
socks.color=[];for(let i=0;i<socks.position.length;i+=3){const [x,y,z]=socks.position.slice(i,i+3),a=Math.atan2(x-Math.sign(x)*.148,z-.037),v=.62+.10*Math.cos(a*48)+.025*Math.sin(y*380);socks.color.push(v,v,v,1);}
const boots=add(JSON.parse(execFileSync('python',[new URL('boots.py',import.meta.url).pathname],{maxBuffer:16*1024*1024})),'boots','juliaBootLeather');
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}
const topFront=frontSurface(top),skinFront=frontSurface(data.anatomy),skirtFront=frontSurface(skirt),on=(query,x,y,d=.003)=>{const h=query([x,y,0]);if(!h)throw Error('Attachment misses surface: '+x+','+y);return [x,y,h.point[2]+d];};
// Short center lacing, eyelets and stitched panels follow the actual top surface.
for(let j=0;j<3;j++){const y=1.305-j*.026;for(const side of [-1,1]){const p=on(topFront,side*.019,y);oval('eyelet_'+side+'_'+j,'juliaMetal',p,[.003,.003,.0015]);}if(j<2)for(const side of [-1,1])tube('lace_'+side+'_'+j,'juliaCord',[on(topFront,side*.019,y,.005),on(topFront,0,y-.012,.006),on(topFront,-side*.019,y-.026,.005)],.0015);}
for(const side of [-1,1]){const points=[];for(let j=0;j<=20;j++){const y=1.18+j*.006,x=side*(.075+.01*Math.sin(j/20*Math.PI));const h=topFront([x,y,0]);if(h)points.push(on(topFront,x,y,.0018));}tube('top_panel_'+side,'juliaStitch',points,.0007);}
// Belt sits directly on the skirt waistband, with a silver/turquoise medallion.
const radial=radialSurface(skirt);
grid('belt','juliaBelt',96,4,(u,v)=>{const a=u*Math.PI*2,y=.906+v*.025,h=radial(a,y);if(!h)throw Error('Belt attachment missing');return [h.point[0]+Math.sin(a)*.004,y,h.point[2]+Math.cos(a)*.004];});
const buckle=on(skirtFront,0,.919,.015);oval('belt_medallion','juliaMetal',buckle,[.026,.021,.005]);oval('belt_turquoise','juliaTurquoise',[buckle[0],buckle[1],buckle[2]+.006],[.007,.009,.003]);
for(let j=0;j<24;j++){const a=j/24*Math.PI*2;tube('buckle_engraving_'+j,'juliaStitch',[[Math.cos(a)*.011,.919+Math.sin(a)*.010,buckle[2]+.004],[Math.cos(a)*.022,.919+Math.sin(a)*.018,buckle[2]+.004]],.00065);}
for(const a of [-1.2,-.65,.65,1.2,2.5,-2.5]){const pts=[];for(let j=0;j<5;j++){const y=.901+j*.007,h=radial(a,y);pts.push([h.point[0]+Math.sin(a)*.007,y,h.point[2]+Math.cos(a)*.007]);}tube('belt_loop_'+a,'juliaDenim',pts,.004);}
// Necklace drops from the nape to a turquoise stone above the neckline.
const neckPoints=[];for(let j=0;j<48;j++){const a=j/48*Math.PI*2,front=Math.max(0,Math.cos(a));const p=[.066*Math.sin(a),1.444-.096*front,.02+.075*Math.cos(a)+.035*front],h=front>0?skinFront(p):null;if(h)p[2]=h.point[2]+.005;neckPoints.push(p);}
tube('necklace_cord','juliaCord',neckPoints,.0018,[[ids.spine01,1]],true);
const pendant=on(skinFront,0,1.343,.009);oval('pendant_setting','juliaMetal',pendant,[.019,.025,.004],[[ids.spine01,1]]);oval('pendant_turquoise','juliaTurquoise',[pendant[0],pendant[1]+.004,pendant[2]+.006],[.010,.014,.004],[[ids.spine01,1]]);
for(let j=0;j<8;j++){const a=j/8*Math.PI*2;tube('pendant_rays_'+j,'juliaMetal',[[Math.cos(a)*.014,1.343+Math.sin(a)*.02,pendant[2]],[Math.cos(a)*.026,1.343+Math.sin(a)*.032,pendant[2]-.001]],.0014,[[ids.spine01,1]]);}
// One fingerless glove, matching the reference's right hand.
const wrist=vec(data.bones[ids.wrist_R].head),handAxis=vec(data.bones[ids['finger3-1_R']].head).sub(wrist).normalize(),along=p=>vec(p).sub(wrist).dot(handAxis);
add(offset(cut(data.anatomy,[p=>-.4-p[0],p=>along(p)+.008,p=>.085-along(p)]),.003),'fingerless_glove','juliaLeather');
function armFrame(side,upper=false){const b=data.bones[ids[(upper?'upperarm02_':'wrist_')+side]],axis=vec(b.tail).sub(vec(b.head)).normalize(),u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u).normalize();return {center:vec(b.head),axis,u,v};}
function armBand(name,side,width,radius,material,upper=false,shift=0){const f=armFrame(side,upper),fixed=[[ids[(upper?'upperarm02_':'wrist_')+side],1]];return grid(name,material,64,4,(u,t)=>f.center.clone().addScaledVector(f.axis,shift+(t-.5)*width).addScaledVector(f.u,radius*Math.cos(u*Math.PI*2)).addScaledVector(f.v,radius*Math.sin(u*Math.PI*2)).toArray(),fixed);}
const band=armBand('upper_armband','R',.043,.044,'juliaCord',true,.022);band.color=[];for(let i=0;i<band.uv.length;i+=2){const u=band.uv[i],v=band.uv[i+1],diamond=Math.abs((u*8%1)-.5)*2+Math.abs(v-.5)*2;const c=diamond<.75||v<.08||v>.92?.85:.05;band.color.push(c,c,c,1);}band.material='juliaPattern';
armBand('right_wrist_wrap','R',.035,.028,'juliaBelt',false,-.018);
for(let j=0;j<3;j++)armBand('left_bracelet_'+j,'L',.006,.026,j===1?'juliaTurquoise':'juliaBelt',false,-.015+j*.011);
// Western boot scroll stitching and tassels follow the boot's own front profile.
const bootFront=frontSurface(boots);
for(const side of [-1,1]){
 const leg=data.bones[ids['lowerleg02_'+(side>0?'L':'R')]].head,foot=data.bones[ids['foot_'+(side>0?'L':'R')]].head,cx=y=>foot[0]+(y-foot[1])/(leg[1]-foot[1])*(leg[0]-foot[0]);
 for(const sign of [-1,1]){const pts=[];for(let j=0;j<=36;j++){const t=j/36,y=.17+t*.205,x=cx(y)+sign*(.012+.024*Math.sin(t*Math.PI*2));const h=bootFront([x,y,0]);if(h)pts.push([x,y,h.point[2]+.0018]);}tube('boot_scroll_'+side+'_'+sign,'juliaStitch',pts,.0015);}
 for(let j=0;j<5;j++){const y=.42-j*.003,x=cx(y)+side*(.060+j*.0015),z=.018+j*.007;tube('boot_fringe_'+side+'_'+j,'juliaBelt',[[x,y,z],[x+side*.005,y-.06-j*.002,z+.003]],.0018,[[ids['lowerleg02_'+(side>0?'L':'R')],1]]);}
}
for(const m of meshes){if(!m.index.length)throw Error('Empty mesh '+m.name);for(const key of ['position','normal','uv','skinWeight','color'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const file=new URL(path,root),d=JSON.parse(fs.readFileSync(file));if(!d.wardrobe.includes('julia'))d.wardrobe.push('julia');d.outfitLabels.julia='Julia · cropped leather & denim';
 for(const [name,parent,color,roughness] of [['juliaLeather','bracerleather','#e4c7a0',.7],['juliaBootLeather','bracerleather','#c8a47f',.65],['juliaBelt','bracerleather','#997551',.7],['juliaDenim','jeans','#aeb7ba',.95],['juliaOlive','metal','#555e4b',.9],['juliaKnit','metal','#ffffff',1],['juliaCord','metal','#312a24',.9],['juliaPattern','metal','#ffffff',.9],['juliaMetal','metal','#99958a',.5],['juliaTurquoise','metal','#289caa',.3],['juliaStitch','metal','#8b7152',.85]]){d.materialTemplates[name]=parent;d.materialOverrides[name]={color,roughness,metalness:name==='juliaMetal'?.65:0,doubleSided:true};}d.materialOverrides.juliaKnit.vertexColors=true;d.materialOverrides.juliaPattern.vertexColors=true;
 fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n');}
console.log('Built Julia outfit:',meshes.length,'meshes');
