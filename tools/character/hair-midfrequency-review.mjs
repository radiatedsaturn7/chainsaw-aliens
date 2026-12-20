import {connect,activeDesigner} from './browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const out='artifacts/hair-midfrequency/review';await mkdir(out,{recursive:true});const b=await connect(),p=await activeDesigner(b);
for(const variant of ['baseline','clusters']){
 const result=await p.evaluate(async variant=>{
  const d=designer,c=d.character,T=await import('/src/ui/characterStudio/vendor/three.module.js'),{hairSurfaceMaps}=await import('/src/ui/characterStudio/surface-maps.js'),mats=[...new Set([...c.mesh.material,...c.parts.map(p=>p.material)].filter(m=>m.name==='hairstrands'||m===c.mats.hairstrands))],saved=mats.map(m=>[m,m.map,m.normalMap,m.roughnessMap]);
  let tex,maps;const images={};
  try{if(variant==='clusters'){tex=await new T.TextureLoader().loadAsync('/artifacts/hair-midfrequency/cluster-atlas-v1.png');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;maps=hairSurfaceMaps(tex);for(const m of mats){m.map=tex;m.normalMap=maps.normal;m.roughnessMap=maps.roughness;m.needsUpdate=true;}}
   d.lighting.apply({preset:'neutral',quality:'low'});d.renderer.setPixelRatio(1);d.renderer.setSize(720,800,false);d.camera.aspect=.9;d.camera.fov=28;
   const views={gameplay:[[0,.95,3.9],[0,.9,.03]],dialogue:[[0,1.32,1.6],[0,1.32,.04]],front:[[0,1.54,.88],[0,1.54,.05]],left:[[.8,1.55,.02],[0,1.55,.03]],right:[[-.8,1.55,.02],[0,1.55,.03]],rear:[[0,1.55,-.8],[0,1.55,.03]],crown:[[0,2.18,.05],[0,1.60,.05]]};
   for(const [name,cam]of Object.entries(views)){d.camera.position.fromArray(cam[0]);d.camera.lookAt(...cam[1]);d.camera.updateProjectionMatrix();d.renderer.render(d.scene,d.camera);images[name]=d.renderer.domElement.toDataURL().split(',')[1];}
  }finally{for(const [m,map,normal,roughness]of saved){m.map=map;m.normalMap=normal;m.roughnessMap=roughness;m.needsUpdate=true;}tex?.dispose();for(const t of Object.values(maps||{}))t.dispose();}
  return {images,materialCount:mats.length};
 },variant);
 for(const [n,png]of Object.entries(result.images))await writeFile(`${out}/${variant}-${n}.png`,Buffer.from(png,'base64'));console.log(variant,result.materialCount);
}await b.close();
