import {CREATURE_MATERIALS} from '../../assets/creatures/materials.js';
const mixedCreatures=new Set(['caretaker','employee','scroller','display','broadcaster']);
// Top-row pixel quadrants correspond to high-V texture coordinates.
export const CREATURE_SURFACE_REGIONS=Object.freeze({skin:[0,.5],fabric:[.5,.5],plastic:[0,0],rubber:[.5,0]});
export function applyCreatureSurfaceMaterials(model,id){
 if(!mixedCreatures.has(id))return;
 const material=model.materials.find(m=>m.id==='rubber'),maps=CREATURE_MATERIALS.mixed;
 material.name='Skin, fabric, plastic and rubber atlas';material.texture=maps.baseColor;
 material.surfaceMaps={normalMap:maps.normalMap,roughnessMap:maps.roughnessMap,metalnessMap:maps.metalnessMap,aoMap:maps.aoMap};
 const inset=8/512,span=.5-2*inset;
 for(const face of model.faces){
  face.surface=face.material;
  const origin=CREATURE_SURFACE_REGIONS[face.material];if(!origin)continue;
  face.uv=face.uv.map(([u,v])=>[origin[0]+inset+u*span,origin[1]+inset+v*span]);face.material='rubber';
 }
 const used=new Set(model.faces.map(face=>face.material));
 model.materials=model.materials.filter(material=>used.has(material.id)||!Object.hasOwn(CREATURE_SURFACE_REGIONS,material.id));
}
