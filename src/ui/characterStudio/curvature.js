// Signed, edge-normalized Laplacian curvature proxy; diagnostic only, never exported.
import * as T from './vendor/three.module.js';
export function curvatureColors(geometry,materialIndices){
 const p=geometry.attributes.position,n=geometry.attributes.normal,indices=geometry.index,ids=new Map(),vertices=[],aliases=new Map(),adj=[];
 for(const group of geometry.groups){if(!materialIndices.has(group.materialIndex))continue;for(let j=group.start;j<group.start+group.count;j++){const id=indices.getX(j),key=[p.getX(id),p.getY(id),p.getZ(id)].map(v=>Math.round(v*1e6)).join(',');if(!ids.has(key)){ids.set(key,vertices.length);vertices.push([p.getX(id),p.getY(id),p.getZ(id)]);adj.push(new Set())}aliases.set(id,ids.get(key));}for(let j=group.start;j<group.start+group.count;j+=3){const t=[0,1,2].map(k=>aliases.get(indices.getX(j+k)));for(let k=0;k<3;k++){adj[t[k]].add(t[(k+1)%3]);adj[t[(k+1)%3]].add(t[k])}}}
 const colors=new Float32Array(p.count*3);colors.fill(.5);
 for(const [id,key] of aliases){const q=vertices[key],neighbors=[...adj[key]];if(!neighbors.length)continue;const delta=[0,0,0];let edge=0;for(const j of neighbors){const v=vertices[j];edge+=Math.hypot(...v.map((x,k)=>x-q[k]));for(let k=0;k<3;k++)delta[k]+=(v[k]-q[k])/neighbors.length}edge/=neighbors.length;let h=-(delta[0]*n.getX(id)+delta[1]*n.getY(id)+delta[2]*n.getZ(id))/(edge||1);h=Math.max(-1,Math.min(1,h*5));const color=h>0?[.65+.35*h,.65*(1-h),.65*(1-h)]:[.65*(1+h),.65*(1+h),.65-.35*h];colors.set(color,id*3)}
 return new T.BufferAttribute(colors,3);
}
