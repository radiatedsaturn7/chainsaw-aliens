// Local Character Designer export profile. The dense source and rig are never edited.
// meshoptimizer uses the MIT license (see vendor/meshoptimizer-LICENSE.md).
import {MeshoptSimplifier as S} from './vendor/meshopt_simplifier.js';

export const GAMEPLAY_TRIANGLES=15000;
export const GAMEPLAY_HEAD_TRIANGLES=3000;
export const GAMEPLAY_MAX_TRIANGLES=30000;
const F32=5126,U16=5123,U32=5125;
const scales={5120:127,5121:255,5122:32767,5123:65535,5125:4294967295};
const bpc={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
const dims={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};
const GLTF=0x46546c67,JSON_CHUNK=0x4e4f534a,BIN_CHUNK=0x004e4942;
const enc=new TextEncoder(),dec=new TextDecoder();
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const padded=x=>(x+3)&~3;

export function unpackGameplayGLB(input){
 const raw=input instanceof ArrayBuffer?new Uint8Array(input):new Uint8Array(input.buffer,input.byteOffset,input.byteLength);
 const dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 if(raw.length<28||dv.getUint32(0,true)!==GLTF||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==raw.length)throw Error('Expected a complete binary glTF 2.0 export.');
 const sl=dv.getUint32(12,true),off=20+sl;
 if(dv.getUint32(16,true)!==JSON_CHUNK||off+8>raw.length||dv.getUint32(off+4,true)!==BIN_CHUNK)throw Error('Missing GLB JSON or binary chunk.');
 const json=JSON.parse(dec.decode(raw.subarray(20,off))),size=dv.getUint32(off,true);
 if(off+8+size!==raw.length||json.buffers?.length!==1||json.buffers[0].uri)throw Error('Gameplay export needs one embedded buffer.');
 if((json.extensionsUsed||[]).some(x=>['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_mesh_quantization','EXT_mesh_gpu_instancing'].includes(x)))throw Error('Gameplay profile expects the native uncompressed Builder export.');
 return {json,bin:raw.subarray(off+8,off+8+size)};
}
function descriptor({json,bin},i){
 const a=json.accessors[i],v=json.bufferViews[a.bufferView];if(!v||v.buffer!==0||a.sparse)throw Error('Sparse or external geometry is not supported by this local profile.');
 const bytes=bpc[a.componentType],D=dims[a.type],element=bytes*D,stride=v.byteStride||element,base=(v.byteOffset||0)+(a.byteOffset||0);
 if(!bytes||!D||(a.count&&base+(a.count-1)*stride+element>bin.length))throw Error('Invalid character accessor.');
 return {a,v,D,bytes,element,stride,base,dv:new DataView(bin.buffer,bin.byteOffset,bin.byteLength)};
}
function component(t,dv,i){
 switch(t){case 5120:return dv.getInt8(i);case 5121:return dv.getUint8(i);case 5122:return dv.getInt16(i,true);
 case 5123:return dv.getUint16(i,true);case 5125:return dv.getUint32(i,true);case 5126:return dv.getFloat32(i,true);}
}
function dataset(src,i,integer=false){
 const {a,D,bytes,stride,base,dv}=descriptor(src,i);const arr=integer?new Uint32Array(a.count*D):new Float32Array(a.count*D);
 for(let j=0;j<a.count;j++)for(let k=0;k<D;k++){
   const x=component(a.componentType,dv,base+j*stride+k*bytes);
   arr[j*D+k]=a.normalized?Math.max(-1,x/scales[a.componentType]):x;
 }
 return arr;
}
const posBounds=p=>{
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<p.length;i++){const k=i%3;lo[k]=Math.min(lo[k],p[i]);hi[k]=Math.max(hi[k],p[i]);}
 return {lo,hi};
};
const unitEase=t=>{const s=clamp(t,0,1);return s*s*(3-2*s);};
function portraitSurfaceOffset(src,part){
 // This Builder portrait projects color onto a translucent outer skin just
 // above a separate body skin. After QEM those layers can intersect. Give
 // the outer surface millimetric clearance, tapering to zero toward the neck
 // and sides. Do not touch other faces, the separate lower patch, or morphs.
 if(!/^portraitFace$/i.test(part.name)||part.mat?.alphaMode!=='BLEND'||
   part.indices.length<=6000||part.g.targets?.length||part.g.attributes.NORMAL===undefined)return null;
 const {lo,hi}=posBounds(part.pos),height=hi[1]-lo[1],depth=hi[2]-lo[2];
 if(height<.16||height>.34||depth<.11||depth>.25)return null;
 const normals=dataset(src,part.g.attributes.NORMAL);
 return (i,k)=>{
   const off=i*3,w=unitEase((part.pos[off+1]-lo[1]-.128*height)/(.142*height))*
     unitEase((part.pos[off+2]-lo[2]-.208*depth)/(.414*depth));
   return .0026*w*(.6*normals[off+k]+(k===2?.4:0));
 };
}
const classify=(name,bbox,cut)=>{
 if(/hair|scalp|sideburn|fringe|braid/i.test(name))return 'hair';
 if(/goggle|headwear|earring|helmet|hat\b/i.test(name))return 'wardrobe';
 if(/face|eyelash|eyelid|brow|cornea|iris|tooth|teeth|tongue|tear|eye\b|dental|lacrimal|mouth\b|lip\b|head\b|beard/i.test(name))return 'head';
 if(bbox.lo[1]>=cut+.015)return 'head';
 if(/body|skin|basehuman|basemesh|nude|hands?\b|anatomy/i.test(name))return bbox.hi[1]>cut&&bbox.lo[1]<cut?'split':'body';
 // Some imported starter eyes have a default "high-poly" material name.
 if(bbox.hi[1]>cut&&bbox.hi[1]-bbox.lo[1]<.12)return 'head';
 return 'wardrobe';
};
function semanticWeight(name,region,span){
 if(region==='head'){
  if(/face/i.test(name))return 9;
  if(/head|skin|body/i.test(name))return 6;
  if(/cornea|iris|eyes?|high.poly/i.test(name))return 1.8;
  if(/brow|lash/i.test(name))return .56;
  if(/mouth|tooth|teeth/i.test(name))return .82;
  if(/tongue|tear/i.test(name))return .24;
  return .66;
 }
 if(region==='hair'){
  if(/scalp|foundation/i.test(name))return .38;
  if(/guided|cards/i.test(name))return 1.28;
  return .82;
 }
 if(/labcoat|longcoat|trench/i.test(name))return 5.4;
 if(/goggle|headwear|earring/i.test(name))return span<.019?.055:span<.033?.13:.47;
 if(/zipper|stud|buckle|button/i.test(name))return .19;
 if(/boots|shoes|vest|trousers|coat|trench|pants|hoodie|shirt|jeans/i.test(name))return 1.26;
 if(/belt|wrap|binding|bracer/i.test(name))return .58;
 return .85;
}
function quotas(parts,n){
 const sum=parts.reduce((s,p)=>s+p.n,0);if(n>=sum){for(const p of parts)p.goal=p.n;return;}
 const floor=parts.map(p=>Math.min(p.n,p.region==='head'?12:p.region==='hair'?14:10));
 if(floor.reduce((a,b)=>a+b,0)>n)throw Error('Too many tiny components for the requested triangle budget without removing parts.');
 const active=parts.map((p,i)=>({p,i,w:Math.sqrt(p.n)*semanticWeight(p.name,p.region,p.span)}));
 let left=n-floor.reduce((a,b)=>a+b,0);const bases=floor.slice();
 while(left>0&&active.length){
  const weight=active.reduce((a,b)=>a+b.w,0);const round=left;
  for(const e of active){
   const want=Math.min(e.p.n-bases[e.i],Math.max(1,Math.floor(round*e.w/weight)),left);
   bases[e.i]+=want;left-=want;
   if(left===0)break;
  }
  for(let i=active.length-1;i>=0;i--)if(bases[active[i].i]===active[i].p.n)active.splice(i,1);
 }
 parts.forEach((p,i)=>{p.goal=bases[i];});
}
function boundsOfSource(src){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const m of src.json.meshes||[])for(const p of m.primitives){
  const a=src.json.accessors[p.attributes.POSITION],b=a.min&&a.max?{lo:a.min,hi:a.max}:posBounds(dataset(src,p.attributes.POSITION));
  for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],b.lo[k]);hi[k]=Math.max(hi[k],b.hi[k]);}
 }
 if(!(hi[1]-lo[1]>.2))throw Error('Expected upright Builder assets in metres.');
 return {lo,hi};
}
function partition(info,region,cut){
 if(region!=='split')return [{...info,region,ix:info.indices,n:info.indices.length/3}];
 const [A,B]=[[],[]],N=info.pos.length/3,lock=info.lock?info.lock.slice():new Uint8Array(N),tags=new Uint8Array(N);
 for(let i=0;i<info.indices.length;i+=3){
  const ids=[info.indices[i],info.indices[i+1],info.indices[i+2]],y=(info.pos[ids[0]*3+1]+info.pos[ids[1]*3+1]+info.pos[ids[2]*3+1])/3;
  const upper=y>=cut;(upper?A:B).push(...ids);for(const j of ids)tags[j]|=upper?1:2;
 }
 for(let j=0;j<N;j++)if(tags[j]===3)lock[j]=1;
 return [A,B].flatMap((ix,k)=>ix.length?[{...info,region:k===0?'head':'body',ix:Uint32Array.from(ix),n:ix.length/3,lock}]:[]);
}
function pinFaceTransitions(pairs,cut){
 // The approved face often meets a different material primitive. The index
 // simplifier keeps positions, but could remove the neighboring edge samples
 // independently and create a neck gap. Pin only that shared physical line,
 // not the whole head, UV borders, eyelids or disconnected hair detail.
 const skins=pairs.filter(p=>/body|skin|anatomy/i.test(p.name)&&!/face|eye/i.test(p.name));
 const faces=pairs.filter(p=>/face/i.test(p.name));
 if(!skins.length||!faces.length)return;
 const cell=.0025,cutLo=cut-.028,cutHi=cut+.092;
 const b=new Map();
 for(const p of skins){
  const tags=new Uint8Array(p.pos.length/3);p.lock=tags;
  for(let i=0;i<tags.length;i++){
   const y=p.pos[i*3+1];if(y<cutLo||y>cutHi)continue;
   const key=[0,1,2].map(k=>Math.floor(p.pos[i*3+k]/cell)).join(':');
   if(!b.has(key))b.set(key,[]);
   b.get(key).push([p,i]);
  }
 }
 for(const f of faces){
  const pos=f.pos,n=pos.length/3, remap=S.generatePositionRemap(pos,3), edges=new Map();
  f.lock=new Uint8Array(n);
  for(let i=0;i<f.indices.length;i+=3)for(let k=0;k<3;k++){
   const a=remap[f.indices[i+k]],v=remap[f.indices[i+(k+1)%3]];
   if(a===v)continue;
   const num=Math.min(a,v)*n+Math.max(a,v);edges.set(num,1+(edges.get(num)??0));
  }
  const boundary=new Set();
  for(const [num,count] of edges)if(count===1){boundary.add(Math.floor(num/n));boundary.add(num%n);}
  // 1.2mm near-coincident neighbors at the lower facial boundary only.
  for(const i of boundary){
   const v=[0,1,2].map(k=>pos[i*3+k]);if(v[1]<cutLo||v[1]>cutHi)continue;
   const c=v.map(n=>Math.floor(n/cell));let hit=false;
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(const [part,j] of b.get([c[0]+dx,c[1]+dy,c[2]+dz].join(':'))??[]){
    let D=0;for(let k=0;k<3;k++)D+=(v[k]-part.pos[j*3+k])**2;
    if(D<=.0012**2){part.lock[j]=1;hit=true;}
   }
   if(hit)f.lock[i]=1;
  }
  for(let i=0;i<n;i++)if(f.lock[remap[i]])f.lock[i]=1;
 }
}
function weightedData(src,part){
 const get=(k)=>part.g.attributes[k]!==undefined?dataset(src,part.g.attributes[k]):null;
 const n=part.pos.length/3, N=get('NORMAL'),UV=get('TEXCOORD_0'),color=get('COLOR_0');
 const J=get('JOINTS_0'),W=get('WEIGHTS_0'),sum=new Map();
 if(J&&W)for(let i=0;i<part.ix.length;i+=3)for(let k=0;k<3;k++){
  const p=part.ix[i+k]*4;
  for(let j=0;j<4;j++)if(W[p+j]>.015)sum.set(J[p+j],(sum.get(J[p+j])??0)+W[p+j]);
 }
 const bones=[...sum.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>x[0]),channels=new Map(bones.map((k,i)=>[k,i]));
 const nf=N?3:0,vt=UV?2:0,cf=color?3:0,cc=color?color.length/n:0;
 // Preserve garment UV interpolation strongly: retaining endpoint UVs alone
 // does not prevent new triangles from sampling outside painted atlas panels.
 const stride=nf+vt+cf+Math.max(0,bones.length),weights=[...Array(nf).fill(part.region==='head'?.23:part.region==='wardrobe'?.02:.13),...Array(vt).fill(part.region==='hair'?.35:part.region==='wardrobe'?3:.26),...Array(cf).fill(.065),...bones.map(()=>part.region==='hair'?.08:part.region==='wardrobe'?.05:.19)];
 const data=new Float32Array(n*stride);
 for(let i=0;i<n;i++){
  let a=i*stride;
  if(N){data[a++]=N[i*3];data[a++]=N[i*3+1];data[a++]=N[i*3+2];}
  if(UV){data[a++]=UV[i*2];data[a++]=UV[i*2+1];}
  if(color)for(let k=0;k<3;k++)data[a++]=color[i*cc+k];
  if(J&&W)for(let k=0;k<4;k++){const idx=channels.get(J[i*4+k]);if(idx!==undefined)data[a+idx]+=W[i*4+k];}
 }
 return {stride,weights,data};
}
function fit(src,part){
 if(part.goal>=part.n)return {ix:part.ix,error:0,mode:'keep'};
 const A=part.A??(part.A=weightedData(src,part));
 const coat=/labcoat|longcoat|trench/i.test(part.name);
 const use=(threshold,flags)=>A.stride?S.simplifyWithAttributes(part.ix,part.pos,3,A.data,A.stride,A.weights,part.lock||null,3*part.goal,threshold,flags):
   S.simplify(part.ix,part.pos,3,3*part.goal,threshold,flags);
 // Permissive seam collapses let independently reduced trim and base panels
 // intersect. Keep clothing seams and bound their weighted error to 1.5–4 mm.
 let [ix,error]=use(part.region==='wardrobe'?(part.layerSurface?.0015:.004):part.region==='head'?.007:part.region==='hair'?.020:.016,['ErrorAbsolute','RegularizeLight',...((coat||part.region==='wardrobe')?['LockBorder']:[])]);
 if(part.region==='wardrobe'||ix.length<=3*part.goal)return {ix,error,mode:'weighted'};
 let [a,e]=use(part.region==='head'?.020:part.region==='hair'?.042:.030,['ErrorAbsolute','RegularizeLight','Permissive',...(part.region==='hair'?['Prune']:[])]);
 if(a.length<ix.length){ix=a;error=e;}
 return {ix,error,mode:'weighted + permissive'};
}
function makeBinary(src){
 const D=structuredClone(src.json);D.accessors=[];D.bufferViews=[];
 let off=0;const chunks=[];const BVs=new Map(),As=new Map();
 const dv=new DataView(src.bin.buffer,src.bin.byteOffset,src.bin.byteLength);
 function insert(bytes,props={}){
  if(off%4){chunks.push(new Uint8Array(4-off%4));off=padded(off);}
  const i=D.bufferViews.length;D.bufferViews.push({...props,buffer:0,byteOffset:off,byteLength:bytes.byteLength});chunks.push(bytes);off+=bytes.length;return i;
 }
 function keepView(i){
  if(BVs.has(i))return BVs.get(i);
  const v=src.json.bufferViews[i];if(!v||v.buffer!==0||v.extensions?.EXT_meshopt_compression)throw Error('Unsupported external or compressed byte span.');
  const lo=v.byteOffset||0,at=insert(src.bin.subarray(lo,lo+v.byteLength),v);
  BVs.set(i,at);return at;
 }
 function keepAcc(i){
  if(As.has(i))return As.get(i);
  const a=structuredClone(src.json.accessors[i]);a.bufferView=keepView(a.bufferView);
  if(a.sparse){a.sparse.indices.bufferView=keepView(a.sparse.indices.bufferView);a.sparse.values.bufferView=keepView(a.sparse.values.bufferView);}
  const id=D.accessors.length;D.accessors.push(a);As.set(i,id);return id;
 }
 function compact(i,used,semantic,offset=null){
  const {a,D:Dims,stride,element,base}=descriptor(src,i),bytes=new Uint8Array(used.length*element);
  const lo=Array(Dims).fill(Infinity),hi=Array(Dims).fill(-Infinity),packed=new DataView(bytes.buffer);
  for(let j=0;j<used.length;j++){
   const si=base+used[j]*stride;bytes.set(src.bin.subarray(si,si+element),j*element);
   if(semantic==='POSITION')for(let k=0;k<Dims;k++){
    const old=dv.getFloat32(si+k*4,true),n=offset?Math.fround(old+offset(used[j],k)):old;
    if(offset)packed.setFloat32(j*element+k*4,n,true);
    lo[k]=Math.min(lo[k],n);hi[k]=Math.max(hi[k],n);
   }
  }
  const n={...a,bufferView:insert(bytes,{target:34962}),count:used.length};delete n.byteOffset;delete n.min;delete n.max;
  if(semantic==='POSITION'){n.min=lo;n.max=hi;}
  const id=D.accessors.length;D.accessors.push(n);return id;
 }
 function setIndices(g,ix,offset=null){
  const remap=new Map(),used=[];
  const idx=new Uint32Array(ix.length);
  for(let j=0;j<ix.length;j++){const k=ix[j];if(!remap.has(k)){remap.set(k,used.length);used.push(k);}
   idx[j]=remap.get(k);}
  const ar=used.length<=65536?Uint16Array.from(idx):idx;
  g.attributes=Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,compact(a,used,k,k==='POSITION'?offset:null)]));
  if(g.targets)g.targets=g.targets.map(t=>Object.fromEntries(Object.entries(t).map(([k,a])=>[k,compact(a,used,'delta')])));
  g.indices=D.accessors.length;D.accessors.push({bufferView:insert(new Uint8Array(ar.buffer),{target:34963}),componentType:ar instanceof Uint16Array?U16:U32,count:ar.length,type:'SCALAR',min:[0],max:[used.length-1]});
 }
 function finish(report){
  for(const image of D.images||[])if(image.bufferView!==undefined)image.bufferView=keepView(image.bufferView);
  for(const skin of D.skins||[])if(skin.inverseBindMatrices!==undefined)skin.inverseBindMatrices=keepAcc(skin.inverseBindMatrices);
  for(const anim of D.animations||[])for(const sm of anim.samplers){sm.input=keepAcc(sm.input);sm.output=keepAcc(sm.output);}
  D.asset.extras={...D.asset.extras,characterGameplayLOD:report};D.buffers[0].byteLength=off;
  const j=enc.encode(JSON.stringify(D)),J=padded(j.length),B=padded(off),out=new Uint8Array(28+J+B),H=new DataView(out.buffer);
  for(const [i,v] of [[0,GLTF],[4,2],[8,out.length],[12,J],[16,JSON_CHUNK],[20+J,B],[24+J,BIN_CHUNK]])H.setUint32(i,v,true);
  out.fill(32,20,20+J);out.set(j,20);
  let pos=28+J;for(const c of chunks){out.set(c,pos);pos+=c.length;}
  return out.buffer;
 }
 return {D,setIndices,finish};
}
// Keep explicit budgets strict unless the caller opts into a bounded fallback.
// Never buy a smaller file by relaxing the clothing surface/seam constraints.
export async function reduceGameplayGLB(input,{
 budget=GAMEPLAY_TRIANGLES,head=GAMEPLAY_HEAD_TRIANGLES,maxBudget=budget
}={}){
 if(!Number.isInteger(maxBudget)||maxBudget<budget||maxBudget>GAMEPLAY_MAX_TRIANGLES)throw Error('Invalid maximum geometry budget.');
 for(let cap=budget;;cap=Math.min(maxBudget,cap+3000)){
  try{return await reduceOnce(input,{budget:cap,head,targetBudget:budget,maxBudget});}
  catch(error){if(error.code!=='SURFACE_BUDGET_EXCEEDED'||cap===maxBudget)throw error;}
 }
}
async function reduceOnce(input,{budget,head,targetBudget,maxBudget}){
 if(!Number.isInteger(budget)||!Number.isInteger(head)||head<600||budget<head+1500)throw Error('Invalid geometry budget for the Gameplay profile.');
 await S.ready;
 const src=unpackGameplayGLB(input),P=[],Pr=[],sourceGroups=[];
 const {lo,hi}=boundsOfSource(src);
 const cut=lo[1]+.856*(hi[1]-lo[1]);let original=0;
 (src.json.meshes||[]).forEach((m,j)=>m.primitives.forEach((g,k)=>{
  if((g.mode??4)!==4||g.indices===undefined)throw Error('Expected indexed triangle meshes.');
  const mat=src.json.materials?.[g.material],pos=dataset(src,g.attributes.POSITION),indices=dataset(src,g.indices,true);
  if(indices.length%3||indices.some(i=>i>=pos.length/3))throw Error('Invalid mesh index buffer.');
  const name=mat?.name??'unnamed '+j+':'+k,b=posBounds(pos),span=Math.max(...b.hi.map((v,i)=>v-b.lo[i])),r={g,mat,name,pos,indices,j,k,span};
  const region=classify(name,b,cut);
  sourceGroups.push({...r,region});original+=indices.length/3;
 }));
 // A striped skirt needs its base and trim held to the same accuracy.
 const wardrobeKey=p=>p.mat?.extras?.wardrobe??p.name.split('_')[0];
 const striped=new Set(sourceGroups.filter(p=>/stripe/i.test(p.name)).map(wardrobeKey));
 for(const p of sourceGroups)p.layerSurface=/stripe/i.test(p.name)||(/skirt/i.test(p.name)&&striped.has(wardrobeKey(p)));
 pinFaceTransitions(sourceGroups,cut);
 for(const p of sourceGroups){
  const groups=partition(p,p.region,cut);
  Pr.push({j:p.j,k:p.k,groups});P.push(...groups);
 }
 const headP=P.filter(p=>p.region==='head'),nonHead=P.filter(p=>p.region!=='head');
 const origHead=headP.reduce((a,p)=>a+p.n,0);
 const headGoal=Math.min(head,origHead);
 quotas(headP,headGoal);
 // Split the non-head allowance so hair does not spend the hand/clothing budget.
 const allOther=budget-headGoal;
 // Extra allowance belongs to clothing. Keep at least 75% of the normal
 // hair/body allocation when balancing topology constraints.
 const breakdown={hair:.23,body:.245,wardrobe:.525};
 const by=Object.fromEntries(Object.keys(breakdown).map(k=>[k,nonHead.filter(p=>p.region===k)]));
 const sums=Object.fromEntries(Object.entries(by).map(([k,L])=>[k,L.reduce((a,p)=>a+p.n,0)]));
 const cap=Object.fromEntries(Object.keys(by).map(k=>[k,Math.min(sums[k],Math.floor(Math.min(allOther,GAMEPLAY_TRIANGLES-headGoal)*breakdown[k]))]));
 let unallocated=allOther-Object.values(cap).reduce((a,b)=>a+b,0);
 for(const k of ['wardrobe','body','hair']){const step=Math.min(unallocated,sums[k]-cap[k]);cap[k]+=step;unallocated-=step;}
 for(const [k,L] of Object.entries(by))quotas(L,cap[k]);
 for(const p of P){p.minGoal=(p.region==='hair'||p.region==='body')?Math.max(26,Math.floor(p.goal*.75)):26;p.result=fit(src,p);}
 function sum(L){return L.reduce((a,p)=>a+p.result.ix.length/3,0);}
 // Topological locks can leave one small accessory above allocation. Borrow
 // from the same budget using the largest reducible pieces, never by deleting faces.
 function settle(L,limit){
  for(let round=0;round<6&&sum(L)>limit;round++){
   let excess=sum(L)-limit;
   const donors=L.filter(p=>p.goal>p.minGoal&&p.result.ix.length/3<=p.goal).sort((a,b)=>b.goal-a.goal);
   for(const p of donors){
    if(p.goal<=p.minGoal)continue;
    const candidate=Math.min(p.goal-p.minGoal,Math.max(2,Math.ceil(excess*.65)));
    p.goal-=candidate;
    p.result=fit(src,p);
    excess=sum(L)-limit;if(excess<=0)break;
   }
  }
 }
 settle(headP,headGoal);settle(nonHead,allOther);
 if(sum(headP)>head||sum(P)>budget){const error=Error('A safe simplification could not fit '+sum(P)+' total / '+sum(headP)+' head triangles under the requested caps.');error.code='SURFACE_BUDGET_EXCEEDED';throw error;}
 if(P.some(p=>!p.result.ix.length))throw Error('A component vanished during reduction; the dense export was preserved.');
 const file=makeBinary(src);let portraitClearance=false;
 for(const x of Pr){
  const length=x.groups.reduce((n,p)=>n+p.result.ix.length,0),f=new Uint32Array(length);
  let off=0;for(const p of x.groups){f.set(p.result.ix,off);off+=p.result.ix.length;}
  const part=x.groups[0],offset=portraitSurfaceOffset(src,part);
  portraitClearance ||= !!offset;
  file.setIndices(file.D.meshes[x.j].primitives[x.k],f,offset);
 }
 const triangles=sum(P),headTriangles=sum(headP),report={
  profile:'Gameplay surface-preserving',targetBudget,maxBudget,triangles,headTriangles,original,originalHead:origHead,budget,headBudget:head,
  ...(portraitClearance?{portraitClearanceMaxM:.0026}:{}),
  counts:Object.fromEntries(['head','hair','body','wardrobe'].map(k=>[k,sum(P.filter(p=>p.region===k))])),
  materials:P.map(p=>({component:p.name,region:p.region,original:p.n,triangles:p.result.ix.length/3,weightAwareErrorM:p.result.error,method:p.result.mode}))
 };
 return {buffer:file.finish(report),report};
}
