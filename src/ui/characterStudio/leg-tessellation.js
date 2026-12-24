import * as T from './vendor/three.module.js';
// Add curved edge samples only where a long leg edge can visibly facet.
// Original vertices are fixed. New UVs and bone influences interpolate the
// original edge; a capped Phong projection rounds the intervening silhouette.
export function refineLegSurface(g,{maxEdge=.025,rounding=.0012,minY=.10,maxY=.79,preserveNormals=false}={}){
 const a=g.attributes,arrays=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,Array.from(v.array)])),p=arrays.position,n=arrays.normal,edges=new Map(),indices=[];
 const pos=i=>new T.Vector3(...p.slice(i*3,i*3+3));
 function midpoint(i,j){const key=i<j?i+','+j:j+','+i;if(edges.has(key))return edges.get(key);const A=pos(i),B=pos(j);if(A.y<minY||B.y<minY||A.y>maxY||B.y>maxY||A.distanceTo(B)<maxEdge){edges.set(key,null);return null;}
 const mid=A.clone().add(B).multiplyScalar(.5),na=new T.Vector3(...n.slice(i*3,i*3+3)).normalize(),nb=new T.Vector3(...n.slice(j*3,j*3+3)).normalize();const shift=na.clone().multiplyScalar(-na.dot(mid.clone().sub(A))*.5).addScaledVector(nb,-nb.dot(mid.clone().sub(B))*.5);if(shift.length()>rounding)shift.setLength(rounding);mid.add(shift);const id=p.length/3;
 for(const[k,v]of Object.entries(a)){const size=v.itemSize;arrays[k].push(...Array.from({length:size},(_,c)=>(arrays[k][i*size+c]+arrays[k][j*size+c])*.5));}
 arrays.position.splice(id*3,3,...mid.toArray());const weights=new Map();for(const v of [i,j])for(let k=0;k<4;k++){const b=arrays.skinIndex[v*4+k];weights.set(b,(weights.get(b)||0)+arrays.skinWeight[v*4+k]*.5);}const w=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const sum=w.reduce((s,v)=>s+v[1],0);arrays.skinIndex.splice(id*4,4,...w.map(v=>v[0]));arrays.skinWeight.splice(id*4,4,...w.map(v=>v[1]/sum));edges.set(key,id);return id;
 }
 for(let k=0;k<g.index.count;k+=3){const [A,B,C]=Array.from(g.index.array.slice(k,k+3)),ab=midpoint(A,B),bc=midpoint(B,C),ca=midpoint(C,A),count=[ab,bc,ca].filter(x=>x!==null).length;
 if(!count)indices.push(A,B,C);else if(count===3)indices.push(A,ab,ca,ab,B,bc,ca,bc,C,ab,bc,ca);else if(count===1){if(ab!==null)indices.push(A,ab,C,ab,B,C);else if(bc!==null)indices.push(B,bc,A,bc,C,A);else indices.push(C,ca,B,ca,A,B);}else if(ab===null)indices.push(C,ca,bc,ca,A,B,ca,B,bc);else if(bc===null)indices.push(A,ab,ca,ab,B,C,ab,C,ca);else indices.push(B,bc,ab,bc,C,A,bc,A,ab);}
 for(const[k,v]of Object.entries(a))g.setAttribute(k,new T.BufferAttribute(new v.array.constructor(arrays[k]),v.itemSize,v.normalized));g.setIndex(indices);if(preserveNormals)g.normalizeNormals();else g.computeVertexNormals();return g;
}
