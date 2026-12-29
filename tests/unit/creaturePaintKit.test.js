import test from 'node:test';import assert from 'node:assert/strict';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {packCreaturePaintUV,creaturePaintKitFiles} from '../../src/creatures/CreaturePaintKit.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
for(const id of Object.keys(CREATURE_CATALOG))test(`${id}: unique padded paint islands preserve geometry, normals, rig and source UVs`,()=>{
 const source=creatureInspectionModel(id),first=structuredClone(source.faces[0]),packed=packCreaturePaintUV(source);validateModelDocument(packed);
 assert.deepEqual(packed.vertices,source.vertices);assert.deepEqual(packed.joints,source.joints);assert.deepEqual(packed.animations,source.animations);assert.deepEqual(source.faces[0],first);assert.deepEqual(packed.faces[0].cornerNormals,first.cornerNormals);
 const {size,padding,islands}=packed.paintKit;for(let i=0;i<islands.length;i++){const a=islands[i];assert(a.x>=padding&&a.y>=padding&&a.x+a.w+padding<=size&&a.y+a.h+padding<=size);for(const b of islands.slice(i+1))assert(a.x+a.w+padding<=b.x-padding||b.x+b.w+padding<=a.x-padding||a.y+a.h+padding<=b.y-padding||b.y+b.h+padding<=a.y-padding);}
 for(const f of packed.faces){assert(f.sourceUV);assert(f.uv.every(uv=>uv.every(n=>Number.isFinite(n)&&n>=0&&n<=1)));}
 assert(packed.production.requiresTextureBake);assert(packed.materials.every(m=>!m.texture&&Object.keys(m.surfaceMaps).length===0));assert.equal(packed.production.ready,false);
});
test('paint kit contains matching material/component masks, numbered reference and a neutral editable mesh',()=>{
 const files=creaturePaintKitFiles(creatureInspectionModel('caretaker'));for(const name of ['uv-guide.svg','island-reference.svg','component-restraint-arm.svg','component-treatment-arm.svg','material-paint.svg','mesh.json','manifest.json'])assert(files[name],name);
 assert(files['island-reference.svg'].includes('<text'));assert(files['component-restraint-arm.svg'].includes('fill="white"'));const m=JSON.parse(files['mesh.json']);assert.equal(m.paintKit.size,1024);assert.equal(JSON.parse(files['manifest.json']).ready,false);
});
test('invalid atlas/gutter sizes and untagged geometry are rejected',()=>{const m=creatureInspectionModel('watcher');assert.throws(()=>packCreaturePaintUV(m,{padding:0}));assert.throws(()=>packCreaturePaintUV(m,{size:8}));const broken=structuredClone(m);delete broken.faces[0].uvIsland;assert.throws(()=>packCreaturePaintUV(broken));});
