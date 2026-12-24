import {EMPLOYEE_SURFACE_MAPS as maps} from '../../assets/creatures/employee-surfaces.js';
export function applyEmployeeSurfaceAtlas(model){
 for(const face of model.faces){
  if(face.material==='rubber')face.uv=face.uv.map(([u,v])=>[u*.5,.5+v*.5]);
  else if(['employee-hair','employee-cloth-trim'].includes(face.material)){
   const left=face.material==='employee-hair'?.5:.75;face.surface=face.material;
   face.uv=face.uv.map(([u,v])=>[left+8/1024+u*(.25-16/1024),.75+8/1024+v*(.25-16/1024)]);face.material='rubber';
  }
 }
 const material=model.materials.find(m=>m.id==='rubber');material.name='Employee flesh, clothing, plastic, rubber and hair';material.texture=maps.baseColor;
 material.surfaceMaps=Object.fromEntries(Object.entries(maps).filter(([name])=>name!=='baseColor'));
 model.materials=model.materials.filter(m=>!['employee-hair','employee-cloth-trim'].includes(m.id));
}
