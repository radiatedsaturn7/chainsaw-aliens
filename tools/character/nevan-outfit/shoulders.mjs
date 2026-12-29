import {nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
// Round the clipped armhole boundary and bring the upper fabric close to the shoulder.
export function cleanShoulders(mesh,anatomy,{region=null,clearance=.003}={}){
 const key=i=>mesh.position.slice(i*3,i*3+3).map(x=>Math.round(x*1e6)).join(','),groups=new Map(),edges=new Map();
 for(let i=0;i<mesh.position.length/3;i++){const k=key(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i);}
 for(let i=0;i<mesh.index.length;i+=3)for(let n=0;n<3;n++){const a=key(mesh.index[i+n]),b=key(mesh.index[i+(n+1)%3]);if(a===b)continue;const k=[a,b].sort().join('|');const edge=edges.get(k)||{a,b,count:0};edge.count++;edges.set(k,edge);}
 const neighbors=new Map();for(const {a,b,count} of edges.values())if(count===1){for(const [x,y]of [[a,b],[b,a]]){if(!neighbors.has(x))neighbors.set(x,new Set());neighbors.get(x).add(y);}}
 const positions=new Map([...groups].map(([k,ids])=>[k,mesh.position.slice(ids[0]*3,ids[0]*3+3)]));
 const amount=region||(p=>Math.max(0,Math.min(1,(p[1]-1.30)/.07))*Math.max(0,Math.min(1,(Math.abs(p[0])-.055)/.045)));
 for(let pass=0;pass<8;pass++){const updates=[];for(const [k,near]of neighbors){const p=positions.get(k),f=amount(p)*.4;if(!f||near.size!==2)continue;const q=[...near].map(k=>positions.get(k));updates.push([k,p.map((x,n)=>x*(1-f)+(q[0][n]+q[1][n])*.5*f)]);}for(const [k,p]of updates)positions.set(k,p);}
 const surface=nearestSurface(anatomy);
 for(const [k,ids]of groups){let p=positions.get(k),f=amount(p);if(!f)continue;const h=surface(p,.06);if(!h)continue;p=p.map((x,n)=>x*(1-f)+(h.point[n]+h.normal[n]*clearance)*f);
 const weights=new Map();h.ids.forEach((id,j)=>{for(let n=0;n<4;n++){const b=anatomy.skinIndex[id*4+n];weights.set(b,(weights.get(b)||0)+anatomy.skinWeight[id*4+n]*h.weights[j]);}});
 for(const i of ids){mesh.position.splice(i*3,3,...p);const blended=new Map([...weights].map(([b,w])=>[b,w*f]));for(let n=0;n<4;n++){const b=mesh.skinIndex[i*4+n];blended.set(b,(blended.get(b)||0)+mesh.skinWeight[i*4+n]*(1-f));}const pairs=[...blended].sort((a,b)=>b[1]-a[1]).slice(0,4);while(pairs.length<4)pairs.push([0,0]);const total=pairs.reduce((s,p)=>s+p[1],0);mesh.skinIndex.splice(i*4,4,...pairs.map(p=>p[0]));mesh.skinWeight.splice(i*4,4,...pairs.map(p=>p[1]/total));}
 }
 delete mesh.normal;return mesh;
}
