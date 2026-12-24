import {WATCHER_OPTICS_MAPS as maps} from '../../assets/creatures/watcher-optics.js';
export function applyWatcherOpticsAtlas(model){
 const material=model.materials.find(m=>m.id==='optic');
 for(const face of model.faces){
  if(!['optic','camera-glass'].includes(face.material))continue;
  const glass=face.material==='camera-glass';face.surface=face.material;
  face.uv=face.uv.map(([u,v])=>[(glass?.5:0)+4/128+u*(.5-8/128),4/128+v*(1-8/128)]);face.material='optic';
 }
 material.name='Indicator lights and recessed camera glass';material.color='#ffffff';material.texture=maps.baseColor;
 material.surfaceMaps=Object.fromEntries(Object.entries(maps).filter(([key])=>key!=='baseColor'));
 material.automotive={...material.automotive,roughness:1,metalness:1,emissive:'#ffffff',emissiveIntensity:1};
 model.materials=model.materials.filter(m=>m.id!=='camera-glass');
}
