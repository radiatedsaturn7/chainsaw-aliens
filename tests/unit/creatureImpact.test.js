import test from 'node:test';import assert from 'node:assert/strict';
import {tickLoaderContact} from '../../src/creatures/CreatureImpact.js';
import Creature from '../../src/creatures/CreatureEntity.js';
const setup=()=>({e:new Creature('loader',0,0),p:{x:40,y:0,vx:0,vy:30,onGround:true,damage:0,takeDamage(n){this.damage+=n;}},w:{attack:'push',damage:1,remaining:.6}});
test('Loader pushes only its contacted target forward with swept wall collision',()=>{
 const {e,p,w}=setup();e.facing=1;e.creatureState.phase='active';
 tickLoaderContact(e,w,.1,p,{playerPositionClear:x=>x<45});
 assert(p.x>40&&p.x<45);assert.equal(p.damage,2);assert(w.crushed);assert.equal(w.remaining,0);assert.equal(e.creatureState.phase,'recovery');
 tickLoaderContact(e,w,.1,p,{playerPositionClear:()=>false});assert.equal(p.damage,2);
});
test('open space permits displacement without inventing crushing damage',()=>{
 const {e,p,w}=setup();e.facing=1;tickLoaderContact(e,w,.1,p,{playerPositionClear:()=>true});assert(Math.abs(p.x-48.5)<1e-8);assert.equal(p.damage,0);assert(!w.crushed);
});
test('Loader does not pull a rear target through its chassis and respects mirrored facing',()=>{
 const {e,p,w}=setup();e.facing=-1;tickLoaderContact(e,w,.1,p);assert.equal(p.x,40);
 p.x=-40;tickLoaderContact(e,w,.1,p);assert(Math.abs(p.x+48.5)<1e-8);
});
test('fork lift launches once, preserves player controls, and respects ceilings',()=>{
 const {e,p,w}=setup();w.attack='lift';tickLoaderContact(e,w,.01,p,{playerPositionClear:()=>true});assert.equal(p.vy,-320);assert.equal(p.onGround,false);assert(!p.creatureRestraint);
 p.vy=-100;tickLoaderContact(e,w,.01,p);assert.equal(p.vy,-100);
 const blocked=setup();blocked.w.attack='lift';tickLoaderContact(blocked.e,blocked.w,.01,blocked.p,{playerPositionClear:()=>false});assert.equal(blocked.p.vy,30);assert(blocked.p.onGround);
});
test('dead players and broken lifting mechanisms receive no launch',()=>{
 for(const kind of ['dead','broken']){const {e,p,w}=setup();w.attack='lift';if(kind==='dead')p.dead=true;else e.creatureState.components.lift.failed=true;tickLoaderContact(e,w,.1,p);assert.equal(p.vy,30);}
});
test('missed Loader attacks cannot move or damage a remote player',()=>{
 const {e,p}=setup();p.x=1000;p.rect={x:990,y:-17,w:22,h:34};e.creatureState.attack='push';e.creatureState.phase='active';e.creatureState.phaseTime=.1;e.window={attack:'push',damage:1,remaining:.4,range:100};e.update(.01,p);assert.equal(p.x,1000);assert.equal(p.damage,0);
});
