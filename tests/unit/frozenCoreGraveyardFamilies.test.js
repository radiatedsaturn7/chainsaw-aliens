import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {GRAVEYARD_FAMILY_SPACES,GRAVEYARD_FAMILY_SCENERY} from '../../src/model3d/FrozenCoreGraveyardFamilies.js';
import {resetFrozenCore} from '../../src/game/FrozenCoreRuntime.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
function setup(){const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);return {level,world};}
test('nine family district rooms are enclosed, with valid native exits and original artwork retained',()=>{
 const {level,world}=setup(),ctx={world,abilities:{}};
 const ids=GRAVEYARD_FAMILY_SPACES.map(s=>world.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,9);
 for(const [,name] of GRAVEYARD_FAMILY_SPACES){const region=level.regions.find(r=>r.name===name);assert.ok(region,name);const [x,y,w]=region.rect;assert.ok(level.tiles[y-1].slice(x,x+w).split('').every(t=>t==='#'||t==='D'),name);}
 for(const [x,y,dx,dy] of [[697,55,0,1],[779,55,0,1],[701,78,1,0],[720,78,1,0],[742,78,1,0],[755,78,1,0],[771,78,1,0],[701,62,1,0],[720,62,1,0],[755,62,1,0],[771,62,1,0]]){
  assert.equal(world.getTile(x,y),'D');
  const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 const newDecals=level.decals.filter(d=>d.id.startsWith('graveyard-family-'));
 for(const ref of Object.values(GRAVEYARD_FAMILY_SCENERY))assert.ok(newDecals.some(d=>d.model.ref===ref),ref);
 assert.equal(newDecals.filter(d=>d.model.ref.startsWith('Digital Graveyard — Last connection chair')).length,3);
});
test('transfer switch opens only its shortcut, not the mandatory pressure or upper-return locks',()=>{
 const {world}=setup(),n=world.tileSize;const game=Object.assign(Object.create(GameCore.prototype),{world,playtestActive:true,player:{x:748.5*n,y:63.5*n,height:34,health:5,maxHealth:5},audio:{interact(){}},spawnEffect(){},abilities:{},weaponSlots:[],removeFriendlyCompanion(){}});
 resetFrozenCore(game);assert.ok(world.isDoorLocked(758,37));
 assert.equal(world.getTile(742,63),'U');assert.equal(game.handleSwitchInteraction(),true);
 for(let y=60;y<=63;y++)assert.equal(world.getTile(742,y),'.');
 assert.equal(world.getTile(690,37),'U');assert.ok(world.isDoorLocked(758,37));assert.equal(game.frozenCore.reinforcedArms,false);
});
test('native single jump still crosses the new optional floor hatches on the original public floor',()=>{
 const {world}=setup(),n=world.tileSize;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const [start,end] of [[694.4,699.4],[776.4,781.4]]){
  const p=new Player(start*n,55*n-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
  p.update(1/60,{...idle,isDown:k=>k==='right',wasPressed:k=>k==='jump'},world,{});
  for(let i=0;i<70&&!p.onGround;i++)p.update(1/60,{...idle,isDown:k=>k==='right'},world,{});
  for(let i=0;i<40&&(p.x/n<end||Math.abs((p.y+17)/n-55)>.15||!p.onGround);i++)p.update(1/60,{...idle,isDown:k=>k==='right'},world,{});
  assert.ok(p.onGround);assert.ok(p.x/n>=end);assert.ok(Math.abs((p.y+17)/n-55)<.15);assert.equal(p.health,5);
 }
});
