import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';
import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
export function fitBelt(meshes){
 const joined={position:[],index:[],skinIndex:[],skinWeight:[]};for(const name of ['Shearling_coat','Shearling_front_panel']){const m=meshes.find(m=>m.name===name),base=joined.position.length/3;joined.position.push(...m.position);joined.index.push(...m.index.map(i=>i+base));joined.skinIndex.push(...m.skinIndex);joined.skinWeight.push(...m.skinWeight);}
 const surface=radialSurface(joined);
 const buckle=meshes.find(m=>m.name==='Shearling_belt_buckle');
 if(buckle){Object.assign(buckle,{position:[],uv:[],index:[],skinIndex:[],skinWeight:[]});
  for(const [x,y,w,h] of [[0,1.050,.038,.003],[0,1.076,.038,.003],[-.0175,1.063,.003,.026],[.0175,1.063,.003,.026],[0,1.063,.003,.026]]){
   const geo=new T.BoxGeometry(w,h,.003);geo.translate(x,y,.2);const base=buckle.position.length/3;buckle.position.push(...geo.attributes.position.array);buckle.uv.push(...geo.attributes.uv.array);buckle.index.push(...Array.from(geo.index.array,i=>i+base));for(let i=0;i<geo.attributes.position.count;i++){buckle.skinIndex.push(0,0,0,0);buckle.skinWeight.push(1,0,0,0);}geo.dispose();
  }
 }

 for(const m of meshes.filter(m=>m.name==='Shearling_belt'||m.name==='Shearling_belt_buckle')){for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3),a=Math.atan2(x,z),h=surface(a,y);if(!h)continue;const clearance=m.name.endsWith('buckle')?.007:.003;m.position[i]=h.point[0]+Math.sin(a)*clearance;m.position[i+2]=h.point[2]+Math.cos(a)*clearance;const map=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=joined.skinIndex[id*4+k];map.set(b,(map.get(b)||0)+joined.skinWeight[id*4+k]*h.weights[j]);}});const w=[...map].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const sum=w.reduce((s,p)=>s+p[1],0);m.skinIndex.splice(i/3*4,4,...w.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...w.map(p=>p[1]/sum));}delete m.normal;}
}
