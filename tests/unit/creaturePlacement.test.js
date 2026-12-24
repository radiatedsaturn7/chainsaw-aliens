import test from 'node:test';import assert from 'node:assert/strict';
import {creaturePositionClear,validateRestoredCreaturePlacement} from '../../src/creatures/CreaturePlacement.js';
const fixture=()=>({tileSize:32,width:20,height:12,isEnemySolid:(x,y)=>y===10||x===8&&y===8});
const actor=(x=100,y=300)=>({x,y,width:24,height:40,creatureState:{posture:'grounded',components:{wheels:{failed:true}},placement:{x,y,facing:-1}}});
test('floor contact stays valid while walls and level bounds reject saved positions',()=>{
 const world=fixture(),e=actor();assert(creaturePositionClear(world,{},e,100,300));
 for(const [x,y]of [[268,270],[-20,300],[700,300],[100,420],[NaN,300]])assert(!creaturePositionClear(world,{},e,x,y));
});
test('invalid restored placement returns to authored spawn without reviving components',()=>{
 const e=actor(268,270);assert(!validateRestoredCreaturePlacement(fixture(),{},e,100,200));assert.deepEqual([e.x,e.y],[100,200]);assert.equal(e.creatureState.placement,undefined);assert(e.creatureState.components.wheels.failed);assert.equal(e.creatureState.posture,'grounded');
 const valid=actor();assert(validateRestoredCreaturePlacement(fixture(),{},valid,100,200));assert.equal(valid.y,300);
});
test('ordinary spawns are not relocated and movement checks retain the one-pixel floor tolerance',()=>{
 const e=actor();delete e.creatureState.placement;assert(validateRestoredCreaturePlacement(fixture(),{},e,1,1));assert.equal(e.x,100);
 assert(creaturePositionClear(fixture(),{},e,100,300.5));assert(!creaturePositionClear(fixture(),{},e,100,302));
});
