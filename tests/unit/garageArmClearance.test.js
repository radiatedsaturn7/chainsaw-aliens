import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadRig,audit} from '../../tools/cinematics/audit-arm-clearance.mjs';
test('title idle arm and hand volumes clear the posed clothing through complete gesture cycles',()=>{
 for(const [name,path] of [['rob','../../src/ui/characterStudio/characters/self-portrait/lab-coat.glb'],['cait','../../src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb']]){
  const result=audit(loadRig(fileURLToPath(new URL(path,import.meta.url))),name,.25);
  assert.equal(result.collisions,0,JSON.stringify(result.worst));
  assert(result.minimum>.01,`${name} needs clearance for the sleeves and hands, not just joint centers`);
 }
});
