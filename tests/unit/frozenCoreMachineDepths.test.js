import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {MACHINE_DEPTH_SPACES} from '../../src/model3d/FrozenCoreMachineDepths.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
function setup(){const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);return {level,world};}
test('depths preserve a roof for all five new chambers and usable two-way native hatches',()=>{
 const {level,world}=setup();const ctx={world,abilities:{}};
 assert.equal(new Set(MACHINE_DEPTH_SPACES.map(s=>world.roomAtTile(...s[3]))).size,5);
 for(const [,,[x,y,w]] of MACHINE_DEPTH_SPACES)assert.ok(level.tiles[y-1].slice(x,x+w).split('').every(t=>t==='#'||t==='D'));
 for(const [x,y,dx,dy] of [[798,55,0,1],[838,55,0,1],[803,78,1,0],[824,78,1,0],[803,62,1,0],[824,62,1,0]]){
  assert.equal(world.getTile(x,y),'D');
  const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
test('isolation switch only clears its own near same-level shutter from control side',()=>{
 const {world}=setup();const n=world.tileSize;
 const game=Object.assign(Object.create(GameCore.prototype),{world,playtestActive:true,player:{x:810.5*n,y:63.5*n},audio:{interact(){}},spawnEffect(){}});
 assert.equal(game.handleSwitchInteraction(),false);assert.equal(world.getTile(814,63),'U');
 game.player.x=820.5*n;game.player.y=54.5*n;
 assert.equal(game.handleSwitchInteraction(),false);assert.equal(world.getTile(814,63),'U');
 game.player.y=63.5*n;assert.equal(game.handleSwitchInteraction(),true);
 for(let y=60;y<=63;y++)assert.equal(world.getTile(814,y),'.');
 assert.equal(world.getTile(690,37),'U','unrelated graveyard shutter unchanged');
});
test('both service shafts climb to the overhead hatch using native single-jump collision',()=>{
 const {world}=setup();const n=world.tileSize;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 const jump={...idle,wasPressed:key=>key==='jump'};
 for(const x of [798.5,838.5]){
  const p=new Player(x*n,80*n-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
  for(let i=0;i<12&&(p.y+17)/n>58.2;i++){
   const before=p.y;p.update(1/60,jump,world,{});for(let f=0;f<100&&!p.onGround;f++)p.update(1/60,idle,world,{});
   assert.ok(p.onGround);assert.ok(p.y<before-8,'climb progress '+x);
  }
  assert.ok((p.y+17)/n<=58.2);assert.equal(p.health,5);
 }
});
test('the earlier Machine Core circuit still admits a single jump across each new floor hatch',()=>{
 const {world}=setup(),n=world.tileSize;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const [start,end] of [[796.4,801.4],[836.4,841.4]]){
  const p=new Player(start*n,55*n-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
  p.update(1/60,{...idle,isDown:k=>k==='right',wasPressed:k=>k==='jump'},world,{});
  for(let i=0;i<70&&!p.onGround;i++)p.update(1/60,{...idle,isDown:k=>k==='right'},world,{});
  for(let i=0;i<40&&(p.x/n<end||Math.abs((p.y+17)/n-55)>.15||!p.onGround);i++)p.update(1/60,{...idle,isDown:k=>k==='right'},world,{});
  assert.ok(p.onGround);assert.ok(p.x/n>=end);assert.ok(Math.abs((p.y+17)/n-55)<.15);assert.equal(p.health,5);
 }
});
