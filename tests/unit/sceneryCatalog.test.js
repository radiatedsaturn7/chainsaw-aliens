import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENERY_MODEL_NAMES,builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
import {ENVIRONMENT_SCENERY} from '../../src/model3d/EnvironmentSceneryModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {listProjectFiles,loadProjectFile,hydrateProjectFilePayload} from '../../src/ui/projectFiles.js';
import {ModelAssetLibrary} from '../../src/model3d/ModelAssets.js';
import {archiveModel} from '../../src/model3d/ModelArchive.js';

test('every scenery asset is listed and opens as editable geometry through the modeller file API',async()=>{
 const files=listProjectFiles('models',{allowSyncFetch:false});
 assert.equal(SCENERY_MODEL_NAMES.length,30);
 assert.deepEqual(SCENERY_MODEL_NAMES.filter(name=>name.startsWith('Expedition —')).sort(),[
  'Expedition — Destroyed city','Expedition — Ice cave','Expedition — Interstate','Expedition — Rooftop skyline','Expedition — Tundra'
 ]);
 for(const name of SCENERY_MODEL_NAMES){
  assert(files.some(f=>f.name===name),name);
  const payload=await hydrateProjectFilePayload('models',name);
  const model=validateModelDocument(payload.data);
  assert.equal(model.name,name);assert(model.vertices.length>0);assert(model.faces.length>0);
  const ids=new Set(model.vertices.map(v=>v.id)),mats=new Set(model.materials.map(m=>m.id));
  assert(model.vertices.every(v=>v.position.every(Number.isFinite)),name);
  assert(model.faces.every(f=>f.vertices.every(id=>ids.has(id))&&mats.has(f.material)),name);
  const used=new Set(model.faces.map(f=>f.material));
  assert(model.materials.filter(m=>used.has(m.id)).every(m=>m.texture),name);
  // Editing an opened model must not mutate the bundled template.
  const original=builtinSceneryModel(name).vertices[0].position[0];
  payload.data.vertices[0].position[0]+=10;
  assert.equal(builtinSceneryModel(name).vertices[0].position[0],original);
 }
});
test('gameplay uses saved edits to built-in scenery, including modeller archives',async()=>{
 const name=ENVIRONMENT_SCENERY.chair,edited=structuredClone(builtinSceneryModel(name));
 edited.materials[0].color='#ff1122';
 let payload={data:edited};const lib=new ModelAssetLibrary({load:()=>payload,hydrate:async()=>payload});
 assert.equal(lib.get(name).materials[0].color,'#ff1122');
 payload={data:await archiveModel(edited)};
 assert.equal((await lib.prepare(name)).materials[0].color,'#ff1122');
});
test('scenery loading reuses cached models and exposes editable ramp meshes',async()=>{
 const lib=new ModelAssetLibrary();const name=ENVIRONMENT_SCENERY.hospital;
 const first=lib.get(name);assert(first);assert.equal(lib.get(name),first);
 assert.equal(await lib.prepare(name),first);
 assert.equal(loadProjectFile('models',ENVIRONMENT_SCENERY.rampUp).data.kind,'rtg-model');
});
