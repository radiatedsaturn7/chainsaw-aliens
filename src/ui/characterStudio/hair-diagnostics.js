// Local ribbon defects, not a proof that an entire hairstyle is collision-free.
export function auditRibbon(mesh){
 const p=mesh.position,ix=mesh.index,sub=(a,b)=>a.map((v,k)=>v-b[k]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],normals=[],edges=new Map();let degenerate=0,foldedPairs=0;
 for(let t=0;t<ix.length;t+=3){const ids=ix.slice(t,t+3),v=ids.map(i=>p.slice(i*3,i*3+3)),n=cross(sub(v[1],v[0]),sub(v[2],v[0])),length=Math.hypot(...n);if(length<1e-12)degenerate++;normals.push(n.map(x=>x/(length||1)));for(let k=0;k<3;k++){const a=ids[k],b=ids[(k+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(',');if(edges.has(key)){const prev=normals[edges.get(key)];if(prev.reduce((s,v,i)=>s+v*normals.at(-1)[i],0)<0)foldedPairs++;}else edges.set(key,t/3);}}
 return {mesh:mesh.name,triangles:ix.length/3,degenerate,foldedAdjacentPairs:foldedPairs,finite:p.every(Number.isFinite),scope:'Adjacent triangle reversals; does not detect nonlocal self-intersections'};
}
