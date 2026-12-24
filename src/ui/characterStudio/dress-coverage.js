import {garmentInterior} from './garment-interior.js';
import {clipGarment as clip} from './casual-two.js';
// Keep the actual covered anatomy and clothing interior, rather than trimming
// the legs to what is visible in a level front camera.
export function completeSkirtCoverage(meshes,anatomy,jeans){
 const skirts=meshes.filter(m=>['Casual_denim_skirt','Cheer_skirt','Reporter2_skirt','Nevan_skirt'].includes(m.name));
 if(!skirts.length)return meshes;
 for(const skirt of skirts){
  for(const part of garmentInterior(skirt))if(!meshes.some(m=>m.name===part.name))meshes.push(part);
  if(skirt.name!=='Cheer_skirt'&&!meshes.some(m=>m.name===skirt.name+'_undershorts')){const shorts=clip(clip(jeans,p=>p[1]-.775),p=>.93-p[1]);shorts.name=skirt.name+'_undershorts';shorts.material=skirt.material;meshes.push(shorts);}
 }
 for(let i=0;i<meshes.length;i++)if(['Nevan_legs','Reporter2_legs','Casual_exposed_legs'].includes(meshes[i].name)){
  const old=meshes[i],bottom=Math.min(...old.position.filter((_,i)=>i%3===1));meshes[i]=clip(clip(anatomy,p=>.935-p[1]),p=>p[1]-bottom,old.name);meshes[i].material=old.material;
 }
 return meshes;
}
