import fs from 'node:fs';import {createHash} from 'node:crypto';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';import {packCreaturePaintUV} from '../../src/creatures/CreaturePaintKit.js';import {creatureBakeIdentity} from '../../src/creatures/CreatureBakeIdentity.js';import {creatureSurfaceIdentity} from '../../src/creatures/CreaturePackedSurfaces.js';
import {reprojectSurfaces} from './reproject-surfaces.mjs';import {encodePNG} from './png.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex'),ids=process.argv.slice(2);
for(const id of ids.length?ids:Object.keys(CREATURE_CATALOG)){
 if(!CREATURE_CATALOG[id])throw Error('Unknown creature '+id);const source=creatureInspectionModel(id),model=packCreaturePaintUV(source),bake=reprojectSurfaces(source,model),dir=`assets/creatures/surface-maps/${id}-lod0`;fs.mkdirSync(dir,{recursive:true});
 for(const [name,data]of Object.entries(bake.maps))fs.writeFileSync(dir+'/'+name+'.png',encodePNG(data,bake.metadata.size));
 fs.writeFileSync(dir+'/bake.json',JSON.stringify({...bake.metadata,meshHash:hash(creatureBakeIdentity(model)),surfaceHash:hash(creatureSurfaceIdentity(source)),ready:false},null,2)+'\n');console.log(id+': '+bake.metadata.covered+' texels reprojected');
}
