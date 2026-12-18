import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
for(const id of Object.keys(CREATURE_CATALOG))test(`${id}: WIP mesh, rig, maps, LOD and finite animation`,()=>{
 const m=creatureInspectionModel(id);validateModelDocument(m);assert.equal(m.production.ready,false);assert(m.faces.length<30000);assert(m.joints.length<=64);assert(m.materials.length<=4);
 assert(m.faces.length>400);assert(m.faces.every(f=>f.component));
 assert(creatureInspectionModel(id,1).faces.length<m.faces.length);assert(creatureInspectionModel(id,2).faces.length<creatureInspectionModel(id,1).faces.length);
 for(const mat of m.materials.filter(m=>m.id!=='optic'))for(const slot of ['normalMap','roughnessMap','metalnessMap','aoMap'])assert(mat.surfaceMaps[slot].png.startsWith('data:image/png;base64,'));
 for(const clip of m.animations){const pose=sampleAnimation(m,clip.id,clip.duration*.6,{loop:false});for(const v of skinVertices(m,pose))assert(v.position.every(Number.isFinite));}
 for(const socket of Object.values(m.interactionSockets)){assert(m.joints.some(j=>j.id===socket.joint));assert(socket.position.every(Number.isFinite));}
});
test('unknown models return null and legacy couch is untouched',()=>{assert.equal(creatureInspectionModel('unknown'),null);assert.equal(creatureInspectionModel('couchrobot'),null);});
