import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {environmentSceneryModel,ENVIRONMENT_SCENERY} from '../../src/model3d/EnvironmentSceneryModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
const names=[ENVIRONMENT_SCENERY.glacialDunes,ENVIRONMENT_SCENERY.glacialArch];
test('ice desert uses two distinct editable glacial models with shared smooth normals',()=>{
 for(const name of names){
  const m=validateModelDocument(environmentSceneryModel(name));
  const used=new Set(m.faces.map(f=>f.material));
  assert.ok(m.faces.length>=5000&&m.faces.length<=9000);
  assert.ok([...used].every(id=>id.startsWith('glassIce')));
  assert.ok(m.materials.filter(x=>used.has(x.id)).every(x=>x.texture?.authoredAtlas==='ice'));
  assert.ok(m.vertices.every(v=>v.color?.length===4&&v.color.every(n=>Number.isFinite(n)&&n>=0&&n<=1)));
  assert.ok(m.faces.every(f=>f.cornerNormals?.every(n=>Math.abs(Math.hypot(...n)-1)<1e-5)));
  let min=Infinity,max=-Infinity;for(const v of m.vertices){const y=v.position[1];min=Math.min(min,y);max=Math.max(max,y);}
  assert.ok(min<0);
  assert.ok(max>2);
 }
});
test('the glacial vista and arch replace only desert art placements independent of the highway',()=>{
 const level=createFrozenCoreCampaign();
 const d=level.decals.filter(p=>p.x<222*32&&(p.model.ref===names[0]||p.model.ref===names[1]));assert.equal(d.length,2);
 assert.deepEqual(d.map(x=>x.id),['frozen-desert-dune-sea','frozen-desert-arch-basin']);
 for(const p of d)assert.ok(p.y>=32*32);
 assert.equal(level.decals.find(p=>p.id==='frozen-core-road').model.ref,'Expedition — Interstate');
 assert.equal(level.decals.find(p=>p.id==='frozen-core-snow-shelf').model.ref,'Expedition — Tundra');
});
