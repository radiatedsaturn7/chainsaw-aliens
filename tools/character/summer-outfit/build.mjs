import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
// Pink and black varsity jacket, camo tank, denim shorts and pink sneakers.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {clipGarment as clip,casualTwoMeshes} from '../../../src/ui/characterStudio/casual-two.js';
import {frontSurface,topSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url),file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Summer_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name)),meshes=[],ids=Object.fromEntries(data.bones.map((b,i)=>[b.name,i])),vec=p=>new T.Vector3(...p);
function add(m,name,material){m.name='Summer_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function cut(m,fields){return fields.reduce((m,f)=>clip(m,f),m);}
const buckets=new Map();for(let i=0;i<data.anatomy.position.length;i+=3){const p=data.anatomy.position.slice(i,i+3),key=p.map(v=>Math.floor(v/.06)).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i/3);}
function weights(p){const cell=p.map(v=>Math.floor(v/.06)),near=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)near.push(...(buckets.get([cell[0]+x,cell[1]+y,cell[2]+z].join(','))||[]));near.sort((a,b)=>aDist(a)-aDist(b));function aDist(i){return p.reduce((s,v,k)=>s+(v-data.anatomy.position[i*3+k])**2,0);}
 const out=new Map();for(const i of near.slice(0,4)){const f=1/Math.max(1e-6,aDist(i));for(let k=0;k<4;k++){const b=data.anatomy.skinIndex[i*4+k];out.set(b,(out.get(b)||0)+f*data.anatomy.skinWeight[i*4+k]);}}return out.size?[...out]:[[ids.spine02,1]];}
function grid(name,material,cols,rows,point,fixed){const m=add({position:[],uv:[],index:[],skinIndex:[],skinWeight:[]},name,material);for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);m.position.push(...p);m.uv.push(c/cols,r/rows);const w=(fixed||weights(p)).slice().sort((a,b)=>b[1]-a[1]).slice(0,4),total=w.reduce((s,p)=>s+p[1],0);while(w.length<4)w.push([0,0]);m.skinIndex.push(...w.map(p=>p[0]));m.skinWeight.push(...w.map(p=>p[1]/total));if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}}return m;}
function tube(name,material,points,radius=.0015,fixed,closed=false){const curve=new T.CatmullRomCurve3(points.map(vec),closed),steps=Math.max(12,points.length*4),frames=curve.computeFrenetFrames(steps,closed);return grid(name,material,8,steps,(u,t)=>{const i=Math.round(t*steps);return curve.getPointAt(t).addScaledVector(frames.normals[i],radius*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],radius*Math.sin(u*Math.PI*2)).toArray();},fixed);}
function oval(name,material,center,radii,fixed){return grid(name,material,24,12,(u,v)=>[center[0]+radii[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),center[1]+radii[1]*Math.cos(v*Math.PI),center[2]+radii[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],fixed);}

const body=add(source('Casual_body'),'body','skin');
const casual=casualTwoMeshes({...data,meshes:[source('Casual_shirt'),source('Casual_jeans')]},{shortsHem:.755,frayedHem:false});
const tank=add(cut(casual.find(m=>m.name==='Casual_tank_top'),[p=>p[1]-.945]),'tank','summerCream');
// Keep the existing shirt's drape, with a lower scoop and a tucked hem.
const neckline=p=>(p[2]>0?1.285:1.365)+.14*(Math.abs(p[0])/.09)**2-p[1];
const shaped=cut(tank,[neckline]);Object.assign(tank,shaped);tank.name='Summer_tank';tank.material='summerCream';
const waist=radialSurface(data.anatomy,.03,{outermost:false});for(let i=0;i<tank.position.length;i+=3){const [x,y,z]=tank.position.slice(i,i+3);if(y>=1.01)continue;const h=waist(Math.atan2(x,z-.03),y),t=Math.min(1,(1.01-y)/.06);if(h)for(const k of [0,2])tank.position[i+k]=tank.position[i+k]*(1-t)+(h.point[k]+h.normal[k]*.005)*t;}
const front=frontSurface(tank),on=(x,y,d=.002)=>{const h=front([x,y,0]);if(!h)throw Error('Missing summer tank surface');return [x,y,h.point[2]+d];};
tank.uv=[];for(let i=0;i<tank.position.length;i+=3){const [x,y,z]=tank.position.slice(i,i+3);tank.uv.push(Math.atan2(x,z-.025)/(2*Math.PI)+.5,y*.6);}
function trim(m,fields,name,material,d=.0015){const part=offset(cut(structuredClone(m),fields),d);delete part.normal;return add(part,name,material);}
trim(tank,[neckline,p=>.009-neckline(p)],'neck_binding','summerCream');
grid('button_placket','summerCream',6,44,(u,v)=>on((u-.5)*.017,.950+v*.330,.002));
for(let i=0;i<5;i++){const y=.965+i*.072;oval('button_'+i,'summerButton',on(0,y,.005),[.005,.006,.002]);for(const x of [-.0015,.0015])oval('button_hole_'+i+'_'+x,'summerDark',on(x,y,.007),[.0005,.001,.0005]);}
const shorts=add(casual.find(m=>m.name==='Casual_denim_shorts'),'shorts','summerOlive');
for(let i=0;i<shorts.position.length;i+=3)if(shorts.position[i+1]>.91)shorts.position[i+1]+=.018*Math.min(1,(shorts.position[i+1]-.91)/.025);
// A small cloth allowance and rolled cuffs, retaining separate leg geometry.
for(let i=0;i<shorts.position.length;i+=3){const [x,y,z]=shorts.position.slice(i,i+3),f=Math.max(0,Math.min(1,(.92-y)/.10));shorts.position[i]+=Math.sign(x)*.006*f;shorts.position[i+2]+=(z>.025?1:-1)*.005*f;}
trim(shorts,[p=>.782-p[1]],'rolled_cuffs','summerCuff',.0025);
trim(shorts,[p=>p[1]-.906],'waistband','summerCuff',.002);
const sf=frontSurface(shorts),son=(x,y,d=.003)=>{const h=sf([x,y,0]);return [x,y,(h?.point[2]??.1)+d];};
for(const y of [.914,.926])tube('waist_stitch_'+y,'summerOlive',Array.from({length:25},(_,i)=>son(-.12+i*.01,y,.005)),.001);
for(const side of [-1,1]){
 tube('drawstring_loop_'+side,'summerCord',[son(0,.912,.009),son(side*.025,.906,.011),son(side*.035,.885,.012),son(side*.012,.881,.013),son(0,.909,.012)],.0023);
 tube('drawstring_tail_'+side,'summerCord',[son(side*.003,.905,.011),son(side*.010,.870,.013),son(side*.015,.837,.011)],.002);
 tube('pocket_binding_'+side,'summerCuff',Array.from({length:18},(_,i)=>son(side*(.105+i*.0025),.896-i*.004,.004)),.002);
}
add(cut(data.anatomy,[p=>.790-p[1],p=>p[1]-.018]),'legs_feet','skin');
// Low leather slide sandals. The straps project to Cait's own feet.
const footTop=topSurface(cut(data.anatomy,[p=>.11-p[1]]));
for(const side of [-1,1]){
 const fixed=[[ids['foot_'+(side>0?'L':'R')],1]],cx=side*.174;
 grid('sole_'+side,'summerSole',64,6,(u,v)=>{const a=u*Math.PI*2;return [cx+Math.sin(a)*.041,.002+v*.012,.092+Math.cos(a)*.112];},fixed);
 grid('sole_top_'+side,'summerLeather',64,12,(u,v)=>[cx+Math.sin(u*Math.PI*2)*.041*v,.014,.092+Math.cos(u*Math.PI*2)*.112*v],fixed);
 for(const cross of [-1,1])grid('sandal_strap_'+side+'_'+cross,'summerLeather',24,12,(u,v)=>{const x=cx+(u-.5)*.088,z=.103+cross*(u-.5)*.065+(v-.5)*.035,h=footTop([x,0,z]);return [x,(h?.point[1]??.020)+.004,z];},fixed);
}
// Small leather bag at the left hip and its matching shoulder strap.
const bagFixed=[[ids.pelvis_R,1]];
oval('bag','summerLeather',[-.238,.806,.008],[.049,.100,.046],bagFixed);
oval('bag_flap','summerLeather',[-.239,.847,.049],[.045,.049,.008],bagFixed);
oval('bag_clasp','summerGold',[-.239,.818,.059],[.006,.010,.003],bagFixed);
const strapPts=[[-.238,.89,.049],[-.175,1.05,.10],[-.130,1.25,.16],[-.112,1.409,.061],[-.104,1.438,.012],[-.126,1.405,-.045],[-.177,1.21,-.062],[-.220,1.02,-.04],[-.238,.89,-.023]];
const strapCurve=new T.CatmullRomCurve3(strapPts.map(vec));const bagStrap=grid('bag_strap','summerLeather',4,100,(u,v)=>{const p=strapCurve.getPoint(v);return [p.x+(u-.5)*.014,p.y,p.z];});
for(let i=0;i<bagStrap.position.length/3;i++){const t=Math.max(0,Math.min(1,(bagStrap.position[i*3+1]-.95)/.30));bagStrap.skinIndex.splice(i*4,4,ids.pelvis_R,ids.spine02,0,0);bagStrap.skinWeight.splice(i*4,4,1-t,t,0,0);}
// Fine gold pendant necklace; position only, never alter the head or neck.
const skinFront=frontSurface(data.anatomy),chain=(x,y)=>[x,y,(skinFront([x,y,0])?.point[2]??.04)+.006];
tube('necklace','summerGold',[chain(-.055,1.437),chain(-.047,1.39),chain(-.025,1.353),chain(0,1.337),chain(.025,1.353),chain(.047,1.39),chain(.055,1.437)],.0008);
oval('pendant','summerGold',chain(0,1.33),[.004,.006,.0015]);
for(const m of meshes){if(!m.index.length||!m.position.every(Number.isFinite))throw Error('Invalid '+m.name);for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){const f=new URL(path,root),d=JSON.parse(fs.readFileSync(f));if(!d.wardrobe.includes('summer'))d.wardrobe.push('summer');d.outfitLabels.summer='Summer · cream tank & olive shorts';
for(const [name,color,roughness]of [['summerCream','#eee3cc',.92],['summerOlive','#55583a',.94],['summerCuff','#484c32',.94],['summerCord','#41462c',.95],['summerLeather','#754023',.65],['summerSole','#30271e',.93],['summerGold','#b38a44',.30],['summerButton','#62442c',.70],['summerDark','#30251b',.95]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:name==='summerGold'?.65:0,doubleSided:true};}
d.surfaceMaterials??={};d.surfaceMaterials.summerCream={normalStrength:.10,maps:{normalMap:'data:image/png;base64,'+fs.readFileSync(new URL('../../../artifacts/cait-reporter2/rib-normal.png',import.meta.url)).toString('base64')}};
fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n');}
console.log('Built Summer:',meshes.length,'meshes');
