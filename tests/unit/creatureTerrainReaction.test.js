import test from 'node:test';import assert from 'node:assert/strict';
import {reactToCreatureFloorLoss} from '../../src/creatures/CreatureTerrainReaction.js';
import {spawnCreatureTerrainDebris} from '../../src/creatures/CreatureTerrainDebris.js';
import {strikeCreatureStructures} from '../../src/creatures/CreatureEnvironment.js';
const fixture=()=>({player:{x:48,y:143,width:22,height:34,onGround:true,vx:17,vy:0,health:12},world:{tileSize:32,isSolid:()=>false},abilities:{},effects:[]});
test('confirmed supporting-floor destruction reacts without moving, hurting or locking Rob',()=>{
 const g=fixture();let tile='#';Object.assign(g.world,{width:5,height:8,data:{creatureEncounters:{structures:[{id:'floor',health:1,creatures:['excavator'],tiles:[{x:1,y:5,tile:'#'}]}]}},getTile:()=>tile,setTile:()=>tile='.',isSolid:()=>tile==='#'});
 const before={...g.player};strikeCreatureStructures(g.world,{creatureId:'excavator',facing:1},[{x:32,y:160,w:32,h:32}],{attack:'overhead'},{onDestroyed:(_,tiles)=>spawnCreatureTerrainDebris(g,{creatureId:'excavator',facing:1},tiles)});
 assert.equal(tile,'.');assert.equal(g.player.creatureReaction.id,'impact');assert.equal(g.player.creatureReaction.cause,'floor-loss');const {creatureReaction,...rest}=g.player;assert.deepEqual(rest,before);assert.equal(g.effects.length,1);
});
test('nearby rubble, airborne players, retained support and active interactions do not trigger a stumble',()=>{
 const removed=[{x:1,y:5}];
 for(const setup of [g=>g.player.onGround=false,g=>g.player.dead=true,g=>g.player.combatAnimation={id:'boot'},g=>g.player.creatureRestraint={},g=>g.player.creatureReaction={id:'lifted'},g=>g.player.x=100,g=>g.player.y=110,g=>g.world.isSolid=()=>true,g=>delete g.world.isSolid]){
  const g=fixture();setup(g);const before=JSON.stringify(g.player);assert(!reactToCreatureFloorLoss(g,removed));assert.equal(JSON.stringify(g.player),before);
 }
 const g=fixture();g.player.x=64;g.world.isSolid=x=>x===2;assert(!reactToCreatureFloorLoss(g,removed),'Adjacent surviving support prevents a false stumble');
});
test('floor-loss reaction fires once and invalid geometry fails closed',()=>{
 const g=fixture();assert(reactToCreatureFloorLoss(g,[{x:1,y:5}]));const reaction=g.player.creatureReaction;assert(!reactToCreatureFloorLoss(g,[{x:1,y:5}]));assert.equal(g.player.creatureReaction,reaction);
 for(const tiles of [[],null,[{x:NaN,y:5}],[{x:1,y:NaN}]])assert(!reactToCreatureFloorLoss(fixture(),tiles));
});
