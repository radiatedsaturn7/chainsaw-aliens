import fs from 'node:fs';
import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {load} from '../wardrobe-creases-v2/glb.mjs';
import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import {nearestSurfaceBVH} from '../../../src/ui/characterStudio/wardrobe-fit-repair.js';
const root='artifacts/purple-outfit',d=load(root+'/before.glb'),find=n=>d.meshes.find(m=>m.name===n),copy=m=>structuredClone(Object.fromEntries(['position','normal','uv','index','skinIndex','skinWeight','color'].filter(k=>m[k]).map(k=>[k,m[k]]))),made=[],groups=new Map();
const data=JSON.parse(fs.readFileSync('src/ui/characterStudio/assets/character.json')),anatomy=copy(data.anatomy),body=find('Casual_body'),bodyQ=nearestSurfaceBVH(body),skinQ=nearestSurfaceBVH(anatomy),headSurface=nearestSurfaceBVH(find('Classic_body_face')),joint=n=>d.g.skins[0].joints.findIndex(j=>d.g.nodes[j].name===n),head=joint('head'),pelvis=joint('spine05'),left=joint('upperleg01_L'),right=joint('upperleg01_R');
for(let i=0;i<data.bones.length;i++)if(data.bones[i].name!==d.g.nodes[d.g.skins[0].joints[i]].name)throw Error('Bone ordering mismatch');
function normal(m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.position,3));g.setIndex(m.index);g.computeVertexNormals();m.normal=Array.from(g.attributes.normal.array);g.dispose();return m;}
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
function fitNape(mesh,pad){for(let i=0;i<mesh.position.length;i+=3){const p=mesh.position.slice(i,i+3),angle=Math.atan2(p[0]/.088,(p[2]-.025)/.107),back=smooth(0,.72,Math.max(0,-Math.cos(angle))),lower=smooth(1.455,1.515,p[1])*(1-smooth(1.625,1.69,p[1])),weight=back*lower;if(weight<.015)continue;const hit=headSurface(p,.10);if(!hit)continue;const signed=p.reduce((sum,v,k)=>sum+(v-hit.point[k])*hit.normal[k],0),move=(pad-signed)*weight;for(let k=0;k<3;k++)mesh.position[i+k]+=hit.normal[k]*move;}return mesh;}
function add(name,m,color,rough=.6,metal=0,source='Casual_body'){m.name='Purple_'+name;if(!m.normal)normal(m);const mat=d.add(m,find(source).material,'purple');if(color){mat.pbrMetallicRoughness={baseColorFactor:[...new T.Color(color).toArray(),1],roughnessFactor:rough,metallicFactor:metal};delete mat.normalTexture;delete mat.extensions;delete mat.alphaMode;delete mat.alphaCutoff;mat.doubleSided=true;delete m.color;d.update(m);}made.push({name:m.name,material:m.material,triangles:m.index.length/3});return mat;}
function weights(p){const h=(p[1]>.92?bodyQ:skinQ)(p,.8),ref=p[1]>.92?body:anatomy,w=new Map();if(h)for(let j=0;j<3;j++)for(let k=0;k<4;k++){const id=ref.skinIndex[h.ids[j]*4+k];w.set(id,(w.get(id)||0)+ref.skinWeight[h.ids[j]*4+k]*h.weights[j]);}const a=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);if(!a.length)a.push([pelvis,1]);while(a.length<4)a.push([0,0]);const sum=a.reduce((s,x)=>s+x[1],0);return[a.map(x=>x[0]),a.map(x=>x[1]/sum)];}
const fixed=j=>()=>[[j,0,0,0],[1,0,0,0]],skirtWeight=p=>{const angle=Math.atan2(p[0],p[2]-.025),front=.55+.45*Math.cos(angle),leg=.78*Math.max(0,Math.min(1,(.93-p[1])/.20))*front,side=.5+.5*Math.tanh(p[0]/.075);return [[pelvis,left,right,0],[1-leg,leg*side,leg*(1-side),0]];};
function grid(cols,rows,point,weight=weights){const m={position:[],uv:[],index:[],skinIndex:[],skinWeight:[]};for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const p=point(i/cols,j/rows),w=weight(p);m.position.push(...p);m.uv.push(i/cols,j/rows);m.skinIndex.push(...w[0]);m.skinWeight.push(...w[1]);if(i&&j){const n=j*(cols+1)+i;m.index.push(n-cols-2,n,n-cols-1,n-cols-2,n-1,n);}}return m;}
function collect(group,m){let a=groups.get(group);if(!a)groups.set(group,a={position:[],uv:[],index:[],skinIndex:[],skinWeight:[]});const off=a.position.length/3;for(const k of ['position','uv','skinIndex','skinWeight'])a[k].push(...m[k]);a.index.push(...m.index.map(i=>i+off));}
function tube(group,points,r=.0015,weight=weights,steps){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=steps||Math.max(12,points.length*3),frames=curve.computeFrenetFrames(n,false);collect(group,grid(6,n,(u,t)=>{const i=Math.min(n,Math.round(t*n)),v=curve.getPointAt(t),rr=r*(group.startsWith('hair')?(.2+.8*Math.sin(Math.PI*t)**.25):1);return v.addScaledVector(frames.normals[i],rr*Math.cos(u*Math.PI*2)).addScaledVector(frames.binormals[i],rr*Math.sin(u*Math.PI*2)).toArray();},weight));}
function oval(group,c,r,weight=weights){collect(group,grid(16,10,(u,v)=>[c[0]+r[0]*Math.sin(v*Math.PI)*Math.cos(u*Math.PI*2),c[1]+r[1]*Math.cos(v*Math.PI),c[2]+r[2]*Math.sin(v*Math.PI)*Math.sin(u*Math.PI*2)],weight));}
function skinPoint(p,pad=.004){const h=bodyQ(p,.3);return h?h.point.map((v,k)=>v+(h.normal?.[k]|| (k===2?1:0))*pad):p;}
function offset(m,n){if(!m.normal)normal(m);for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*n;return m;}
// Preserve the current skin, head and hair. Outfit surfaces are appended only.
add('body',clip(copy(body),p=>Math.max(p[1]-1.205,.936-p[1],Math.abs(p[0])-.19)));add('legs_above_boots',clip(clip(anatomy,p=>.94-p[1]),p=>p[1]-.630));
const bodice=offset(clip(copy(find('Nightgown_bodice')),p=>1.205-p[1]),.004);
for(let i=0;i<bodice.position.length;i+=3){const[x,y,z]=bodice.position.slice(i,i+3);bodice.position[i+1]-=.040*(1-smooth(.94,1.0,y))*Math.exp(-((x/.075)**2))*smooth(.02,.10,z);}
add('corset',bodice,'#401446',.65);
const cupTop=p=>p[2]>.025?1.245+.080*Math.exp(-(((Math.abs(p[0])-.085)/.060)**2)):1.26;
const cups=offset(clip(clip(copy(find('Nightgown_bodice')),p=>p[1]-1.18),p=>cupTop(p)-p[1]),.005);add('cups',cups,'#3d1647',.42);
add('briefs',offset(copy(find('Night3_briefs')),.002),'#301038',.6);
const cq=radialSurface(find('Nightgown_bodice'),.025),bq=radialSurface(body,.025);
function on(a,y,pad=.007){const h=cq(a,y)||bq(a,y);return h?[h.point[0]+Math.sin(a)*pad,y,h.point[2]+Math.cos(a)*pad]:[Math.sin(a)*.15,y,.025+Math.cos(a)*.14];}
for(const a of [-1.10,-.68,-.30,.30,.68,1.10,2.0,2.6,3.7,4.3]){
 tube('boning',Array.from({length:24},(_,i)=>on(a,.943+i/23*.25)),.0022);
 tube('gold',Array.from({length:24},(_,i)=>on(a+.018,.943+i/23*.25,.009)),.00065);
}
for(const y of [.946,1.197])tube('binding',Array.from({length:100},(_,i)=>on(i/99*Math.PI*2,y,.008)),.003);
for(const y of [.963,1.008,1.053,1.098,1.143,1.187]){
 const p=on(0,y,.014);
 for(const s of [-1,1])oval('gold',[p[0]+s*.012,y,p[2]],[.004,.005,.003]);
 tube('gold',[[p[0]-.012,y,p[2]+.002],[p[0],y+.003,p[2]+.004],[p[0]+.012,y,p[2]+.002]],.0017);
}
// Fine scroll embroidery repeats across the fitted corset panels.
for(const a of [-.96,-.49,.49,.96,2.2,2.9,3.6,4.1])for(let row=0;row<5;row++){
 const y=.96+row*.046;
 tube('embroidery',Array.from({length:24},(_,i)=>{const t=i/23*Math.PI*2;return on(a+.07*Math.cos(t)*i/23,y+.016*Math.sin(t),.010);}),.00065);
 for(const s of [-1,1])tube('embroidery',[on(a,y,.01),on(a+s*.08,y+.013,.01),on(a+s*.035,y+.027,.01)],.0006);
}
const laceTexture=d.texture('artifacts/caits-wardrobe-repair-2/lace.png');
const repeat=d.g.samplers.length;d.g.samplers.push({wrapS:10497,wrapT:10497,magFilter:9729,minFilter:9987});
d.g.textures[laceTexture.index].sampler=repeat;
function laceMaterial(mat,opacity=.7){mat.alphaMode='BLEND';mat.pbrMetallicRoughness.baseColorFactor[3]=opacity;mat.pbrMetallicRoughness.baseColorTexture=laceTexture;mat.doubleSided=true;mat.extras.surfaceDepthWrite=false;}
const cupEdge=offset(clip(copy(cups),p=>p[1]-cupTop(p)+.010),.001);laceMaterial(add('cup_lace',cupEdge,'#773078',.65),.8);
for(const source of ['Night3_underband','Night3_waist_binding','Night3_leg_binding','Night3_strap_-1','Night3_strap_1']){
 const m=offset(copy(find(source)),.003),mat=add(source.replace('Night3_',''),m,'#24102e',.6);
 if(source.includes('lace'))laceMaterial(mat,.85);
}
// Fitted knee boots reuse the approved close-fitting boot shell, with new trim/laces.
const boots=copy(find('Reporter2_boots'));add('boots',boots,'#24102e',.32);
for(const side of [-1,1]){
 const heel=find('Reporter2_heel_'+side);if(heel)add('heel_'+side,copy(heel),'#1a1020',.35);
 const q=nearestSurfaceBVH(clip(copy(boots),p=>p[0]*side));
 function bootFront(y,xOffset=0){const h=q([side*.175+xOffset,y,.25],.4);return h?h.point.map((v,k)=>v+h.normal[k]*.003):[side*.175+xOffset,y,.1];}
 for(const edge of [-1,1])tube('binding',Array.from({length:32},(_,i)=>bootFront(.12+i/31*.49,edge*.023)),.003);
 for(let i=0;i<14;i++){
  const y=.13+i*.034,a=bootFront(y,-.021),b=bootFront(y+.029,.021);
  tube('laces',[a,b],.0014);tube('laces',[bootFront(y,.021),bootFront(y+.029,-.021)],.0014);
  for(const x of [-.025,.025])oval('gold',bootFront(y,x),[.003,.003,.002]);
 }
}
// Sheer stocking legs with lace tops leave the actual legs present underneath.
const stocking=offset(clip(clip(copy(anatomy),p=>.715-p[1]),p=>p[1]-.630),.002);
const sm=add('stockings',stocking,'#211123',.95);sm.alphaMode='BLEND';sm.pbrMetallicRoughness.baseColorFactor[3]=.30;sm.extras.surfaceDepthWrite=false;
const lace=offset(clip(clip(copy(anatomy),p=>.718-p[1]),p=>p[1]-.658),.003);
lace.uv=[];for(let i=0;i<lace.position.length;i+=3){const[x,y,z]=lace.position.slice(i,i+3);lace.uv.push(Math.atan2(x-Math.sign(x)*.135,z-.025)/Math.PI*3,(y-.658)/.060);}
laceMaterial(add('stocking_lace',lace,'#241029',.8),.88);
for(const side of [-1,1]){
 const garter=copy(find('Night3_garter_'+side));add('garter_'+side,offset(garter,.002),'#231126',.48);
 for(const y of [.72,.875]){const p=skinQ([side*.145,y,.16],.2)?.point||[side*.145,y,.13];oval('gold',[p[0],y,p[2]+.012],[.007,.010,.003]);}
 // Upper-arm cuffs and bracers hug the existing arm mesh.
 for(const [label,min,max] of [['arm_cuff',.174,.216],['bracer',.32,.43]]){
  const m=offset(clip(clip(clip(copy(body),p=>p[0]*side-min),p=>max-p[0]*side),p=>p[1]-1.08),.004);
  add(label+'_'+side,m,'#2b1034',.39);
 }
 // Cloth hangs from the arm; a single double-sided lace sheet avoids opaque
 // duplicate layers. Both sides remain visible from below.
 const panel=grid(24,40,(u,v)=>{
  const length=.82+.10*Math.sin(u*Math.PI),x=side*(.195+.20*u+(.84*length+.035)*v);
  return[x,1.32-.23*u-length*v,.095-.045*u-.09*v-.018*Math.sin(u*Math.PI*6+v*5)];
 });
 for(let i=0;i<panel.position.length/3;i++){
  const u=(i%25)/24,w=weights([side*(.195+.20*u),1.32-.23*u,.08]);
  panel.skinIndex.splice(i*4,4,...w[0]);panel.skinWeight.splice(i*4,4,...w[1]);
  panel.uv[i*2]*=4;panel.uv[i*2+1]*=10;
 }
 laceMaterial(add('lace_drape_'+side,panel,'#c04abc',.85),.60);
 // Thin edging shares exactly the drape's deformation weights.
 for(const u of [0,1])tube('drape_binding',Array.from({length:32},(_,i)=>{
  const v=i/31,length=.82+.10*Math.sin(u*Math.PI);
  return[side*(.195+.20*u+(.84*length+.035)*v),1.32-.23*u-length*v,.097-.045*u-.09*v-.018*Math.sin(u*Math.PI*6+v*5)];
 }),.0015,()=>weights([side*(.195+.20*u),1.32-.23*u,.08]));
}
// Choker, pendant and earrings, all fitted to the current character.
const neck=Array.from({length:60},(_,i)=>{const a=i/59*Math.PI*2;return skinPoint([Math.sin(a)*.065,1.455,.025+Math.cos(a)*.063],.004);});
tube('binding',neck,.008);tube('gold',neck.map(p=>[p[0],p[1]-.006,p[2]+.001]),.0008);
tube('gold',[[0,1.45,.096],[0,1.418,.131],[0,1.397,.14]],.0015);
oval('gold',[0,1.399,.147],[.012,.016,.004]);oval('gems',[0,1.399,.152],[.008,.012,.004]);
for(const side of [-1,1]){
 tube('gold',[[side*.078,1.548,.054],[side*.083,1.516,.058]],.0012,fixed(head));
 oval('gems',[side*.083,1.507,.059],[.005,.014,.004],fixed(head));
}
for(const [name,m]of groups){
 const cfg={boning:['#241029',.38,0],binding:['#291031',.5,0],gold:['#b59150',.35,.75],embroidery:['#a77564',.6,.35],laces:['#84644d',.7,0],drape_binding:['#68265f',.75,0],gems:['#9a24dc',.18,.25]}[name];
 add(name,m,...cfg);
}
d.save(root+'/purple.glb');
fs.writeFileSync(root+'/report.json',JSON.stringify({outfit:'purple',label:'Purple · lace corset & boots',reference:'reference.png',made,triangles:made.reduce((s,m)=>s+m.triangles,0),notes:'Existing head, hair, skin proportions, rig and all animations retained. Rear detailing inferred from front reference. Double-sided sheer lace drapes; actual legs under stockings.'},null,2));
console.log('Built Purple',made.length,'parts',made.reduce((s,m)=>s+m.triangles,0),'triangles');
