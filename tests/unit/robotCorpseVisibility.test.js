import test from 'node:test';
import assert from 'node:assert/strict';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
const old=globalThis.window;globalThis.window={};const {default:Game}=await import('../../src/game/GameCore.js');if(old===undefined)delete globalThis.window;else globalThis.window=old;
for(const id of ['demolisher','watcher','caretaker','employee','loader','compactor','broadcaster','extinguisher','assembler','display'])test(id+' disappears after its breakdown instead of leaving an upright corpse',()=>{
 const e=new CreatureEntity(id,0,0);e.dead=true;e.creatureState.neutralized=true;e.health=0;e.deathTimer=4;
 assert(Game.prototype.shouldKeepDeadEnemyVisible(e));
 e.updateDeath(3.5,{});assert.equal(e.getModelSceneVisual().alpha,.5);
 e.updateDeath(.6,{});assert.equal(e.getModelSceneVisual().alpha,0);assert.equal(Game.prototype.shouldKeepDeadEnemyVisible(e),false);
});
for(const id of ['excavator','conduit'])test(id+' keeps its visible solid wreck',()=>{
 const e=new CreatureEntity(id,0,0);e.dead=true;e.creatureState.neutralized=true;e.deathTimer=0;
 assert(e.isDeadCollidable());assert(Game.prototype.shouldKeepDeadEnemyVisible(e));assert.equal(e.getModelSceneVisual().alpha,1);
});
