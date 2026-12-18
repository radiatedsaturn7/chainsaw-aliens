import * as T from '../vendorBridge/three.js';
// One material may cover several independently damaged components. Carry the
// emission mask per vertex rather than dimming the whole material together.
function componentEmission(mesh,count){
 const material=mesh.material;if(!material.isMeshStandardMaterial)return null;
 let attribute=mesh.geometry.getAttribute('creatureEmission');
 if(!attribute){attribute=new T.Float32BufferAttribute(new Float32Array(count).fill(1),1);mesh.geometry.setAttribute('creatureEmission',attribute);}
 if(!material.userData.creatureEmissionMask){
  const previous=material.onBeforeCompile,key=material.customProgramCacheKey.call(material);
  material.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   shader.vertexShader='attribute float creatureEmission; varying float vCreatureEmission;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCreatureEmission = creatureEmission;');
   shader.fragmentShader='varying float vCreatureEmission;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance *= vCreatureEmission;');
  };
  material.customProgramCacheKey=()=>key+'|creature-component-emission-v1';
  material.userData.creatureEmissionMask=true;material.needsUpdate=true;
 }
 return attribute;
}
// Per-instance damage shading. This is a readable runtime layer over the WIP
// surface maps, not a replacement for final authored damage texture sets.
export function applyCreatureDamageVisuals(root,model,components={}){
 const signature=JSON.stringify(components);if(root.userData.creatureDamageSignature===signature)return;
 root.userData.creatureDamageSignature=signature;
 const faceComponents=root.userData.creatureFaceComponents ||= new Map(model.faces.map(f=>[f.id,f.component]));
 for(const mesh of root.children){
  if(!mesh.isMesh)continue;
  const geometry=mesh.geometry,count=geometry.attributes.position.count;
  if(!mesh.userData.creatureBaseColors){
   const original=geometry.getAttribute('color'),base=new Float32Array(count*4);
   for(let i=0;i<count;i++){base.set(original?[original.getX(i),original.getY(i),original.getZ(i),original.itemSize===4?original.getW(i):1]:[1,1,1,1],i*4);}
   mesh.userData.creatureBaseColors=base;geometry.setAttribute('color',new T.Float32BufferAttribute(base.slice(),4));mesh.material.vertexColors=true;mesh.material.needsUpdate=true;
  }
  const colors=geometry.getAttribute('color'),base=mesh.userData.creatureBaseColors;
  let hidden=0;const emission=componentEmission(mesh,count);
  mesh.userData.creatureBaseTransparent ??= mesh.material.transparent;
  mesh.userData.creatureBaseDepthWrite ??= mesh.material.depthWrite;
  for(let i=0;i<count;i++){
   const component=faceComponents.get(mesh.userData.faceIds[i]),state=components[component],hide=state?.failed&&model.damageLayers?.[component]?.hideOnFailure,amount=Math.max(0,Math.min(1,state?.damage||0));
   // Failure shuts off emission below; it does not imply that every surface
   // was burned black. Keep the terminal damage tint continuous with wear.
   const wear=state?.failed?1:amount,shade=[1-wear*.55,1-wear*.65,1-wear*.7];
   if(hide)hidden++;emission?.setX(i,state?.failed?0:1);
   colors.setXYZW(i,base[i*4]*shade[0],base[i*4+1]*shade[1],base[i*4+2]*shade[2],hide?0:base[i*4+3]);
  }
  colors.needsUpdate=true;if(emission)emission.needsUpdate=true;
  mesh.material.depthWrite=hidden>0?false:mesh.userData.creatureBaseDepthWrite;
  const transparent=mesh.userData.creatureBaseTransparent||hidden>0;if(mesh.material.transparent!==transparent){mesh.material.transparent=transparent;mesh.material.needsUpdate=true;}
 }
}
