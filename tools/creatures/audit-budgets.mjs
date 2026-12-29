import fs from 'node:fs';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
const limits={triangles:[30000,12000,4000],joints:64,materials:4},creatures=[],violations=[];
for(const id of Object.keys(CREATURE_CATALOG)){
 const lods=[0,1,2].map(lod=>{
  const model=creatureInspectionModel(id,lod),triangles=model.faces.reduce((n,f)=>n+f.vertices.length-2,0),materials=model.materials.length,joints=model.joints.length;
  for(const [metric,actual,limit]of [['triangles',triangles,limits.triangles[lod]],['joints',joints,limits.joints],['materials',materials,limits.materials]])if(actual>limit)violations.push({id,lod,metric,actual,limit});
  return {lod,triangles,joints,materials,usedMaterials:new Set(model.faces.map(f=>f.material)).size};
 });creatures.push({id,lods});
}
fs.mkdirSync('artifacts/creature-lab',{recursive:true});
fs.writeFileSync('artifacts/creature-lab/production-budget-audit.json',JSON.stringify({scope:'Geometry and material counts only; not mobile performance or production acceptance',limits,creatures,violations},null,2));
console.log(JSON.stringify({creatures:creatures.length,lods:creatures.length*3,violations}));if(violations.length)process.exitCode=1;
