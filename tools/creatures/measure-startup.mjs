import fs from 'node:fs';import {performance} from 'node:perf_hooks';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
const ids=process.argv.slice(2);if(!ids.length)ids.push('demolisher','caretaker','scroller','employee');if(ids.some(id=>!CREATURE_CATALOG[id]))throw Error('Unknown creature');
const results=[];
for(const id of ids){const lods=[];for(const lod of [0,1,2]){const start=performance.now(),model=creatureInspectionModel(id,lod);lods.push({lod,buildMs:performance.now()-start,triangles:model.faces.length,clips:model.animations.length,keys:model.animations.reduce((n,c)=>n+Object.values(c.tracks).reduce((a,k)=>a+k.length,0),0)});}results.push({id,lods});}
const report={scope:'Single-process local cold model construction; not browser loading or mobile frame time',results};fs.writeFileSync(process.env.CREATURE_STARTUP_REPORT||'artifacts/creature-lab/model-startup.json',JSON.stringify(report,null,2));console.log(JSON.stringify(results.map(r=>({id:r.id,ms:r.lods.map(l=>Math.round(l.buildMs))}))));
