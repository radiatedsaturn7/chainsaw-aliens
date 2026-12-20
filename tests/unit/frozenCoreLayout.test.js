import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign,FROZEN_CORE_REGIONS,FROZEN_CORE_SCENERY} from '../../src/model3d/FrozenCoreCampaign.js';
import World from '../../src/world/World.js';
import {OBSTACLES} from '../../src/world/Obstacles.js';
import {EAST_WORKS_SPACES} from '../../src/model3d/FrozenCoreEastWorks.js';
import {DEFAULT_TILE_TYPES} from '../../src/content/tileDefinitions.js';
import {builtinSceneryModel,EDITOR_SCENERY_MODEL_NAMES} from '../../src/model3d/SceneryCatalog.js';

test('Frozen Core is an editable standalone stock level across four art biomes',()=>{
 const l=createFrozenCoreCampaign(),copy=JSON.parse(JSON.stringify(l));
 assert.deepEqual(l,copy);
 assert.notStrictEqual(l.tiles,createFrozenCoreCampaign().tiles);
 assert.equal(l.tiles.length,l.height);
 assert.ok(l.tiles.every(row=>row.length===l.width));
 assert.equal(l.regions.length,20);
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

test('flooded tunnel has two native platform entrances and the lab uses native acid',()=>{
 const l=createFrozenCoreCampaign(),tiles=l.tiles;
 const water=DEFAULT_TILE_TYPES.find(x=>x.char==='~'),acid=DEFAULT_TILE_TYPES.find(x=>x.char==='A'),platform=DEFAULT_TILE_TYPES.find(x=>x.char==='=');
 assert.equal(water.liquid,'water');assert.equal(acid.hazardDamage,1);assert.equal(platform.oneWay,true);
 assert.equal(tiles[27].slice(222,226),'====');
 assert.equal(tiles[29].slice(264,269),'=====');
 for(let y=38;y<41;y++)assert.equal(tiles[y].slice(229,262),'~'.repeat(33));
 assert.equal(tiles[41].slice(222,269),'#'.repeat(47));
 assert.equal(tiles[38].slice(7,20),'A'.repeat(13));
 assert.equal(tiles[36].slice(16,19),'===');
 assert.equal(tiles[36].slice(11,14),'===');
 assert.ok(tiles.slice(1,32).every(row=>row.slice(13,16)==='###'));
 assert.equal(tiles[32][13],'.');
 const reward=l.frozenCoreCampaign.points.flamethrower;
 assert.equal(tiles[reward.y+1][reward.x],'=');
});

test('East Works contains ten separate native playable room IDs, not ten décor labels',()=>{
 const l=createFrozenCoreCampaign(),world=new World();
 world.applyData(l);
 const stops=[[330,25],[360,25],[382,25],[411,25],[378,39],[406,37],[427,28],[441,25],[458,25],[484,25]];
 assert.equal(stops.length,EAST_WORKS_SPACES.length);
 const nativeRooms=stops.map(([x,y])=>world.roomAtTile(x,y));
 assert.ok(nativeRooms.every(Number.isInteger));
 assert.equal(new Set(nativeRooms).size,10);
});
test('East Works uses stock frost and counterweight locks and leaves room to return from the vault',()=>{
 const l=createFrozenCoreCampaign();
 for(let y=23;y<27;y++){assert.equal(l.tiles[y][317],'N');assert.equal(l.tiles[y][470],'U');}
 assert.ok(l.tiles.slice(1,23).every(row=>row[317]==='#'&&row[470]==='#'));
 assert.equal(l.tiles[26][466],'T');
 assert.equal(OBSTACLES.N.interactions.chainsaw,undefined);
 assert.equal(OBSTACLES.N.interactions.flamethrower.verb,'melt');
 assert.equal(OBSTACLES.U.interactions.switch.verb,'lift');
 assert.equal(l.tiles[33].slice(20,24),'====');
 assert.equal(l.tiles[30].slice(19,23),'====');
 assert.equal(l.tiles[27].slice(355,360),'=====');
 assert.equal(l.tiles[27].slice(423,431),'========');
});
