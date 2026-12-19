import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombatTestLevel} from '../../src/combat/CombatTestArena.js';
import {SCENERY_MODEL_NAMES} from '../../src/model3d/SceneryCatalog.js';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
const previousWindow=globalThis.window;globalThis.window={location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');globalThis.window=previousWindow;

test('connected animation rooms place every scenery asset and survive level serialization',()=>{
 const level=createCombatTestLevel(),refs=new Set(level.decals.map(d=>d.model.ref));
 assert(SCENERY_MODEL_NAMES.every(name=>refs.has(name)));
 assert.equal(level.combatTest.rooms.length,5);
 const world=new World();world.applyData(level);
 for(const room of level.combatTest.rooms.slice(1)){
  assert.equal(world.regionAt(room.visitX,650).name,room.name);
  assert(level.decals.some(p=>p.x>=room.minX&&p.x<room.maxX&&p.depth>0));
  assert(level.decals.some(p=>p.x>=room.minX&&p.x<room.maxX&&p.depth<0));
  // Normal input crosses the bulkhead opening from either side without jumping.
  for(const dir of [-1,1]){
   const player=new Player(room.minX-dir*50,655);player.onGround=true;
   const input={isDown:key=>key===(dir>0?'right':'left'),wasPressed:()=>false,isGamepadDown:()=>false};
   for(let i=0;i<60;i++)player.update(1/60,input,world,{});
   assert((player.x-room.minX)*dir>100);assert.equal(player.y,655);
  }
 }
 const saved=GameCore.prototype.buildWorldData.call({world});
 assert.deepEqual(saved.combatTest.rooms,level.combatTest.rooms);
 assert.equal(saved.decals.length,level.decals.length);
 assert(level.tiles.every(row=>row.length===level.width));
});
