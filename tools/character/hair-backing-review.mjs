import {connect,activeDesigner} from './browser.mjs';import {writeFile,mkdir} from 'node:fs/promises';
const out=process.env.HEAD_OUTPUT||'artifacts/hair-midfrequency/backing';await mkdir(out,{recursive:true});const b=await connect(),p=await activeDesigner(b);
for(const variant of (process.env.HAIR_VARIANTS||'baseline,ribbons,backing').split(',')){
 const images=await p.evaluate(variant=>{
  const d=designer,c=d.character,a=c.mesh.geometry.attributes,color=a.color,saved=color.array.slice(),shell=d.snapshot().hairstyle.volume.shell,base=shell.center[1]-shell.radii[1]*.56;
  try{if(variant!=='baseline'){for(const part of c.mesh.userData.materialParts){const selected=part.name==='Hair_scalp_ribbons'&&variant!=='foundation'||part.name==='Hair_primary_mass'&&['backing','foundation'].includes(variant);if(!selected)continue;for(let i=part.vertexOffset;i<part.vertexOffset+part.vertexCount;i++){let t=Math.max(0,Math.min(1,(a.position.getY(i)-(base-.015))/.03));t=t*t*(3-2*t);color.setW(i,saved[i*4+3]*t);}}color.needsUpdate=true;}
   d.lighting.apply({preset:'neutral',quality:'low'});d.renderer.setPixelRatio(1);d.renderer.setSize(720,800,false);d.camera.aspect=.9;d.camera.fov=28;const images={},views={dialogue:[[0,1.32,1.6],[0,1.32,.04]],front:[[0,1.54,.88],[0,1.54,.05]],left:[[.8,1.55,.02],[0,1.55,.03]],rear:[[0,1.55,-.8],[0,1.55,.03]],crown:[[0,2.18,.05],[0,1.60,.05]]};for(const[n,cam]of Object.entries(views)){d.camera.position.fromArray(cam[0]);d.camera.lookAt(...cam[1]);d.camera.updateProjectionMatrix();d.renderer.render(d.scene,d.camera);images[n]=d.renderer.domElement.toDataURL().split(',')[1];}return images;
  }finally{color.array.set(saved);color.needsUpdate=true;}
 },variant);for(const[n,png]of Object.entries(images))await writeFile(`${out}/${variant}-${n}.png`,Buffer.from(png,'base64'));console.log('Rendered',variant);
}await b.close();
