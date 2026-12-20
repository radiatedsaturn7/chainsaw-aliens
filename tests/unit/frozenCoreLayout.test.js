import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign,FROZEN_CORE_REGIONS,FROZEN_CORE_SCENERY} from '../../src/model3d/FrozenCoreCampaign.js';
import {builtinSceneryModel,EDITOR_SCENERY_MODEL_NAMES} from '../../src/model3d/SceneryCatalog.js';

test('Frozen Core is an editable standalone stock level across four art biomes',()=>{
 const l=createFrozenCoreCampaign(),copy=JSON.parse(JSON.stringify(l));
 assert.deepEqual(l,copy);
 assert.notStrictEqual(l.tiles,createFrozenCoreCampaign().tiles);
 assert.equal(l.tiles.length,l.height);
 assert.ok(l.tiles.every(row=>row.length===l.width));
 assert.equal(l.regions.length,8);
 assert.deepEqual([...new Set(FROZEN_CORE_REGIONS.map(x=>x.biome))].sort(),['high-rises','labs','offices','tundra']);
 assert.equal(l.combatTest,undefined);
 assert.equal(new Set(l.decals.map(d=>d.id)).size,l.decals.length);
 assert.ok(l.decals.every(d=>d.x>=0&&d.x+d.w<=l.width*l.tileSize));
});
test('Frozen Core authored route starts in the core and ends behind Cait’s steel gate',()=>{
 const l=createFrozenCoreCampaign(),{points:p,gates:g,waves}=l.frozenCoreCampaign;
 const xs=[p.flamethrower.x,g.steel.x,p.battery.x,p.chainsaw.x,l.spawn.x,p.table.x,p.cait.x,g.exit.x,g.arenaWest.x,p.gas.x,g.arenaEast.x];
 assert.deepEqual(xs,[...xs].sort((a,b)=>a-b));
 assert.equal(l.tiles[p.battery.y+1][p.battery.x],'#');
 assert.equal(l.tiles[p.chainsaw.y+2][p.chainsaw.x],'#');
 for(const {x,y,w,h} of Object.values(g)){
  for(let i=x;i<x+w;i++){
   for(let j=1;j<y;j++) assert.equal(l.tiles[j][i],'#','No over-the-gate bypass');
   for(let j=y;j<y+h;j++) assert.equal(l.tiles[j][i],'.','Runtime owns gate collision');
   assert.equal(l.tiles[y+h][i],'#','Gate meets floor');
  }
 }
 assert.equal(waves.length,3);
 for(const wave of waves)for(const p of wave) assert.ok(p.x>g.arenaWest.x+1&&p.x<g.arenaEast.x-1);
});
test('all stock scenery resolves to editable art with valid face materials',()=>{
 const level=createFrozenCoreCampaign();
 for(const ref of new Set(level.decals.map(p=>p.model.ref))){
  assert.ok(EDITOR_SCENERY_MODEL_NAMES.includes(ref),ref);
  const model=builtinSceneryModel(ref);
  assert.ok(model?.faces.length>50,ref);
  assert.ok(model.faces.every(f=>f.vertices.length===3));
  const byId=new Set(model.materials.map(m=>m.id));
  for(const f of model.faces) assert.ok(byId.has(f.material),ref+': '+f.material);
 }
 for(const ref of Object.values(FROZEN_CORE_SCENERY)){
  const model=builtinSceneryModel(ref);
  assert.ok(model.faces.length<=1800,ref+' needs a scenery budget review');
  assert.ok(model.materials.some(m=>m.texture?.pixels?.length),ref+' is untextured');
 }
});
