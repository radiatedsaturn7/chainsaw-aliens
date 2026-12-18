import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureLabLevel} from '../../src/creatures/CreatureLabLevel.js';
import {creatureLevelConfig,ensureCreatureProgressScope} from '../../src/creatures/CreatureLevelConfig.js';
import {captureCreatureProgress,restoreCreatureProgress} from '../../src/creatures/CreatureProgress.js';
import {createCreatureState,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {creatureMachineTarget} from '../../src/creatures/CreatureMachinery.js';
import {strikeCreatureStructures} from '../../src/creatures/CreatureEnvironment.js';
import {tagCreatureCargo} from '../../src/creatures/CreatureCargo.js';
const old=globalThis.window;globalThis.window={};const {default:Game}=await import('../../src/game/GameCore.js');if(old===undefined)delete globalThis.window;else globalThis.window=old;
function level(){const data=createCreatureLabLevel();data.creatureEncounters=data.creatureLab;delete data.creatureLab;delete data.creatureEncounters.enabled;data.creatureProgressScope='authored-factory';return data;}
test('authored creatures spawn without lab mode while legacy prototypes remain gated',()=>{
 const g=Object.create(Game.prototype);g.enemies=[];g.world={data:level(),tileSize:32};
 const e=g.spawnEnemyByType('creature:employee',100,100);assert.equal(e.type,'creature:employee');assert.equal(e.creatureId,'employee');assert.equal(e.creatureProgressScope,'authored-factory');
 assert.equal(g.spawnEnemyByType('creature:employee',100,100),e);assert.equal(g.enemies.length,1);
 assert.equal(g.spawnEnemyByType('creature-prototype:employee',200,100),null);assert.equal(g.spawnEnemyByType('creature:unknown',200,100),null);assert(!g.world.data.creatureLab);
 const w=g.spawnEnemyByType('creature:watcher',44*32,14*32);assert(w.ceilingPath||w.watcherMotion);
 const d=g.spawnEnemyByType('creature:conduit',272.5*32,20*32);assert.equal(d.conduitDuct.id,'conduit-maintenance-duct');
});
test('authored encounter damage survives saved progress with validated type identity',()=>{
 const key='creature:employee:100,100',state=createCreatureState('employee');applyCreatureHit(state,{weapon:'chainsaw',componentId:'wheels',power:100});
 const g={world:{data:level()},creatureEncounterStates:new Map([[key,state],['creature:loader:100,100',state]])};
 const saved=captureCreatureProgress(g),loaded={world:{data:level()}};restoreCreatureProgress(loaded,JSON.parse(JSON.stringify(saved)));
 assert(loaded.creatureEncounterStates.get(key).components.wheels.failed);assert.equal(loaded.creatureEncounterStates.size,1);
});
test('authored machinery, cargo and demolition reuse existing rules without lab metadata',()=>{
 const data=level(),world={data,tileSize:32,width:data.width,height:data.height,getTile:(x,y)=>data.tiles[y][x],setTile:(x,y,t)=>{data.tiles[y]=data.tiles[y].slice(0,x)+t+data.tiles[y].slice(x+1);}};
 const config=creatureLevelConfig(data),machine=config.machines[0],platform={authoredTileX:machine.x,authoredTileY:machine.y};
 assert.equal(creatureMachineTarget(world,{creatureId:'residual',x:machine.x*32,y:machine.y*32,creatureState:{}},[platform]).id,machine.id);
 const c=config.cargo[0],boxes=[{x:(c.x+.5)*32,y:(c.y+.5)*32}];tagCreatureCargo(world,boxes);assert.equal(boxes[0].creatureCargoId,c.id);
 const structure=config.structures[0],tile=structure.tiles[0];
 assert.deepEqual(strikeCreatureStructures(world,{creatureId:'demolisher'},[{x:tile.x*32,y:tile.y*32,w:32,h:32}],{attack:'pendulum'}),[structure.id]);assert(structure.destroyed);
});
test('authored configuration takes precedence without mutating legacy lab data',()=>{
 const legacy={machines:[]},authored={cargo:[]};assert.equal(creatureLevelConfig({creatureLab:legacy}),legacy);
 assert.equal(creatureLevelConfig({creatureLab:legacy,creatureEncounters:authored}),authored);assert.equal(creatureLevelConfig({creatureLab:legacy,creatureEncounters:[]}),legacy);
});
test('editor placement creates a stable scope once and preserves existing campaign scopes',()=>{
 const data={};ensureCreatureProgressScope(data,'skitter');assert.equal(data.creatureProgressScope,undefined);
 ensureCreatureProgressScope(data,'creature:loader');const scope=data.creatureProgressScope;assert(scope.startsWith('creatures-'));
 ensureCreatureProgressScope(data,'creature:watcher');assert.equal(data.creatureProgressScope,scope);
 const another={};ensureCreatureProgressScope(another,'creature:loader');assert.notEqual(another.creatureProgressScope,scope);
 data.creatureProgressScope='hospital';ensureCreatureProgressScope(data,'creature:residual');assert.equal(data.creatureProgressScope,'hospital');
});

test('direct world placement and imported creatures receive scopes preserved by reset and export',async()=>{
 const {default:World}=await import('../../src/world/World.js');
 const empty=level();empty.enemies=[];delete empty.creatureProgressScope;
 const world=new World();world.applyData(empty);assert.equal(world.data.creatureProgressScope,undefined);
 world.setEnemy(3,4,'creature:employee');const placedScope=world.data.creatureProgressScope;assert(placedScope?.startsWith('creatures-'));
 world.reset();assert.equal(world.data.creatureProgressScope,placedScope);assert.equal(world.enemyAt(3,4).type,'creature:employee');
 const imported=level();delete imported.creatureProgressScope;imported.enemies=[{x:3,y:4,type:'creature:watcher'}];
 world.applyData(imported);const importedScope=world.data.creatureProgressScope;assert(importedScope?.startsWith('creatures-'));assert.notEqual(importedScope,placedScope);
 const exported=JSON.parse(JSON.stringify(world.data));world.applyData(exported);assert.equal(world.data.creatureProgressScope,importedScope);
 world.applyData({...exported,creatureProgressScope:'campaign-existing'});world.setEnemy(4,4,'creature:loader');assert.equal(world.data.creatureProgressScope,'campaign-existing');
});
