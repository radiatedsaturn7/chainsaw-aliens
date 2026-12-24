import test from 'node:test';import assert from 'node:assert/strict';
import {creatureMachineTarget,interfereCreatureMachine,tickCreatureMachinery,isCreatureMachineInterrupted,resetCreatureMachinery} from '../../src/creatures/CreatureMachinery.js';
import {createCreatureLabLevel} from '../../src/creatures/CreatureLabLevel.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
const setup=()=>{const data=createCreatureLabLevel(),world={data,tileSize:32};const platforms=data.creatureLab.machines.map(t=>({authoredTileX:t.x,authoredTileY:t.y}));const source={creatureId:'residual',x:60.5*32,y:18.5*32,creatureState:{neutralized:false}};return {world,platforms,source};};
test('only a nearby authorized manifestation can affect a linked existing elevator',()=>{
 const {world,platforms,source}=setup();assert.equal(creatureMachineTarget(world,source,platforms).id,'residual-lift');
 assert(!interfereCreatureMachine(world,{...source,creatureId:'loader'},'residual-lift',platforms));assert(!interfereCreatureMachine(world,{...source,x:0},'residual-lift',platforms));assert(!interfereCreatureMachine(world,source,'unfinished-lift',platforms));assert(!interfereCreatureMachine(world,source,'residual-lift',[]));
 assert(interfereCreatureMachine(world,source,'residual-lift',platforms));assert(isCreatureMachineInterrupted(world,platforms[0]));assert(!isCreatureMachineInterrupted(world,platforms[1]));
});
test('interference expires, cannot refresh during cooldown, and never mutates authored level data',()=>{
 const {world,platforms,source}=setup(),before=JSON.stringify(world.data);interfereCreatureMachine(world,source,'residual-lift',platforms);tickCreatureMachinery(world,2);assert(!interfereCreatureMachine(world,source,'residual-lift',platforms));tickCreatureMachinery(world,.6);assert(!isCreatureMachineInterrupted(world,platforms[0]));assert(!creatureMachineTarget(world,source,platforms));tickCreatureMachinery(world,8);assert(creatureMachineTarget(world,source,platforms));assert.equal(JSON.stringify(world.data),before);
});
test('neutralizing the manifestation or resetting the level releases its machine',()=>{
 const {world,platforms,source}=setup();interfereCreatureMachine(world,source,'residual-lift',platforms);source.creatureState.neutralized=true;tickCreatureMachinery(world,0);assert(!isCreatureMachineInterrupted(world,platforms[0]));source.creatureState.neutralized=false;resetCreatureMachinery(world);assert(interfereCreatureMachine(world,source,'residual-lift',platforms));resetCreatureMachinery(world);assert(!isCreatureMachineInterrupted(world,platforms[0]));
});
test('unlinked campaign elevators remain unchanged',()=>{
 const {world,platforms,source}=setup();delete world.data.creatureLab;assert(!creatureMachineTarget(world,source,platforms));assert(!isCreatureMachineInterrupted(world,platforms[0]));
});
test('live manifestation vanish event reaches the authored machine adapter',()=>{
 const {world,platforms}=setup(),e=new CreatureEntity('residual',60.5*32,18.5*32);e.creatureState.phase='observe';e.creatureState.phaseTime=6;
 e.update(.1,{x:e.x+120,y:e.y},{creatureMachineTarget:source=>creatureMachineTarget(world,source,platforms),interfereCreatureMachine:(source,id)=>interfereCreatureMachine(world,source,id,platforms)});assert.equal(e.creatureState.phase,'vanish');assert(isCreatureMachineInterrupted(world,platforms[0]));
});
test('GameCore keeps supporting riders on a stalled elevator and resumes the same path',async()=>{
 const previous=globalThis.window;globalThis.window={};const {default:Game}=await import('../../src/game/GameCore.js');if(previous===undefined)delete globalThis.window;else globalThis.window=previous;
 const {world,platforms,source}=setup(),g=Object.create(Game.prototype);g.world=world;const p={...platforms[0],x:64.5*32,y:19.5*32,tiles:[{dx:0,dy:0}]};g.elevatorPlatforms=[p];
 const rect=g.getElevatorRectAt(p.x,p.y);g.player={x:p.x,y:rect.y-17,width:22,height:34,vy:1,onGround:false,get rect(){return {x:this.x-11,y:this.y-17,w:22,h:34};}};g.advanceElevator=platform=>{platform.y-=2;};
 interfereCreatureMachine(world,source,'residual-lift',platforms);const y=p.y,py=g.player.y;
 g.updateElevators(.1,{x:g.player.x,y:py});assert.equal(p.y,y);assert.equal(g.player.y,py);assert(g.player.onGround);
 tickCreatureMachinery(world,3);g.updateElevators(.1,{x:g.player.x,y:py});assert.equal(p.y,y-2);assert.equal(g.player.y,py-2);
});
