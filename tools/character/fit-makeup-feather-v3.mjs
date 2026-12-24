import {readFile,writeFile} from 'node:fs/promises';import{dialoguePage}from './dialogue-cdp.mjs';
const out='artifacts/cait-makeup-feather-fit-v3',c=JSON.parse(await readFile('artifacts/cait-makeup-feather-fit-v2/candidate.json'));
await writeFile(out+'/previous.json',JSON.stringify(c,null,2));
c.textureRegistration.face=c.textureRegistration.face.filter(r=>r.kind!=='surfacePatch');
await writeFile(out+'/before.json',JSON.stringify(c,null,2));
const p=await dialoguePage();
const patches=await p.evaluate(async()=>{
 const T=await import('/src/ui/characterStudio/vendor/three.module.js'),d=designer;
 d.renderer.setAnimationLoop(null);d.runtime.pose(d.character,'idle',0);d.applyDiagnostic();d.camera.position.set(0,1.575,.40);d.camera.lookAt(0,1.57,.08);d.camera.updateProjectionMatrix();d.camera.updateMatrixWorld(true);d.scene.updateMatrixWorld(true);d.character.skeleton.update();
 const face=d.character.parts.find(x=>x.name==='Classic_body_face'),g=face.geometry.clone(),pos=g.attributes.position,v=new T.Vector3();
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);face.applyBoneTransform(i,v);v.applyMatrix4(face.matrixWorld);pos.setXYZ(i,v.x,v.y,v.z);}g.computeBoundingSphere();g.computeBoundingBox();const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld(true);
 const ray=new T.Raycaster(),uv=(x,y)=>{ray.setFromCamera(new T.Vector2(x/800*2-1,1-y/950*2),d.camera);const h=ray.intersectObject(mesh)[0];return h?[h.uv.x,1-h.uv.y]:null;},patches=[];
 // Restrict to the LOWER outer tails. Each correspondence stays on the exact same screen row.
 for(const cfg of [{name:'left',x0:5,x1:285,y0:514,y1:658,cx:140,cy:545,sign:-1},{name:'right',x0:535,x1:815,y0:508,y1:652,cx:700,cy:539,sign:1}]){
 const vertices=[],grid=[],triangles=[];for(let y=cfg.y0;y<=cfg.y1;y+=4){const row=[];for(let x=cfg.x0;x<=cfg.x1;x+=4){const wx=Math.max(0,1-((x-cfg.cx)/175)**2),wy=Math.max(0,1-((y-cfg.cy)/125)**2),edge=Math.min(1,(y-cfg.y0)/10,(cfg.y1-y)/10,(x-cfg.x0)/15,(cfg.x1-x)/15),sx=Math.max(cfg.x0,Math.min(cfg.x1,x+cfg.sign*65*wx*wy*Math.max(0,edge))),to=uv(x,y),from=uv(sx,y);if(!to||!from||Math.hypot(to[0]-from[0],to[1]-from[1])>.04){row.push(-1);continue;}row.push(vertices.length);vertices.push({to,from,referenceTo:[x,y],referenceFrom:[sx,y]});}grid.push(row);}
 for(let y=0;y<grid.length-1;y++)for(let x=0;x<grid[y].length-1;x++){const a=grid[y][x],b=grid[y][x+1],c=grid[y+1][x],e=grid[y+1][x+1];for(const ids of [[a,b,c],[b,e,c]])if(ids.every(i=>i>=0)&&ids.every(i=>ids.every(j=>Math.hypot(...vertices[i].to.map((n,k)=>n-vertices[j].to[k]))<.025)))triangles.push(...ids);}
 // Fade displacement to zero at clipped UV-patch boundaries, including chart discontinuities.
 const edges=new Map(),neighbors=vertices.map(()=>new Set());for(let t=0;t<triangles.length;t+=3)for(let j=0;j<3;j++){const a=triangles[t+j],b=triangles[t+(j+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(',');edges.set(key,(edges.get(key)||0)+1);neighbors[a].add(b);neighbors[b].add(a);}const dist=vertices.map(()=>Infinity),queue=[];for(const [e,count]of edges)if(count===1)for(const i of e.split(',').map(Number))if(dist[i]!==0){dist[i]=0;queue.push(i);}for(let q=0;q<queue.length;q++)for(const j of neighbors[queue[q]])if(dist[j]>dist[queue[q]]+1){dist[j]=dist[queue[q]]+1;queue.push(j);}vertices.forEach((v,i)=>{const w=Math.min(1,dist[i]/3);v.from=v.from.map((n,k)=>v.to[k]+(n-v.to[k])*w);v.referenceFrom[0]=v.referenceTo[0]+(v.referenceFrom[0]-v.referenceTo[0])*w;});
 patches.push({kind:'surfacePatch',name:'lower eyeliner and smoky feather '+cfg.name,vertices,triangles,referenceFrame:[800,950]});}
 g.dispose();mesh.material.dispose();return patches;
});c.textureRegistration.face.push(...patches);c.name='Cait — stronger inward fit of complete lower outer makeup';await writeFile(out+'/candidate.json',JSON.stringify(c,null,2));console.log(patches.map(x=>({name:x.name,triangles:x.triangles.length/3})));p.close();
