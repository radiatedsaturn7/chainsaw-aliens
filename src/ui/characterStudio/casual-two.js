import {completeSkirtCoverage} from './dress-coverage.js';
import {smoothSkirtRows,smoothSkirtWeights} from './skirt-surface.js';
import {shortsFray} from './denim-fray.js';
import {nearestSurface} from './surface-fitting.js';
import {radialSurface} from './garment-attachment.js';
// Clip triangles against continuous design fields. Interpolating all source
// attributes preserves texture registration and normalized skeletal weights.
const smoothSourceCache=new WeakMap();
function smoothSource(mesh){
 if(smoothSourceCache.has(mesh))return smoothSourceCache.get(mesh);
 const sums=new Map(),keys=[];
 for(let i=0;i<mesh.position.length;i+=3)keys.push(mesh.position.slice(i,i+3).map(x=>Math.round(x*100000)).join(','));
 for(let i=0;i<mesh.index.length;i+=3){const ids=mesh.index.slice(i,i+3),p=ids.map(id=>mesh.position.slice(id*3,id*3+3)),a=p[1].map((x,k)=>x-p[0][k]),b=p[2].map((x,k)=>x-p[0][k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];for(const id of ids){const v=sums.get(keys[id])||[0,0,0];for(let k=0;k<3;k++)v[k]+=n[k];sums.set(keys[id],v);}}
 const normal=keys.flatMap(key=>{const n=sums.get(key)||[0,1,0],length=Math.hypot(...n)||1;return n.map(x=>x/length);});
 const result={...mesh,normal};smoothSourceCache.set(mesh,result);return result;
}
export function clipGarment(mesh,field,name=mesh.name){
 // Preserve the uncut surface's shading across new boundary triangles.
 mesh=smoothSource(mesh);
 const sizes={position:3,normal:3,uv:2,skinIndex:4,skinWeight:4},out={name,material:mesh.material,index:[]};
 if(mesh.color)sizes.color=mesh.color.length/(mesh.position.length/3);
 for(const key of Object.keys(sizes))out[key]=[];
 const vertex=i=>Object.fromEntries(Object.entries(sizes).map(([k,n])=>[k,mesh[k].slice(i*n,i*n+n)]));
 function mix(a,b,t){const v={};for(const[k,n]of Object.entries(sizes))v[k]=a[k].map((x,i)=>x+(b[k][i]-x)*t);
 const weights=new Map();for(const [p,f]of [[a,1-t],[b,t]])p.skinIndex.forEach((id,i)=>weights.set(id,(weights.get(id)||0)+p.skinWeight[i]*f));
 const w=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const sum=w.reduce((s,p)=>s+p[1],0);v.skinIndex=w.map(p=>p[0]);v.skinWeight=w.map(p=>p[1]/sum);return v;}
 for(let k=0;k<mesh.index.length;k+=3){const polygon=mesh.index.slice(k,k+3).map(vertex),points=[];
 for(let j=0;j<3;j++){const a=polygon[j],b=polygon[(j+1)%3],fa=field(a.position),fb=field(b.position);if(fa>=0)points.push(a);if((fa>=0)!==(fb>=0))points.push(mix(a,b,fa/(fa-fb)));}
 for(let j=1;j<points.length-1;j++)for(const v of [points[0],points[j],points[j+1]]){out.index.push(out.position.length/3);for(const key of Object.keys(sizes))out[key].push(...v[key]);}}
 return out;
}
const clip=clipGarment;
export function casualTwoMeshes(data,settings={},skirt=false,dark=false){
 const boots=skirt&&(dark?settings.blackSkirtBoots:settings.skirtBoots)===true;
 const hem=skirt?(settings.skirtHem??.72):(settings.shortsHem??.755),source=data.meshes.filter(m=>!m.name.startsWith('Classic'));
 const extras=boots?data.meshes.filter(m=>/^Classic_boot_shaft_[LR]$/.test(m.name)).map(m=>({...m,name:m.name.replace('Classic_','Casual_'),material:dark?'blackBootShaft':m.material})):[];const result=source.map(m=>{
 if(boots&&m.name==='Casual_shoes'){const boot=data.meshes.find(m=>m.name==='Classic_boots');return {...boot,name:'Casual_shoes',material:dark?'blackBootLeather':boot.material};}
 if(m.name==='Casual_jeans'){if(skirt)return denimSkirt(m,hem,dark);const shorts=clip(m,p=>p[1]-hem,'Casual_denim_shorts');shorts.material='denimShorts';if(settings.frayedHem!==false)extras.push(shortsFray(shorts,hem));return shorts;}
 if(m.name==='Casual_shirt'){const top=clip(m,p=>{
 const [x,y,z]=p,side=.103+.065*Math.max(0,Math.min(1,(1.34-y)/.12));
 const neck=(z>0?1.323:1.365)+.10*(Math.abs(x)/.073)**2;
 return Math.min(side-Math.abs(x),neck-y);
 },'Casual_tank_top');const query=nearestSurface(data.anatomy);for(let i=0;i<top.position.length;i+=3){const p=top.position.slice(i,i+3);if(p[1]<1.35)continue;const h=query(p,.065);if(!h)continue;const t=Math.min(1,(p[1]-1.35)/.05);for(let k=0;k<3;k++)top.position[i+k]=p[k]+(h.point[k]+h.normal[k]*.004-p[k])*t;}if(skirt)top.material=dark?'cottonRed':'cottonPink';return top;}return m;
 }).concat(extras,[clip(data.anatomy,p=>Math.min(hem+.018-p[1],p[1]-(boots?.215:.10)),'Casual_exposed_legs')]);return completeSkirtCoverage(result,data.anatomy,data.meshes.find(m=>m.name==='Casual_jeans'));
}

function denimSkirt(jeans,hem,dark){
 const query=radialSurface(jeans),m={name:'Casual_denim_skirt',material:dark?'blackDenim':'skirtDenim',position:[],uv:[],skinIndex:[],skinWeight:[],index:[]},steps=64,rows=16;
 const sampleUV=h=>[0,1].map(k=>h.ids.reduce((v,id,j)=>v+jeans.uv[id*2+k]*h.weights[j],0));
 for(let row=0;row<=rows;row++){const y=.932-(.932-hem)*row/rows;for(let j=0;j<=steps;j++){
  const angle=j/steps*Math.PI*2,h=query(angle,Math.min(.90,Math.max(y,.845)))||query(angle,.87);if(!h)throw Error('Skirt attachment misses denim hip');
  const release=Math.max(0,(.845-y)/(.845-hem)),radius=h.distance*(1-Math.max(0,y-.90)*1.2)+.003+release*.022;
  m.position.push(Math.sin(angle)*radius,y,Math.cos(angle)*radius);
  const uv=sampleUV(h),above=query(angle,.87);if(y<.845&&above){const up=sampleUV(above);for(let k=0;k<2;k++)uv[k]+=(uv[k]-up[k])*(.845-y)/.025;}
  m.uv.push(...uv);const weights=new Map();h.ids.forEach((id,n)=>{for(let k=0;k<4;k++){const b=jeans.skinIndex[id*4+k];weights.set(b,(weights.get(b)||0)+jeans.skinWeight[id*4+k]*h.weights[n]);}});const w=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const total=w.reduce((s,x)=>s+x[1],0);m.skinIndex.push(...w.map(x=>x[0]));m.skinWeight.push(...w.map(x=>x[1]/total));
  if(row&&j){const i=row*(steps+1)+j;m.index.push(i-steps-2,i,i-steps-1,i-steps-2,i-1,i);}
 }}smoothSkirtRows(m,steps,rows,{passes:0});smoothSkirtWeights(m,steps,rows,{passes:8});return m;
}
