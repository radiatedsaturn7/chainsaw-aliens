import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {createCreatureState,saveCreatureState} from '../../src/creatures/CreatureCombat.js';
test('fallen Watcher restores its floor position and orientation instead of its ceiling mount',()=>{
 const state=createCreatureState('watcher');state.components.optics.failed=true;state.components.optics.health=0;
 const saved={...saveCreatureState(state),placement:{x:350,y:640,facing:-1}},e=new Creature('watcher',100,200,{saved,ceilingPath:{minX:80,maxX:500,y:180}});
 assert.equal(e.x,350);assert.equal(e.y,640);assert.equal(e.facing,-1);assert.equal(e.watcherMotion.hang,0);assert(e.gravity);assert(e.solid);
 e.y=645;assert.equal(e.snapshot().placement.y,645);
 state.components.core.failed=true;state.components.core.health=0;const dead=new Creature('watcher',100,200,{saved:{...saveCreatureState(state),placement:saved.placement}});assert(dead.dead);assert(!dead.solid);assert.equal(dead.y,640);
});
test('dispersed Residual stays intangible when reconstructed from saved state',()=>{
 const state=createCreatureState('residual',{anchorId:'anchor'});state.anchor.health=0;const e=new Creature('residual',100,200,{saved:saveCreatureState(state)});assert(e.dead);assert(!e.gravity);assert(!e.solid);assert.equal(e.getModelSceneVisual(),null);assert.equal(e.snapshot().placement,undefined);
});
