import {PACKED_SURFACE_NAMES,applyPackedSurfaces,creatureSurfaceIdentity} from '../../src/creatures/CreaturePackedSurfaces.js';
import {creatureBakeIdentity} from '../../src/creatures/CreatureBakeIdentity.js';
import {createHash} from 'node:crypto';
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creaturePaintKitFiles} from '../../src/creatures/CreaturePaintKit.js';
const destination='assets/creatures/paint-kits';fs.mkdirSync(destination,{recursive:true});
const selected=process.argv.slice(2),ids=selected.length?selected:Object.keys(CREATURE_CATALOG);
for(const id of ids)if(!CREATURE_CATALOG[id])throw Error('Unknown creature '+id);
const indexPath=path.join(destination,'index.json');
const index=selected.length&&fs.existsSync(indexPath)?JSON.parse(fs.readFileSync(indexPath,'utf8')).creatures.filter(c=>!ids.includes(c.id)):[];
for(const id of ids){
 const model=creatureInspectionModel(id),files=creaturePaintKitFiles(model);
 files['README.txt']='DEVELOPMENT PAINT KIT — NOT A FINISHED ASSET\n\nmesh.json uses the packed UVs shown in these guides and masks.\nDo not apply these masks to the original tiled-UV runtime mesh.\nOriginal tiled coordinates remain on each face.sourceUV for reprojection.\nOld textures are intentionally removed: rebake them to the new layout.\nMasks are SVG, white foreground on black, exportable at atlas resolution.\nUV guide background is transparent. Island reference includes chart numbers.\nReserved gutters are 4 pixels at 1024px; dilate final baked maps.\nAO/curvature/normal textures are NOT supplied by this kit.\nGeometry is WIP and must be finalized before final painting.\n';
 const bakeDir=`assets/creatures/mesh-maps/${id}-lod0`,bakePath=path.join(bakeDir,'bake.json');
 if(fs.existsSync(bakePath)){
  const bake=JSON.parse(fs.readFileSync(bakePath,'utf8'));
  if(bake.meshHash===createHash('sha256').update(creatureBakeIdentity(JSON.parse(files['mesh.json']))).digest('hex')){
   for(const name of ['ao','curvature','coverage'])files['maps/'+name+'.png']={base64:fs.readFileSync(path.join(bakeDir,name+'.png')).toString('base64')};
   files['maps/bake.json']=JSON.stringify(bake,null,2);
   const manifest=JSON.parse(files['manifest.json']);manifest.geometryBake=bake;manifest.mapsAre+=' Includes development geometry AO/curvature PNGs matching this mesh.';manifest.needs[0]=manifest.needs[0].replace(', AO','');files['manifest.json']=JSON.stringify(manifest,null,2);
   files['README.txt']=files['README.txt'].replace('AO/curvature/normal textures are NOT supplied by this kit.','Geometry AO and curvature are in maps/ at 256px, with one-pixel dilation.\nThese linear data maps match mesh.json only; runtime tiled UVs differ.\nCurvature: mid-gray flat, white convex, black concave. Coverage excludes padding.\nNo sculpt-derived normal map or final PBR set is supplied.');
  }else console.warn(id+': stale geometry bake excluded; rebake against current mesh');
 }

 const surfaceDir=`assets/creatures/surface-maps/${id}-lod0`,surfacePath=path.join(surfaceDir,'bake.json');
 if(fs.existsSync(surfacePath)){
  const info=JSON.parse(fs.readFileSync(surfacePath,'utf8')),packed=JSON.parse(files['mesh.json']),hash=text=>createHash('sha256').update(text).digest('hex');
  if(info.meshHash===hash(creatureBakeIdentity(packed))&&info.surfaceHash===hash(creatureSurfaceIdentity(model))){
   const maps={};for(const name of PACKED_SURFACE_NAMES){const base64=fs.readFileSync(path.join(surfaceDir,name+'.png')).toString('base64');files['surfaces/'+name+'.png']={base64};maps[name]={width:info.size,height:info.size,png:'data:image/png;base64,'+base64};}
   if(files['maps/ao.png'])maps.ao={width:256,height:256,png:'data:image/png;base64,'+files['maps/ao.png'].base64};
   files['surfaces/bake.json']=JSON.stringify(info,null,2);files['textured-mesh.json']=JSON.stringify(applyPackedSurfaces(packed,maps));
   const manifest=JSON.parse(files['manifest.json']);manifest.surfaceBake=info;manifest.texturedMesh='textured-mesh.json';manifest.needs[0]='Author final unique PBR and damage-state textures; supplied surfaces are reprojected development materials.';files['manifest.json']=JSON.stringify(manifest,null,2);
   files['README.txt']+='\ntextured-mesh.json includes reprojected development surfaces and geometry AO.\nOriginal neutral mesh.json remains available for painting.\nSurface normal/roughness/metallic maps are linear; base color/emission are sRGB.\nThese maps preserve existing tile detail; they do not add sculpted folds.\n';
  }else console.warn(id+': stale surface bake excluded');
 }
 const out=path.join(destination,id+'-lod0.zip');
 execFileSync('python',['-c','import sys,json,zipfile,base64\nfiles=json.load(sys.stdin)\nwith zipfile.ZipFile(sys.argv[1],"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:\n for name,data in files.items():\n  entry=zipfile.ZipInfo(name,(2026,1,1,0,0,0));entry.compress_type=zipfile.ZIP_DEFLATED;z.writestr(entry,base64.b64decode(data["base64"]) if isinstance(data,dict) else data)\n',out],{input:JSON.stringify(files),maxBuffer:1024*1024});
 const manifest=JSON.parse(files['manifest.json']);index.push({id,path:out,triangles:model.faces.length,islands:manifest.islands.length,size:manifest.size,padding:manifest.padding,ready:false});console.log(id+': '+manifest.islands.length+' packed islands, '+fs.statSync(out).size+' bytes');
}
index.sort((a,b)=>Object.keys(CREATURE_CATALOG).indexOf(a.id)-Object.keys(CREATURE_CATALOG).indexOf(b.id));
fs.writeFileSync(path.join(destination,'index.json'),JSON.stringify({version:1,stage:'development-paint-kits',creatures:index},null,2)+'\n');
