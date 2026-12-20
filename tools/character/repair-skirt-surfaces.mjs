import fs from 'node:fs';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {smoothSkirtRows,smoothSkirtWeights} from '../../src/ui/characterStudio/skirt-surface.js';
import {nearestSurface} from '../../src/ui/characterStudio/surface-fitting.js';
const dir='artifacts/cait-skirts';
function repair(parts){
const original=structuredClone(parts.find(p=>p.name==='Cheer_skirt'));
for(const p of parts){if(p.name==='Casual_denim_skirt'){smoothSkirtRows(p,64,16,{passes:0});smoothSkirtWeights(p,64,16,{passes:8});}if(p.name==='Cheer_skirt'){smoothSkirtRows(p,192,32,{startRow:4});smoothSkirtWeights(p,192,32,{startRow:4});}if(p.name==='Reporter2_skirt'){smoothSkirtRows(p,128,40);smoothSkirtWeights(p,128,40);}if(p.name==='Nevan_skirt'){smoothSkirtRows(p,112,64,{closed:false});smoothSkirtWeights(p,112,64,{closed:false,passes:24});}}
const skirt=parts.find(p=>p.name==='Cheer_skirt'),query=nearestSurface(original);
for(const p of parts.filter(p=>p.name.startsWith('Cheer_')&&p!==skirt)){
 for(let i=0;i<p.position.length;i+=3){const h=query(p.position.slice(i,i+3),.01);if(!h)throw Error('Unattached skirt stripe');for(let k=0;k<3;k++)p.position[i+k]+=h.ids.reduce((sum,id,j)=>sum+(skirt.position[id*3+k]-original.position[id*3+k])*h.weights[j],0);const w=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=skirt.skinIndex[id*4+k];w.set(b,(w.get(b)||0)+skirt.skinWeight[id*4+k]*h.weights[j]);}});const top=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);while(top.length<4)top.push([0,0]);const sum=top.reduce((s,p)=>s+p[1],0);for(let k=0;k<4;k++){p.skinIndex[i/3*4+k]=top[k][0];p.skinWeight[i/3*4+k]=top[k][1]/sum;}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.position,3));geo.setIndex(p.index);geo.computeVertexNormals();p.normal=Array.from(geo.attributes.normal.array);geo.dispose();
}
return parts;
}
if(process.argv.includes('--authoring')){
 const file='src/ui/characterStudio/assets/character.json',data=JSON.parse(fs.readFileSync(file));
 const names=new Set(JSON.parse(fs.readFileSync(dir+'/surface-input.json')).map(p=>p.name));
 repair(data.meshes.filter(p=>names.has(p.name)));fs.writeFileSync(file,JSON.stringify(data));
}else fs.writeFileSync(dir+'/surface-output.json',JSON.stringify(repair(JSON.parse(fs.readFileSync(dir+'/surface-input.json')))));
