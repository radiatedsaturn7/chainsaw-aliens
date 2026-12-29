import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
const triangles=m=>m.faces.reduce((n,f)=>n+f.vertices.length-2,0);
test('Watcher camera glass is recessed, attached to optics, and retained across LODs',()=>{
 let previous=Infinity;
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('watcher',lod);validateModelDocument(m);const count=triangles(m);assert(count<previous);assert(count<=(lod===2?4000:12000),`LOD${lod}: ${count} triangles`);previous=count;
  const optics=m.joints.find(j=>j.name==='optics'),faces=m.faces.filter(f=>f.surface==='camera-glass'),ids=new Set(faces.flatMap(f=>f.vertices)),points=m.vertices.filter(v=>ids.has(v.id));
  assert(faces.length>0);assert(faces.every(f=>f.component==='optics'));assert(points.every(v=>v.weights.every(w=>w.joint===optics.id)));
  assert(Math.max(...points.map(v=>v.position[2]))<.45);
  const rimIds=new Set(m.faces.filter(f=>f.material==='steel'&&f.component==='optics').flatMap(f=>f.vertices));assert(Math.max(...m.vertices.filter(v=>rimIds.has(v.id)).map(v=>v.position[2]))>=.51-1e-8);
  for(const x of [-.215,0,.215])assert(points.some(v=>Math.abs(v.position[0]-x)<.01));
  assert(m.collision.shapes.some(s=>s.component==='optics'&&s.joint===optics.id));
 }
});

test('Watcher optics share four-material budget while preserving dim glass and bright indicators',async()=>{
 const {WATCHER_OPTICS_MAPS:maps}=await import('../../assets/creatures/watcher-optics.js');
 const {decodePNG}=await import('../../tools/creatures/png.mjs');
 const pixel=(name,right)=>{const image=decodePNG(Buffer.from(maps[name].png.split(',')[1],'base64')),i=(64*128+(right?96:32))*3;return [...image.data.subarray(i,i+3)];};
 assert.deepEqual(pixel('baseColor',false),[123,201,213]);assert.deepEqual(pixel('baseColor',true),[18,52,58]);
 assert.equal(pixel('roughnessMap',true)[0],Math.round(.13*255));assert.equal(pixel('metalnessMap',true)[0],51);
 const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
 for(const [right,color,intensity] of [[false,[57,124,134],.65],[true,[18,52,58],.08]])pixel('emissiveMap',right).forEach((v,i)=>assert(Math.abs(linear(v/255)-linear(color[i]/255)*intensity)<.002));
 for(const lod of [0,1,2]){
  const model=creatureInspectionModel('watcher',lod);assert.equal(model.materials.length,4);
  for(const face of model.faces.filter(f=>['optic','camera-glass'].includes(f.surface))){assert.equal(face.material,'optic');const left=face.surface==='camera-glass'?.5:0;assert(face.uv.every(([u,v])=>u>=left+4/128-1e-8&&u<=left+.5-4/128+1e-8&&v>=4/128-1e-8&&v<=1-4/128+1e-8));}
 }
});
