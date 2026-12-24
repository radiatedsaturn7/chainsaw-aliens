import {connect,activeDesigner} from './browser.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),out=process.env.HEAD_OUTPUT||'artifacts/hair-tip-fit/review';await mkdir(out,{recursive:true});
for(const variant of ['baseline','foundation','soft-tips']){
 const images=await p.evaluate(async variant=>{
  const d=designer,c=d.character,T=await import('/src/ui/characterStudio/vendor/three.module.js'),data=d.runtime.characterData(),part=c.parts.find(p=>p.name==='Hair_scalp_ribbons'),old=part.geometry;
  const {buildCoverageRibbons}=await import('/artifacts/hair-tip-fit/'+(variant==='soft-tips'?variant:'baseline')+'.js');
  const m=buildCoverageRibbons(data.meshes.find(m=>m.name==='Hair_primary_mass'),d.snapshot().hairstyle.outerLayer,c.bones.findIndex(b=>b.name==='head'));
  const g=new T.BufferGeometry();for(const [name,key,size,Type]of [['position','position',3,T.Float32BufferAttribute],['uv','uv',2,T.Float32BufferAttribute],['color','color',4,T.Float32BufferAttribute],['skinIndex','skinIndex',4,T.Uint16BufferAttribute],['skinWeight','skinWeight',4,T.Float32BufferAttribute]])g.setAttribute(name,new Type(m[key],size));g.setIndex(m.index);g.computeVertexNormals();d.runtime.smoothNormals(g);const {blendHairEnvelopeNormals}=await import('/src/ui/characterStudio/surface-maps.js');blendHairEnvelopeNormals(g,d.snapshot().hairstyle.volume.shell,d.snapshot().hairAtlas.normalBlend);
  const foundation=c.parts.find(p=>p.name==='Hair_primary_mass'),alpha=foundation.geometry.attributes.color,oldAlpha=alpha.array.slice();
  const saved=c.parts.map(p=>[p,p.parent,p.visible]),meshVisible=c.mesh.visible;
  const views={front:[[0,1.54,.88],[0,1.54,.05]],left:[[.8,1.55,.02],[0,1.55,.03]],right:[[-.8,1.55,.02],[0,1.55,.03]],rear:[[0,1.55,-.8],[0,1.55,.03]],crown:[[0,2.18,.05],[0,1.60,.05]]},images={};
  try{if(variant!=='baseline'){const pos=foundation.geometry.attributes.position,shell=d.snapshot().hairstyle.volume.shell,base=shell.center[1]-shell.radii[1]*.56;for(let i=0;i<alpha.count;i++){let t=Math.max(0,Math.min(1,(pos.getY(i)-(base-.015))/.03));alpha.setW(i,oldAlpha[i*4+3]*t*t*(3-2*t));}alpha.needsUpdate=true;}part.geometry=g;c.mesh.visible=false;for(const p of c.parts){c.root.add(p);p.visible=true;}d.lighting.apply({preset:'neutral',quality:'low'});d.renderer.setPixelRatio(1);d.renderer.setSize(720,800,false);d.camera.aspect=.9;d.camera.fov=28;
   for(const [name,cam] of Object.entries(views)){d.camera.position.fromArray(cam[0]);d.camera.lookAt(...cam[1]);d.camera.updateProjectionMatrix();d.renderer.render(d.scene,d.camera);images[name]=d.renderer.domElement.toDataURL().split(',')[1];}
  }finally{alpha.array.set(oldAlpha);alpha.needsUpdate=true;part.geometry=old;g.dispose();c.mesh.visible=meshVisible;for(const [p,parent,visible]of saved){if(parent)parent.add(p);else p.removeFromParent();p.visible=visible;}}
  return images;
 },variant);
 for(const [name,png]of Object.entries(images))await writeFile(out+'/'+variant+'-'+name+'.png',Buffer.from(png,'base64'));console.log('Rendered',variant);
}
await b.close();
