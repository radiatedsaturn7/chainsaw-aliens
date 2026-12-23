import {UNDERCROFT_SPACES} from '../../src/model3d/FrozenCoreUndercroft.js';
import {RETURN_SPACES} from '../../src/model3d/FrozenCoreReturn.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign,FROZEN_CORE_REGIONS,FROZEN_CORE_SCENERY} from '../../src/model3d/FrozenCoreCampaign.js';
import World from '../../src/world/World.js';
import {OBSTACLES} from '../../src/world/Obstacles.js';
import {VIADUCT_SPACES} from '../../src/model3d/FrozenCoreViaduct.js';
import {EAST_WORKS_SPACES} from '../../src/model3d/FrozenCoreEastWorks.js';
import {DEFAULT_TILE_TYPES} from '../../src/content/tileDefinitions.js';
import {builtinSceneryModel,EDITOR_SCENERY_MODEL_NAMES} from '../../src/model3d/SceneryCatalog.js';

test('Frozen Core is an editable stock campaign with four opening art biomes',()=>{
 const l=createFrozenCoreCampaign(),copy=JSON.parse(JSON.stringify(l));
 assert.deepEqual(l,copy);
 assert.notStrictEqual(l.tiles,createFrozenCoreCampaign().tiles);
 assert.equal(l.tiles.length,l.height);
 assert.ok(l.tiles.every(row=>row.length===l.width));
 assert.equal(l.regions.length,44);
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
  assert.ok(model.faces.length<=2000,ref+' needs a scenery budget review');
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

test('urban viaduct contributes nine reachable-location room witnesses, not nine visual sections',()=>{
 const l=createFrozenCoreCampaign(),w=new World();
 w.applyData(l);
 const existing=[[330,25],[360,25],[382,25],[411,25],[378,39],[406,37],[427,28],[441,25],[458,25],[484,25]];
 const ids=[...existing,...VIADUCT_SPACES.map(s=>s.witness)].map(([x,y])=>w.roomAtTile(x,y));
 assert.equal(VIADUCT_SPACES.length,9);
 assert.ok(ids.every(Number.isInteger));
 assert.equal(new Set(ids).size,19);
 assert.equal(l.tiles[25][493],'D');
});
test('viaduct authored paths use native snow, breakable boards, electricity and session checkpoints',()=>{
 const l=createFrozenCoreCampaign(),world=new World();
 world.applyData(l);
 assert.ok(l.tiles.slice(21,24).every(row=>row[576]==='N'));
 assert.ok(l.tiles.slice(34,37).every(row=>row[561]==='W'));
 assert.equal(l.tiles[27].slice(524,529),'=====');
 assert.equal(l.tiles[24].slice(616,623),'=======');
 assert.equal(l.tiles[40].slice(538,546),'e'.repeat(8));
 assert.equal(l.tiles[40].slice(589,601),'~'.repeat(12));
 assert.ok(world.savePoints.some(p=>p.x===566.5*l.tileSize&&p.y===36.5*l.tileSize));
 assert.ok(world.savePoints.some(p=>p.x===613.5*l.tileSize&&p.y===23.5*l.tileSize));
 assert.equal(l.tiles.flatMap(row=>[...row]).filter(t=>t==='H').length,0,'No persistent reward from this Playtest cache');
});

test('opening indoor camera rooms have stock ceilings and separate native bounds',()=>{
 const l=createFrozenCoreCampaign(),w=new World();
 w.applyData(l);
 for(const [witness,minX,maxX] of [[[82,25],64,98],[[115,25],100,136],[[298,25],282,314]]){
  const id=w.roomAtTile(...witness);
  assert.ok(Number.isInteger(id));
  assert.deepEqual(w.getRoomBounds(id),{minX,maxX,minY:17,maxY:26});
  assert.ok(l.tiles[16].slice(minX-1,maxX+2).split('').every(t=>t==='#'));
  for(const x of [minX-1,maxX+1]){
   assert.equal(l.tiles[24][x],'D');
   assert.equal(w.roomAtTile(x,24),null);
   for(const next of [x-1,x+1]){
    assert.ok(!w.isSolid(next,26,{}),'Door exit tile must be clear on both sides');
   }
  }
 }
 for(const [x,y] of [[39,12],[160,24],[210,24]]){
  assert.equal(l.tiles[16][x]==='#' && l.tiles[16][x-1]==='#' && l.tiles[16][x+1]==='#',false);
  assert.ok(w.getRoomBounds(w.roomAtTile(x,y)).minY<16);
 }
});

test('the boiler loop adds six native rooms without merging existing camera or route witnesses',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);
 const opening=[[5,28],[39,12],[82,25],[115,25],[160,24],[248,38],[298,25]];
 const east=[[330,25],[360,25],[382,25],[411,25],[378,39],[406,37],[427,28],[441,25],[458,25],[484,25]];
 const previous=[...opening,...east,...VIADUCT_SPACES.map(s=>s.witness)].map(t=>w.roomAtTile(...t));
 const next=RETURN_SPACES.map(s=>w.roomAtTile(...s[3]));
 assert.equal(new Set(previous).size,25);
 assert.ok(next.every(Number.isInteger));
 assert.equal(new Set([...previous,...next]).size,31);
});
test('the boiler counterweight has one local shutter, not a second switch or a checkpoint collision',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);
 assert.equal(l.tiles[41].slice(604,613),'=========');
 assert.equal(l.tiles[54][617],'T');
 const nearby=[];
 for(let y=50;y<=58;y++)for(let x=611;x<=623;x++)if(w.getTile(x,y)==='U')nearby.push([x,y]);
 assert.deepEqual(nearby,[[613,52],[613,53],[613,54]]);
 assert.ok(w.savePoints.every(s=>Math.hypot(s.x-617.5*l.tileSize,s.y-54.5*l.tileSize)>=40));
});

test('undercroft adds nine native camera rooms across the opening biomes',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);
 const before=[[5,28],[39,12],[82,25],[115,25],[160,24],[248,38],[298,25],
  ...[[330,25],[360,25],[382,25],[411,25],[378,39],[406,37],[427,28],[441,25],[458,25],[484,25]],...VIADUCT_SPACES.map(s=>s.witness),...RETURN_SPACES.map(s=>s[3])];
 const prior=new Set(before.map(t=>w.roomAtTile(...t)));
 const newIds=UNDERCROFT_SPACES.map(s=>w.roomAtTile(...s[3]));
 assert.equal(prior.size,31);
 assert.ok(newIds.every(Number.isInteger));
 assert.equal(new Set([...prior,...newIds]).size,40);
 assert.deepEqual([...new Set(UNDERCROFT_SPACES.map(s=>s[4]))].sort(),['high-rises','labs','offices','tundra']);
});
test('undercroft shortcuts require the late flame equipment from both ends and preserve doorway thresholds',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);
 assert.equal(l.tiles[27].slice(29,37),'========');
 assert.equal(l.tiles[27].slice(143,151),'========');
 for(const [gate,door] of [[37,39],[142,140]]){
  for(let y=39;y<43;y++)assert.equal(l.tiles[y][gate],'N');
  for(let y=40;y<43;y++)assert.equal(l.tiles[y][door],'D');
  assert.ok(l.tiles.slice(32,39).every(row=>row[gate]==='#'));
 }
 assert.equal(l.tiles[27][136],'#','opening story seal keeps its floor');
 assert.ok(w.savePoints.some(s=>s.x===94.5*l.tileSize&&s.y===42.5*l.tileSize));
 assert.equal(l.tiles[43].slice(68,78),'~~~~~~~~~~');
 assert.equal(l.tiles[43].slice(104,111),'eeeeeee');
 // Rebuilding the native cache after clearing removable barriers must not
 // merge any of the nine rooms. Doorway framing is permanent.
 for(const x of [37,142])for(let y=39;y<43;y++)w.setTile(x,y,'.',{persist:false});
 w.rebuildCaches();
 const ids=UNDERCROFT_SPACES.map(s=>w.roomAtTile(...s[3]));
 assert.ok(ids.every(Number.isInteger));
 assert.equal(new Set(ids).size,9);
});
