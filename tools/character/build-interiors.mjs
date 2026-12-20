import fs from 'node:fs';
import {garmentInterior} from '../../src/ui/characterStudio/garment-interior.js';
import {clipGarment} from '../../src/ui/characterStudio/casual-two.js';
const dir='artifacts/cait-interiors',parts=JSON.parse(fs.readFileSync(dir+'/surface-input.json')),data=JSON.parse(fs.readFileSync('src/ui/characterStudio/assets/character.json')),out=[];
for(const part of parts){for(const m of garmentInterior(part)){m.material=part.material;m.wardrobe=part.wardrobe;m.lining=m.name.endsWith('_lining');out.push(m);}
 if(part.wardrobe!=='cheer'){
  let shorts=structuredClone(data.meshes.find(m=>m.name==='Casual_jeans'));shorts=clipGarment(clipGarment(shorts,p=>p[1]-.775),p=>.93-p[1]);shorts.name=part.name+'_undershorts';shorts.material=part.material;shorts.wardrobe=part.wardrobe;shorts.boneNames=data.bones.map(b=>b.name);out.push(shorts);
 }
}
for(const info of JSON.parse(fs.readFileSync(dir+'/legs-input.json'))){const legs=clipGarment(clipGarment(data.anatomy,p=>.935-p[1]),p=>p[1]-info.bottom);Object.assign(legs,info);legs.replace=info.name;legs.boneNames=data.bones.map(b=>b.name);out.push(legs);}
fs.writeFileSync(dir+'/surface-output.json',JSON.stringify(out));
