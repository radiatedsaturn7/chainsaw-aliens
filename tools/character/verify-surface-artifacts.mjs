import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='src/ui/characterStudio/',out=(process.env.CHARACTER_CAPTURE_ROOT||'artifacts/surface-fitting')+'/final/',hash=b=>createHash('sha256').update(b).digest('hex'),json=async p=>JSON.parse(await readFile(p,'utf8'));
const preset=await json(root+'benchmark/candidate.json'),source=await readFile(root+'assets/character.json'),bones=JSON.parse(source).bones.map(b=>b.name);
for(const p of [root+'presets/cait.json',out+'preset.json',out+'export-preset.json'])assert.deepEqual(await json(p),preset,p);
assert.deepEqual(await json(out+'cameras.json'),await json((process.env.CHARACTER_CAPTURE_ROOT||'artifacts/surface-fitting')+'/baseline/cameras.json'));
const report={};
for(const [name,path] of [['native',out+'cait-native.glb'],['engine',root+'benchmark/cait-benchmark-chainsaw.glb']]){
 const bytes=await readFile(path),gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12))),names=gltf.skins[0].joints.map(i=>gltf.nodes[i].name),clips=gltf.animations.map(a=>a.name),provenance=gltf.nodes.find(n=>n.extras?.provenance)?.extras.provenance;
 assert.deepEqual(names,bones);assert.equal(names.length,163);assert.deepEqual(clips,['idle','walk','wave','tpose']);assert.equal(provenance.presetSHA256,hash(JSON.stringify(preset)));assert.equal(provenance.sourceSHA256,hash(source));
 report[name]={bytes:bytes.length,sha256:hash(bytes),exactBoneNamesAndOrder:true,boneCount:names.length,clips,provenance};
}
await writeFile(out+'export-verification.json',JSON.stringify(report,null,2));console.log('Preset, captured preset, exports, source, all 163 bones and comparison cameras agree.');
