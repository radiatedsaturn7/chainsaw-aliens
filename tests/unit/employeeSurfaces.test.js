import test from 'node:test';import assert from 'node:assert/strict';
import {CREATURE_MATERIALS} from '../../assets/creatures/materials.js';
import {EMPLOYEE_SURFACE_MAPS as maps} from '../../assets/creatures/employee-surfaces.js';
import {decodePNG} from '../../tools/creatures/png.mjs';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
const decode=map=>decodePNG(Buffer.from(map.png.split(',')[1],'base64'));
test('Employee atlas preserves every original surface texel and distinct hair/trim properties',()=>{
 for(const [name,map]of Object.entries(maps)){
  const atlas=decode(map),original=decode(CREATURE_MATERIALS.mixed[name]);assert.equal(atlas.width,1024);
  for(let y=0;y<512;y++)assert.deepEqual(atlas.data.subarray(y*1024*3,(y*1024+512)*3),original.data.subarray(y*512*3,(y+1)*512*3));
 }
 const sample=(name,x)=>{const a=decode(maps[name]),i=(128*1024+x)*3;return [...a.data.subarray(i,i+3)];};
 assert.deepEqual(sample('baseColor',640),[52,43,37]);assert.deepEqual(sample('baseColor',896),[119,113,106]);
 assert.equal(sample('roughnessMap',640)[0],Math.round(.92*255));assert.equal(sample('roughnessMap',896)[0],Math.round(.94*255));
 for(const x of [640,896]){assert.deepEqual(sample('metalnessMap',x),[0,0,0]);assert.deepEqual(sample('normalMap',x),[128,128,255]);}
});
test('Employee hair and trim retain separate padded surface regions at all LODs',()=>{
 for(const lod of [0,1,2]){
  const model=creatureInspectionModel('employee',lod);assert.equal(model.materials.length,4);
  for(const [surface,left] of [['employee-hair',.5],['employee-cloth-trim',.75]]){
   const faces=model.faces.filter(f=>f.surface===surface);assert(faces.length>0);
   for(const face of faces){assert.equal(face.material,'rubber');assert(face.uv.every(([u,v])=>u>=left+8/1024-1e-8&&u<=left+.25-8/1024+1e-8&&v>=.75+8/1024-1e-8&&v<=1-8/1024+1e-8));}
  }
 }
});
