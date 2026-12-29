import test from 'node:test';import assert from 'node:assert/strict';import {inflateSync} from 'node:zlib';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';import {CREATURE_SURFACE_REGIONS} from '../../src/creatures/CreatureSurfaceMaterials.js';import {CREATURE_MATERIALS} from '../../assets/creatures/materials.js';import {creaturePaintKitFiles} from '../../src/creatures/CreaturePaintKit.js';
for(const id of ['caretaker','employee','scroller','display','broadcaster'])test(`${id}: surface atlas separates human/plastic surfaces without extra draw materials`,()=>{
 for(const lod of [0,1,2]){const m=creatureInspectionModel(id,lod);assert(m.materials.length<=4);const atlas=m.materials.find(m=>m.id==='rubber');assert.equal(atlas.texture.width,id==='employee'?1024:512);
 const kinds=new Set(m.faces.map(f=>f.surface));assert(kinds.has(id==='display'?'plastic':'skin'));if(!['display','broadcaster'].includes(id))assert(kinds.has('fabric'));
 for(const f of m.faces){const origin=CREATURE_SURFACE_REGIONS[f.surface];if(!origin)continue;assert.equal(f.material,'rubber');for(const mapped of f.uv){const uv=id==='employee'?[mapped[0]*2,(mapped[1]-.5)*2]:mapped;for(let a=0;a<2;a++)assert(uv[a]>=origin[a]+8/512-1e-8&&uv[a]<=origin[a]+.5-8/512+1e-8);}}
 }
});
function pixel(map,x,y){const bytes=Buffer.from(map.png.split(',')[1],'base64'),chunks=[];for(let p=8;p<bytes.length;){const n=bytes.readUInt32BE(p);if(bytes.toString('ascii',p+4,p+8)==='IDAT')chunks.push(bytes.subarray(p+8,p+8+n));p+=n+12;}const raw=inflateSync(Buffer.concat(chunks)),offset=y*(map.width*3+1)+1+x*3;return [...raw.subarray(offset,offset+3)];}
test('surface classes have different roughness/color, nonmetallic flesh/plastic, and linear tangent normals',()=>{
 const maps=CREATURE_MATERIALS.mixed,points={skin:[128,128],fabric:[384,128],plastic:[128,384],rubber:[384,384]};const colors=new Set();
 for(const [name,point]of Object.entries(points)){colors.add(pixel(maps.baseColor,...point).join(','));const rough=pixel(maps.roughnessMap,...point)[0]/255;if(name==='skin')assert(rough>.45&&rough<.6);if(name==='plastic')assert(rough>.3&&rough<.43);if(name==='fabric'||name==='rubber')assert(rough>.8);assert(pixel(maps.metalnessMap,...point)[0]<10);assert(pixel(maps.normalMap,...point)[2]>245);}
 assert.equal(colors.size,4);
});
test('packed paint-kit charts expand source subregions and preserve surface masks',()=>{
 const files=creaturePaintKitFiles(creatureInspectionModel('caretaker')),m=JSON.parse(files['mesh.json']);assert(files['surface-skin.svg']);assert(files['surface-fabric.svg']);
 for(const island of m.paintKit.islands){const uv=m.faces.filter(f=>f.uvIsland===island.id).flatMap(f=>f.uv);assert(Math.abs(Math.min(...uv.map(p=>p[0]))*1024-island.x)<1e-6);assert(Math.abs(Math.max(...uv.map(p=>p[0]))*1024-island.x-island.w)<1e-6);}
});
test('unrelated mechanical creatures keep their original repeatable rubber material',()=>{const m=creatureInspectionModel('loader');assert.equal(m.materials.find(m=>m.id==='rubber').texture.width,256);assert(m.faces.every(f=>!f.surface));});
