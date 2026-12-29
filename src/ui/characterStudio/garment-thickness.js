// Close a fitted fabric patch with a thin backing and side walls. Front topology,
// UVs and skin weights are retained; no detached decoration is introduced.
export function solidifyGarment(mesh,thickness){
 if(!Number.isFinite(thickness)||thickness<=0||thickness>.01)throw Error('Invalid garment thickness');
 const n=mesh.position.length/3,normal=new Float64Array(n*3),edges=new Map(),front=mesh.index.slice();
 for(let i=0;i<front.length;i+=3){const ids=front.slice(i,i+3),[a,b,c]=ids.map(j=>mesh.position.slice(j*3,j*3+3)),u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  for(const id of ids)for(let k=0;k<3;k++)normal[id*3+k]+=cross[k];
  for(let j=0;j<3;j++){const a=ids[j],b=ids[(j+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(',');const e=edges.get(key);if(e)e.count++;else edges.set(key,{a,b,count:1});}
 }
 for(let i=0;i<n;i++){const length=Math.hypot(...normal.slice(i*3,i*3+3))||1;mesh.position.push(...[0,1,2].map(k=>mesh.position[i*3+k]-normal[i*3+k]/length*thickness));mesh.uv.push(...mesh.uv.slice(i*2,i*2+2));mesh.skinIndex.push(...mesh.skinIndex.slice(i*4,i*4+4));mesh.skinWeight.push(...mesh.skinWeight.slice(i*4,i*4+4));if(mesh.color){const stride=mesh.color.length/(i+n);mesh.color.push(...mesh.color.slice(i*stride,i*stride+stride));}}
 for(let i=0;i<front.length;i+=3)mesh.index.push(front[i]+n,front[i+2]+n,front[i+1]+n);
 for(const {a,b,count} of edges.values())if(count===1)mesh.index.push(a,a+n,b+n,a,b+n,b);
 return mesh;
}
