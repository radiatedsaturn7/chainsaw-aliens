import {connect,activeDesigner} from './browser.mjs';
const b=await connect(),p=await activeDesigner(b);
console.log(await p.evaluate(async()=>{
 const T=await import('/src/ui/characterStudio/vendor/three.module.js'),d=designer,c=d.character,def=d.snapshot(),shell=def.hairstyle.volume.shell;
 if(window.crownFlowTrial){c.root.remove(crownFlowTrial);crownFlowTrial.geometry.dispose();}
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,root=rgb(def.hairstyle.outerLayer.rootColor),tip=rgb(def.hairstyle.outerLayer.tipColor);
 const source=c.parts.find(x=>x.name==='Hair_primary_mass'),surface=new T.Mesh(source.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));surface.updateMatrixWorld();
 const origin=new T.Vector3(...shell.center),ray=new T.Raycaster(),pos=[],uv=[],idx=[],si=[],sw=[],colors=[];
 const steps=24,cols=4,locks=9,head=c.bones.findIndex(x=>x.name==='head');
 for(const side of [-1,1])for(let lock=0;lock<locks;lock++){
  const start=pos.length/3,z0=-.65+lock/(locks-1)*1.3+Math.sin(lock*6.7)*.045;
  for(let j=0;j<=steps;j++)for(let k=0;k<=cols;k++){
   const t=j/steps,q=k/cols,angle=.28+.09*Math.sin(z0*3)+side*(t*(side>0?.85:1.4)+Math.sin(lock*2.7)*t*.065),z=z0+(q-.5)*.27*(1-.65*t*t)+Math.sin(t*Math.PI)*(.12+side*.15+Math.sin(lock*2.5)*.08);
   const dir=new T.Vector3(Math.sin(angle),Math.cos(angle),z).normalize();ray.set(origin,dir);
   const hit=ray.intersectObject(surface,false).at(-1);if(!hit)throw Error('Missing crown envelope intersection');
   const point=hit.point.clone().addScaledVector(dir,.003+(lock%2)*.0006+Math.sin(t*Math.PI)*(.001+Math.sin(lock*2.7)*.0006)-.005*Math.max(0,(t-.72)/.28)**2);
   pos.push(...point.toArray());uv.push((.025+.95*q)/4,1-(.12+.65*t)/2);si.push(head,0,0,0);sw.push(1,0,0,0);colors.push(...root.map((q,k)=>linear(q*(1-t*.65)+tip[k]*t*.65)/Math.max(.001,linear(([48,30,31][k]*(1-t)+[91,56,47][k]*t)/255))),1);
   if(j&&k){const n=start+j*(cols+1)+k;idx.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new T.SkinnedMesh(g,c.mats.hairstrands.clone());mesh.material.vertexColors=true;mesh.name='CrownFlowTrial';mesh.bind(c.skeleton||source.skeleton,source.bindMatrix);c.root.add(mesh);surface.material.dispose();window.crownFlowTrial=mesh;
 return {triangles:idx.length/3,locks:locks*2};
}));await b.close();
