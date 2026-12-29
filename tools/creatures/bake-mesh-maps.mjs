import {creatureBakeIdentity} from '../../src/creatures/CreatureBakeIdentity.js';
import fs from 'node:fs';import {deflateSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {packCreaturePaintUV} from '../../src/creatures/CreaturePaintKit.js';
import {bakeMeshMaps} from './mesh-map-baker.mjs';
const crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function chunk(type,data){const name=Buffer.from(type),bytes=Buffer.concat([name,data]);let crc=0xffffffff;for(const n of bytes)crc=crcTable[(crc^n)&255]^(crc>>>8);const head=Buffer.alloc(4),tail=Buffer.alloc(4);head.writeUInt32BE(data.length);tail.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([head,bytes,tail]);}
function png(gray,size){const header=Buffer.alloc(13);header.writeUInt32BE(size);header.writeUInt32BE(size,4);header[8]=8;header[9]=0;const raw=Buffer.alloc(size*(size+1));for(let y=0;y<size;y++)Buffer.from(gray.buffer,gray.byteOffset+y*size,size).copy(raw,y*(size+1)+1);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
const ids=process.argv.slice(2);for(const id of ids.length?ids:Object.keys(CREATURE_CATALOG)){
 if(!CREATURE_CATALOG[id])throw Error('Unknown creature '+id);
 const model=packCreaturePaintUV(creatureInspectionModel(id)),start=Date.now(),result=bakeMeshMaps(model,{size:256,samples:16,padding:1});
 const dir=`assets/creatures/mesh-maps/${id}-lod0`;fs.mkdirSync(dir,{recursive:true});
 for(const name of ['ao','curvature','coverage'])fs.writeFileSync(`${dir}/${name}.png`,png(result[name],256));
 fs.writeFileSync(`${dir}/bake.json`,JSON.stringify({...result.metadata,meshHashAlgorithm:'geometry-uv-v2-1e-8',meshHash:createHash('sha256').update(creatureBakeIdentity(model)).digest('hex'),model:'matching paint-kit mesh.json; NOT tiled runtime mesh',ready:false},null,2)+'\n');
 console.log(`${id}: ${result.metadata.covered} texels, ${((Date.now()-start)/1000).toFixed(1)}s`);
}
