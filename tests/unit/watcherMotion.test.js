import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {tickWatcherMotion} from '../../src/creatures/WatcherMotion.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
const make=()=>new Creature('watcher',150,100,{ceilingPath:{minX:100,maxX:200,y:80}});
test('Watcher follows only its authored ceiling and stops at gaps and obstructions',()=>{
 const e=make(),p={x:600,y:250};const home=e.watcherMotion.homeY;
 for(let i=0;i<100;i++)tickWatcherMotion(e,.05,p,{hasCeilingAt:()=>true});assert.equal(e.x,200);assert.equal(e.y,home);assert(!e.gravity);
 e.x=150;tickWatcherMotion(e,.1,p,{hasCeilingAt:()=>false});assert.equal(e.x,150);
 tickWatcherMotion(e,.1,p,{hasCeilingAt:()=>true,creaturePositionClear:()=>false});assert.equal(e.x,150);
 const unpathed=new Creature('watcher',150,100);tickWatcherMotion(unpathed,.1,p);assert.equal(unpathed.x,150);
});
test('drop locks its location, moves during active phase and returns without teleporting through terrain',()=>{
 const e=make(),p={x:150,y:240},s=e.creatureState,home=e.y;s.attack='descend';s.phase='anticipation';tickWatcherMotion(e,.1,p);assert.equal(e.y,home);
 s.phase='active';s.phaseTime=.2;tickWatcherMotion(e,.1,{x:500,y:300});assert(e.y>home&&e.y<240);assert.equal(e.x,150);
 s.phaseTime=.39;tickWatcherMotion(e,.1,p,{creaturePositionClear:(e,x,y)=>y<220});assert(e.y<220);
 s.phase='recovery';s.phaseTime=.5;const bottom=e.y;tickWatcherMotion(e,.1,p);assert(e.y<bottom&&e.y>home);
 s.attack=null;s.phase='idle';tickWatcherMotion(e,.01,{x:150,y:240});assert.equal(e.y,home);
});
test('overheated optics cancel a dive and permanently release the ceiling mount',()=>{
 const e=make(),s=e.creatureState;s.attack='descend';s.phase='active';s.phaseTime=.2;tickWatcherMotion(e,.1,{x:150,y:240});const dropY=e.y;
 applyCreatureHit(s,{weapon:'flamethrower',componentId:'optics',power:3});tickWatcherMotion(e,.2,{x:150,y:240});assert.equal(e.y,dropY);assert(e.gravity);assert.equal(e.watcherMotion.dive,null);assert(e.watcherMotion.hang<1);assert.equal(s.attack,null);
});
test('Watcher leg attack cannot damage a remote player inside the old broad range',()=>{
 const e=make();e.creatureState.posture='grounded';e.watcherMotion.hang=0;e.creatureState.phase='active';e.creatureState.attack='leg-strike';e.creatureState.phaseTime=.1;e.attackClock=.65;e.window={attack:'leg-strike',range:65,damage:1,remaining:.1,hit:false};
 let hits=0;e.update(.001,{x:e.x+60,y:e.y,rect:{x:e.x+55,y:e.y,w:5,h:5},takeDamage:()=>hits++});assert.equal(hits,0);
});
test('Watcher emits an alert once per alarm and respects its cooldown',()=>{
 const e=make();let alerts=0;for(let i=0;i<600;i++)e.update(1/60,{x:450,y:240},{canSeePlayer:()=>true,alertCreatures:()=>alerts++});assert.equal(alerts,1);
});
