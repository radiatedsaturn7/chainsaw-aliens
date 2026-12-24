import {writeFile,mkdir} from 'node:fs/promises';
import {connect} from './browser.mjs';
const b=await connect(),p=b.contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('designer.html'));
if(!p)throw Error('Keep the capture page open with KEEP_CHARACTER=1');
const out=process.env.CHARACTER_EXPORT_ROOT||'artifacts/volume-pass/volume';await mkdir(out,{recursive:true});
try{
 const result=await p.evaluate(async()=>{
  const d=designer,T=await import('/src/ui/characterStudio/vendor/three.module.js'),c=d.character;
  const cam=[[.14,1.55,.42],[0,1.36,.02]];d.camera.position.set(...cam[0]);d.camera.lookAt(...cam[1]);d.camera.updateMatrixWorld();
  const ray=new T.Raycaster(),parts=c.mesh.userData.materialParts;
  const pixels=[[743,727],[12,587],[734,710]];
  return pixels.map(([x,y])=>{ray.setFromCamera(new T.Vector2(x/900*2-1,1-y/1000*2),d.camera);return {pixel:[x,y],hits:ray.intersectObject(c.mesh).slice(0,5).map(h=>({part:parts.find(p=>h.face.a>=p.vertexOffset&&h.face.a<p.vertexOffset+p.vertexCount)?.name,material:c.mesh.material[h.face.materialIndex].name,point:h.point.toArray(),distance:h.distance}))};});
 });await writeFile(out+'/shoulder-pixel-probe.json',JSON.stringify(result,null,2));console.log(result);
}finally{await b.close();}
