import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {MACHINE_NEXUS_SPACES} from '../../src/model3d/FrozenCoreMachineNexus.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
function setup(){const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);return {level,world};}
test('nexus adds eight distinct native rooms with solid roofs and bidirectional doorway exits',()=>{
 const {level,world}=setup(),ctx={world,abilities:{}};
 const ids=MACHINE_NEXUS_SPACES.map(s=>world.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,8);
 for(const [,,[x,y,w]] of MACHINE_NEXUS_SPACES)assert.ok(level.tiles[y-1].slice(x,x+w).split('').every(t=>t==='#'||t==='D'));
 for(const [x,y,dx,dy] of [[844,53,1,0],[844,78,1,0],[863,53,1,0],[863,36,1,0],[878,53,1,0],[878,36,1,0],[900,53,1,0],[900,36,1,0],[873,78,1,0],[900,78,1,0],[869,71,0,1]]){
  assert.equal(world.getTile(x,y),'D');
  const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
test('native switch unlocks thermal shortcut without clearing other shutters',()=>{
 const {world}=setup(),n=world.tileSize;const game=Object.assign(Object.create(GameCore.prototype),{world,playtestActive:true,player:{x:890.5*n,y:79.5*n},audio:{interact(){}},spawnEffect(){}});
 assert.ok(world.isSolid(895,79,{}));assert.equal(game.handleSwitchInteraction(),true);
 for(let y=76;y<=79;y++)assert.equal(world.getTile(895,y),'.');
 assert.equal(world.getTile(814,63),'U');assert.equal(world.getTile(690,37),'U');
});
test('normal single jumps reach both upper decks of containment and signal shafts',()=>{
 const {world}=setup(),n=world.tileSize;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]},jump={...idle,wasPressed:k=>k==='jump'};
 for(const [x,floor] of [[869.5,69],[908.5,80]]){
  const p=new Player(x*n,floor*n-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
  for(let i=0;i<20&&(p.y+17)/n>38.2;i++){const before=p.y;p.update(1/60,jump,world,{});for(let f=0;f<100&&!p.onGround;f++)p.update(1/60,idle,world,{});assert.ok(p.onGround);assert.ok(p.y<before-8);}
  assert.ok((p.y+17)/n<=38.2);assert.equal(p.health,5);
 }
});
