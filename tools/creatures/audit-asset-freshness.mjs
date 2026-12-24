// Read-only check: exported authoring maps must match current geometry and UVs.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';import {createHash} from 'node:crypto';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creaturePaintKitFiles} from '../../src/creatures/CreaturePaintKit.js';
import {creatureBakeIdentity} from '../../src/creatures/CreatureBakeIdentity.js';
import {creatureSurfaceIdentity,PACKED_SURFACE_NAMES} from '../../src/creatures/CreaturePackedSurfaces.js';
const hash=value=>createHash('sha256').update(value).digest('hex');
const read=path=>fs.existsSync(path)?JSON.parse(fs.readFileSync(path,'utf8')):null;
const report={time:new Date().toISOString(),scope:'Asset presence and source identity only; not final art or performance acceptance',creatures:[]};
for(const id of Object.keys(CREATURE_CATALOG)){
 const source=creatureInspectionModel(id),packed=JSON.parse(creaturePaintKitFiles(source)['mesh.json']);
 const meshHash=hash(creatureBakeIdentity(packed)),surfaceHash=hash(creatureSurfaceIdentity(source));
 const geometry=read(`assets/creatures/mesh-maps/${id}-lod0/bake.json`),surface=read(`assets/creatures/surface-maps/${id}-lod0/bake.json`);
 const missing=[`assets/creatures/concepts/${id}-v1.png`,`assets/creatures/paint-kits/${id}-lod0.zip`,...['ao','curvature','coverage'].map(name=>`assets/creatures/mesh-maps/${id}-lod0/${name}.png`),...PACKED_SURFACE_NAMES.map(name=>`assets/creatures/surface-maps/${id}-lod0/${name}.png`)].filter(path=>!fs.existsSync(path));
 const archive=`assets/creatures/paint-kits/${id}-lod0.zip`;let archiveMeshMatches=false,archiveMapsMatch=false;
 if(fs.existsSync(archive)){
  const extract=name=>execFileSync('unzip',['-p',archive,name],{maxBuffer:128*1024*1024});
  archiveMeshMatches=hash(creatureBakeIdentity(JSON.parse(extract('mesh.json').toString())))===meshHash;
  archiveMapsMatch=[...['ao','curvature','coverage'].map(name=>['maps/'+name+'.png',`assets/creatures/mesh-maps/${id}-lod0/${name}.png`]),...PACKED_SURFACE_NAMES.map(name=>['surfaces/'+name+'.png',`assets/creatures/surface-maps/${id}-lod0/${name}.png`])].every(([entry,path])=>fs.existsSync(path)&&hash(extract(entry))===hash(fs.readFileSync(path)));
 }
 const row={id,archiveMeshMatches,archiveMapsMatch,geometryMatches:geometry?.meshHash===meshHash,surfaceGeometryMatches:surface?.meshHash===meshHash,surfaceMatches:surface?.surfaceHash===surfaceHash,missing};
 report.creatures.push(row);console.log(JSON.stringify(row));
}
report.passed=report.creatures.every(r=>r.archiveMeshMatches&&r.archiveMapsMatch&&r.geometryMatches&&r.surfaceGeometryMatches&&r.surfaceMatches&&!r.missing.length);
fs.writeFileSync('artifacts/creature-lab/asset-freshness.json',JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
