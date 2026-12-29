import test from 'node:test';import assert from 'node:assert/strict';
import {clipCreatureBeam} from '../../src/creatures/CreatureBeam.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {tickWatcherMotion} from '../../src/creatures/WatcherMotion.js';
const world=(tiles=[])=>({tileSize:32,isEnemySolid:(x,y,a,options)=>{assert.equal(options.ignoreOneWay,true);return tiles.includes(`${x},${y}`);}});
test('beam ends at first wall boundary in either direction',()=>{
 assert.deepEqual(clipCreatureBeam(world(['2,0']),{}, {x:16,y:16},{x:150,y:16}),{x:64,y:16});
 assert.deepEqual(clipCreatureBeam(world(['2,0']),{}, {x:150,y:16},{x:16,y:16}),{x:96,y:16});
 assert.deepEqual(clipCreatureBeam(world(['0,2']),{}, {x:16,y:150},{x:16,y:16}),{x:16,y:96});
});
test('beam does not leak through a tile corner or an occupied source',()=>{
 assert.deepEqual(clipCreatureBeam(world(['1,0']),{}, {x:16,y:16},{x:80,y:80}),{x:32,y:32});
 assert.deepEqual(clipCreatureBeam(world(['0,0']),{}, {x:16,y:16},{x:80,y:80}),{x:16,y:16});
});
test('unobstructed and zero-length beams preserve endpoint, including negative coordinates',()=>{
 for(const target of [{x:16,y:16},{x:-180,y:-37},{x:200,y:200}])assert.deepEqual(clipCreatureBeam(world(),{}, {x:16,y:16},target),target);
});
test('Watcher tracking clips actual displayed endpoint, respects range, and clears on recovery',()=>{
 const e=new Creature('watcher',16,16),s=e.creatureState;s.attack='track-beam';s.phase='anticipation';
 tickWatcherMotion(e,.01,{x:500,y:16},{clipCreatureBeam:(start,target)=>clipCreatureBeam(world(['2,0']),{},start,target)});
 assert.deepEqual(e.watcherMotion.beam,{x:64,y:16});
 s.phase='active';tickWatcherMotion(e,.01,{x:500,y:16});assert.deepEqual(e.watcherMotion.beam,{x:236,y:16});
 s.phase='recovery';tickWatcherMotion(e,.01,{x:500,y:16});assert.equal(e.watcherMotion.beam,null);
});
