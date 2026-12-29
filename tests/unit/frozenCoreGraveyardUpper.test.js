import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {GRAVEYARD_UPPER_SPACES,GRAVEYARD_UPPER_SCENERY} from '../../src/model3d/FrozenCoreGraveyardUpper.js';
import {resetFrozenCore} from '../../src/game/FrozenCoreRuntime.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
function setup(){const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);return {level,world};}
test('the upper district has fourteen more distinct native rooms and paired hatch exits',()=>{
 const {level,world}=setup(),ctx={world,abilities:{}};
 const ids=GRAVEYARD_UPPER_SPACES.map(s=>world.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,14);
 for(const [,,[x,y,w]] of GRAVEYARD_UPPER_SPACES)assert.ok(level.tiles[y-1].slice(x,x+w).split('').every(t=>t==='#'||t==='D'));
 for(const [x,y,dx,dy] of [[696,28,0,1],[753,28,0,1],[717,19,0,1],[740,9,0,1],
  [701,7,1,0],[712,7,1,0],[734,7,1,0],[746,7,1,0],[701,17,1,0],[712,17,1,0],[723,17,1,0],[734,17,1,0],[746,17,1,0],[701,26,1,0],[712,26,1,0],[723,26,1,0],[746,26,1,0]]){
  assert.equal(world.getTile(x,y),'D');
  const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 for(const ref of Object.values(GRAVEYARD_UPPER_SCENERY))assert.ok(level.decals.some(d=>d.model.ref===ref),ref);
});
test('upper switch routes preserve the mandatory ward lock and do not connect through the theatre roof',()=>{
 const {world}=setup(),n=world.tileSize;const game=Object.assign(Object.create(GameCore.prototype),{world,playtestActive:true,player:{x:729.5*n,y:8.5*n,height:34,health:5,maxHealth:5},audio:{interact(){}},spawnEffect(){},abilities:{},weaponSlots:[],removeFriendlyCompanion(){}});
 resetFrozenCore(game);
 const reach=(target)=>{
  const q=[[773,54]],seen=new Set(['773,54']);
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===target[0]&&y===target[1])return true;
   for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const k=a+','+b;if(a<688||a>=world.width||b<1||b>=world.height||seen.has(k))continue;
    if(world.isSolid(a,b,{}, {ignoreOneWay:true})&&world.getTile(a,b)!=='W')continue;
    q.push([a,b]);seen.add(k);
   }
  }return false;
 };
 assert.ok(world.isDoorLocked(758,37));assert.equal(reach([749,37]),false);
 for(const [,,,p] of GRAVEYARD_UPPER_SPACES)assert.equal(reach(p),false,'no bypass '+p);
 assert.equal(game.handleSwitchInteraction(),true);assert.equal(world.getTile(723,8),'.');
 assert.equal(world.getTile(734,27),'U');game.player.x=740.5*n;game.player.y=27.5*n;
 assert.equal(game.handleSwitchInteraction(),true);assert.equal(world.getTile(734,27),'.');
 assert.ok(world.isDoorLocked(758,37));assert.equal(reach([749,37]),false);
});
test('ordinary single jumps reach both roof hatches and both new shaft tops',()=>{
 const {world}=setup(),n=world.tileSize;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]},jump={...idle,wasPressed:k=>k==='jump'};
 for(const [x,floor,target] of [[696.5,38,31],[753.5,38,31],[699.5,28,9],[756.5,28,9]]){
   const p=new Player(x*n,floor*n-17-.01);p.caitBoostReplacesAirJump=true;
   for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
   for(let i=0;i<15&&(p.y+17)/n>target+.2;i++){const before=p.y;p.update(1/60,jump,world,{});for(let f=0;f<100&&!p.onGround;f++)p.update(1/60,idle,world,{});assert.ok(p.onGround);assert.ok(p.y<before-8,'x '+x+' floor '+floor);}
   assert.ok((p.y+17)/n<=target+.2);assert.equal(p.health,5);
 }
});
