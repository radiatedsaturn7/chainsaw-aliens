import assert from 'node:assert/strict';
import fs from 'node:fs';

const file='src/ui/characterStudio/characters/self-portrait/lab-coat.glb',bytes=fs.readFileSync(file),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
assert.equal(view.getUint32(0,true),0x46546c67);assert.equal(view.getUint32(4,true),2);assert.equal(view.getUint32(8,true),bytes.length);
const jsonLength=view.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLength)).trim()),binOffset=20+jsonLength+8,bin=bytes.subarray(binOffset,binOffset+view.getUint32(20+jsonLength,true));
const nodeIndex=json.nodes.findIndex(n=>n.name==='Rob_classic_skinned'),node=json.nodes[nodeIndex],mesh=json.meshes[node.mesh],motion=json.animations.find(a=>a.name==='secondary-motion'),rest=json.animations.find(a=>a.name==='secondary-rest');
assert.ok(nodeIndex>=0);assert.ok(motion&&rest);assert.equal(json.animations.length,16);assert.deepEqual(node.extras.materialParts.find(p=>p.name==='Classic_lab_coat').vertexCount,5510);
assert.equal(mesh.weights.length,9);assert.equal(node.weights.length,9);assert.ok(mesh.primitives.every(p=>p.targets?.length===9));
for(const clip of [motion,rest]){assert.equal(clip.channels.length,1);assert.deepEqual(clip.channels[0].target,{node:nodeIndex,path:'weights'});assert.equal(clip.samplers[0].interpolation,'LINEAR');}
const coat=mesh.primitives.find(p=>p.material===6),target=coat.targets[1].POSITION,a=json.accessors[target],bv=json.bufferViews[a.bufferView],start=(bv.byteOffset||0)+(a.byteOffset||0),values=new Float32Array(a.count*3);
for(let i=0;i<values.length;i++)values[i]=bin.readFloatLE(start+i*4);
assert.ok(values.some(v=>Math.abs(v)>1e-6),'walking coat target must contain visible deformation');
for(const p of mesh.primitives.filter(p=>p!==coat))for(const targetEntry of p.targets){const zero=json.accessors[targetEntry.POSITION],zeroView=json.bufferViews[zero.bufferView],zeroStart=(zeroView.byteOffset||0)+(zero.byteOffset||0);for(let i=0;i<zero.count*3;i++)assert.equal(bin.readFloatLE(zeroStart+i*4),0);}
console.log(JSON.stringify({file,animations:json.animations.map(a=>a.name),coatVertices:a.count,targets:mesh.primitives[0].targets.length,otherPartsUnchanged:true}));
