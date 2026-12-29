export const PACKED_SURFACE_NAMES=['baseColor','normal','roughness','metallic','emissive'];
export function applyPackedSurfaces(model,maps){
 if(!model.paintKit||PACKED_SURFACE_NAMES.some(name=>!maps[name]))throw Error('Matching packed mesh and complete maps required');
 for(const material of model.materials){
  material.color='#ffffff';material.texture=maps.baseColor;
  material.surfaceMaps={normalMap:maps.normal,roughnessMap:maps.roughness,metalnessMap:maps.metallic,emissiveMap:maps.emissive,...(maps.ao?{aoMap:maps.ao}:{})};
  material.automotive={...material.automotive,preset:'gltf-pbr',metalness:1,roughness:1,emissive:'#ffffff',emissiveIntensity:1};
 }
 model.production={...model.production,ready:false,stage:'textured-paint-kit',requiresTextureBake:false};return model;
}
export function creatureSurfaceIdentity(model){
 return JSON.stringify({materials:model.materials.map(m=>({id:m.id,color:m.color,texture:m.texture,surfaceMaps:m.surfaceMaps,roughness:m.automotive?.roughness??1,metalness:m.automotive?.metalness??0,emissive:m.automotive?.emissive||'#000000',emissiveIntensity:m.automotive?.emissiveIntensity??1})),faces:model.faces.map(f=>({material:f.material,uv:f.uv}))},(key,value)=>typeof value==='number'?Math.round(value*1e8)/1e8:value);
}
