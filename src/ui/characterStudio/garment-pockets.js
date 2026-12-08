import {captureStitchBoundary} from './surface-maps.js';
import {buildStitches} from './garment-stitches.js';
import * as T from './vendor/three.module.js';
import {frontSurface} from './surface-fitting.js';
import {subdivideGarment} from './garment-subdivision.js';
import {solidifyGarment} from './garment-thickness.js';
export function buildPockets(data,target,configs=[]){
 if(!Array.isArray(configs)||configs.length>16)throw Error('At most 16 pockets');
 for(const c of configs){if(c.continuousUV!==undefined&&typeof c.continuousUV!=='boolean')throw Error('Invalid pocket UV layout');if(typeof c.name!=='string'||c.name===target.name||!['front','rear'].includes(c.side)||c.clearance!==undefined&&(!Number.isFinite(c.clearance)||c.clearance<.0008||c.clearance>.01))throw Error('Invalid pocket attachment');if(!Array.isArray(c.outline)||c.outline.length<3||c.outline.length>32||c.outline.some(p=>p.length!==2||p.some(v=>!Number.isFinite(v))))throw Error('Pocket requires a finite outline');
 const sign=c.side==='rear'?-1:1,query=frontSurface(target,.025,sign),m={name:c.name,material:c.material||target.material,position:c.outline.flatMap(p=>[...p,0]),uv:c.outline.flat(),index:T.ShapeUtils.triangulateShape(c.outline.map(p=>new T.Vector2(...p)),[]).flat(),skinIndex:c.outline.flatMap(()=>[0,0,0,0]),skinWeight:c.outline.flatMap(()=>[1,0,0,0])};
 subdivideGarment(m,3);for(let i=0;i<m.position.length;i+=3){const p=m.position.slice(i,i+3),h=query(p);if(!h)throw Error('Pocket outline leaves support garment: '+c.name);m.position[i+2]=h.point[2]+sign*(c.clearance??.0018);const weights=new Map();for(let j=0;j<3;j++)for(let k=0;k<4;k++){const id=target.skinIndex[h.ids[j]*4+k];weights.set(id,(weights.get(id)||0)+target.skinWeight[h.ids[j]*4+k]*h.weights[j]);}const ordered=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);while(ordered.length<4)ordered.push([0,0]);const total=ordered.reduce((v,p)=>v+p[1],0)||1;m.skinIndex.splice(i/3*4,4,...ordered.map(p=>p[0]));m.skinWeight.splice(i/3*4,4,...ordered.map(p=>p[1]/total));for(let k=0;k<2;k++)m.uv[i/3*2+k]=c.continuousUV?p[k]*10:h.ids.reduce((v,id,j)=>v+target.uv[id*2+k]*h.weights[j],0);}
 // Explicit orientation makes the backing offset point into the garment on both sides.
 for(let i=0;i<m.index.length;i+=3){const [a,b,c]=m.index.slice(i,i+3).map(id=>m.position.slice(id*3,id*3+3));if(((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*sign<0)[m.index[i+1],m.index[i+2]]=[m.index[i+2],m.index[i+1]];}
 if(c.stitching?.mode==='texture'){const min=[0,1].map(k=>Math.min(...c.outline.map(p=>p[k]))),max=[0,1].map(k=>Math.max(...c.outline.map(p=>p[k])));for(let i=0;i<m.uv.length;i++)m.uv[i]=.025+.95*(m.position[Math.floor(i/2)*3+i%2]-min[i%2])/(max[i%2]-min[i%2]);captureStitchBoundary(m);}else if(c.stitching){const thread=buildStitches(m,c.stitching);data.meshes=data.meshes.filter(x=>x.name!==thread.name);data.meshes.push(thread);}solidifyGarment(m,.0008);data.meshes=data.meshes.filter(x=>x.name!==m.name);data.meshes.push(m);
 }
}
