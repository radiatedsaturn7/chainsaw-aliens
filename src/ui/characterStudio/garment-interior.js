import * as T from './vendor/three.module.js';
// A separate inward-facing fabric surface, joined to the outer shell at each
// actual open edge. Coincident UV-seam vertices are treated as one edge.
export function garmentInterior(mesh,thickness=.0015){
 const inner=structuredClone(mesh);inner.name=mesh.name+'_lining';
 if(!inner.normal){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(mesh.position,3));g.setIndex(mesh.index);g.computeVertexNormals();inner.normal=Array.from(g.attributes.normal.array);g.dispose();}
 for(let i=0;i<inner.position.length;i++){inner.position[i]-=inner.normal[i]*thickness;inner.normal[i]*=-1;}
 for(let i=0;i<inner.index.length;i+=3)[inner.index[i+1],inner.index[i+2]]=[inner.index[i+2],inner.index[i+1]];
 const rim={name:mesh.name+'_edge',material:mesh.material,position:[],normal:[],uv:[],skinIndex:[],skinWeight:[],index:[]},edges=new Map();
 const key=i=>mesh.position.slice(i*3,i*3+3).map(v=>Math.round(v*1e6)).join(',');
 for(let i=0;i<mesh.index.length;i+=3)for(let j=0;j<3;j++){const a=mesh.index[i+j],b=mesh.index[i+(j+1)%3],ka=key(a),kb=key(b);if(ka===kb)continue;const k=[ka,kb].sort().join('|');if(edges.has(k))edges.get(k).count++;else edges.set(k,{a,b,count:1});}
 for(const {a,b,count}of edges.values())if(count===1){const offset=rim.position.length/3;for(const [m,id]of [[mesh,a],[mesh,b],[inner,b],[inner,a]])for(const [field,size]of [['position',3],['uv',2],['skinIndex',4],['skinWeight',4]])rim[field].push(...m[field].slice(id*size,id*size+size));rim.index.push(offset,offset+1,offset+2,offset,offset+2,offset+3);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(rim.position,3));geo.setIndex(rim.index);geo.computeVertexNormals();rim.normal=Array.from(geo.attributes.normal.array);geo.dispose();
 return [inner,rim].filter(m=>m.index.length);
}
