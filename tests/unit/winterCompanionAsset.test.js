import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('winter companion includes the shared face, hair, walk and valid morph targets',()=>{
 const bytes=fs.readFileSync(new URL('../../src/ui/characterStudio/benchmark/cait-winter.glb',import.meta.url));
 const g=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
 const materials=g.meshes.flatMap(m=>m.primitives.map(p=>g.materials[p.material]?.name));
 assert(materials.includes('Classic_body_face'));assert(materials.includes('Hair_primary_mass'));assert(materials.includes('Winter_jacket'));
 assert(g.animations.some(a=>a.name==='walk'));
 for(const mesh of g.meshes)for(const p of mesh.primitives){
  for(const index of Object.values(p.attributes))assert(g.accessors[index]);
  for(const target of p.targets||[])for(const index of Object.values(target))assert(g.accessors[index]);
 }
});
