import test from 'node:test';
import assert from 'node:assert/strict';
import {
 animationLabPlayerModel,createCombatTestLevel,createAnimationLabSceneryTour,tickCombatTestArena,
 COMBAT_ARENA_NAME,LAB_SCENERY_TOUR_NAME
} from '../../src/combat/CombatTestArena.js';
import {listProjectFiles,loadProjectFile,projectFileExists,hydrateProjectFilePayload} from '../../src/ui/projectFiles.js';

test('optional Scenery Tour is a distinct editable level with the exact stock route and artwork',()=>{
 const stock=createCombatTestLevel();
 const tour=createAnimationLabSceneryTour();
 for(const key of ['spawn','tiles','width','height','tileSize','scene3d','decals','regions','elevators','elevatorPaths','triggers'])
  assert.deepEqual(tour[key],stock[key],key);
 assert.deepEqual(tour.combatTest.rooms,stock.combatTest.rooms);
 assert.deepEqual(tour.enemies,[]);assert(stock.enemies.length>10);
 assert.equal(tour.creatureLab.enabled,false);assert.equal(stock.creatureLab.enabled,true);
 assert.equal(tour.combatTest.sceneryTour,true);assert.equal(stock.combatTest.sceneryTour,undefined);
 assert.equal(stock.combatTest.cycleFinishers,false);
 const world={data:tour,scene3d:tour.scene3d,tileSize:tour.tileSize};
 assert.equal(animationLabPlayerModel(world,true),'Rob Lab Coat');
 tour.combatTest.previewPlayerModel='Cait Winter';
 assert.equal(animationLabPlayerModel(world,true),'Cait Winter');
 assert.equal(animationLabPlayerModel(world,false),null);
});

test('Scenery Tour skips only the lab combat loop; the stock lab retains its roster and spawns',()=>{
 const createGame=data=>({world:{data},player:{x:464,oilLevel:.3},enemies:[],combatArena:null,definitionCount:0,
  registerRuntimeActorDefinition(){this.definitionCount++},spawnEnemyByType(){const e={dead:false};this.enemies.push(e);return e;}});
 const tour=createGame(createAnimationLabSceneryTour());const stock=createGame(createCombatTestLevel());
 for(let n=0;n<15;n++)tickCombatTestArena(tour,1);
 assert.equal(tour.combatArena,null);assert.deepEqual(tour.enemies,[]);assert.equal(tour.definitionCount,0);assert.equal(tour.player.oilLevel,.3);
 tickCombatTestArena(stock,1);
 assert(stock.definitionCount>0);assert.equal(stock.enemies.length,1);assert.equal(stock.enemies[0].combatTestSpawn,true);assert.equal(stock.player.oilLevel,1);
});

test('Level Editor file menu lists and loads both versions independently',async()=>{
 const options={allowSyncFetch:false};
 const files=listProjectFiles('levels',options);
 assert.equal(files.filter(f=>f.name===LAB_SCENERY_TOUR_NAME).length,1);
 assert.equal(files.filter(f=>f.name===COMBAT_ARENA_NAME).length,1);
 assert(projectFileExists('levels',LAB_SCENERY_TOUR_NAME));
 const tour=await hydrateProjectFilePayload('levels',LAB_SCENERY_TOUR_NAME);
 assert.equal(tour.data.combatTest.sceneryTour,true);
 assert.equal(loadProjectFile('levels',COMBAT_ARENA_NAME,options).data.combatTest.sceneryTour,undefined);
 tour.data.tiles.pop();
 assert.notEqual(loadProjectFile('levels',LAB_SCENERY_TOUR_NAME,options).data.tiles.length,tour.data.tiles.length);
});
