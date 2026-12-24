import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {MACHINE_CORE_SPACES} from '../../src/model3d/FrozenCoreMachineCore.js';
import {resetFrozenCore,frozenCoreAction} from '../../src/game/FrozenCoreRuntime.js';
import {respawnCaitSacrifice,caitSacrificeHint} from '../../src/game/FrozenCoreCaitSacrifice.js';
const setup=()=>{
 const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);
 const n=world.tileSize,player={x:783.5*n,y:55*n-17,height:34,dead:false,health:5,maxHealth:5};
 const c={x:783.7*n,y:player.y,height:34,onGround:true,dead:false,vx:0,vy:0};
 const game={world,player,abilities:{},objective:'',weaponSlots:[{id:'chainsaw'},{id:'flamethrower'}],removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){},hit(){}}};
 resetFrozenCore(game);Object.assign(game.frozenCore,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true});game.friendlyCompanion=c;
 return {game,world,level,player,c,n};
};
const lock=(w,x,y)=>w.isDoorLocked(x,y);
test('first Machine Core circuit has five distinct enclosed native rooms and two reinforced doors',()=>{
 const {world,level}=setup();const ids=MACHINE_CORE_SPACES.map(s=>world.roomAtTile(...s[3]));
 assert.equal(new Set(ids).size,5);assert.ok(ids.every(Number.isInteger));
 for(const [,,[x,y,w,h]] of MACHINE_CORE_SPACES){assert.ok(level.tiles[y-1].slice(x,x+w).split('').every(t=>t==='#'));if(y+h!==38||x!==825)assert.ok(level.tiles[y+h].slice(x,x+w).split('').every(t=>t==='#'||t==='='||t==='S'||t==='D'));}
 assert.ok(lock(world,785,54));assert.ok(lock(world,785,37));assert.equal(world.roomAtTile(773,54)!==world.roomAtTile(795,54),true);
});
test('reinforced hatch denies manual hold, opens permanently after arms, upper return stays independent',()=>{
 const {game,world,player,c,n}=setup();
 assert.match(caitSacrificeHint(game),/Reinforced arms/);assert.equal(frozenCoreAction(game),true);
 assert.ok(lock(world,785,54));assert.ok(!c.stationed);assert.equal(game.frozenCore.sacrifice.active,false);
 game.frozenCore.reinforcedArms=true;assert.equal(frozenCoreAction(game),true);assert.ok(!lock(world,785,54));assert.ok(lock(world,785,37));assert.ok(!c.stationed);
 // Death in the machine wing must neither re-lock the open intake nor unlock its return.
 player.x=795.5*n;respawnCaitSacrifice(game);assert.ok(!lock(world,785,54));assert.ok(lock(world,785,37));
 player.x=787.5*n;player.y=38*n-17;c.x=787.7*n;c.y=player.y;c.onGround=true;
 assert.equal(frozenCoreAction(game),true);assert.ok(!lock(world,785,37));assert.ok(!c.stationed);
 respawnCaitSacrifice(game);assert.ok(!lock(world,785,54));assert.ok(!lock(world,785,37));
});
test('even optimistic connectivity cannot bypass reinforced doors from either theatre deck',()=>{
 const {world,game,player,c,n}=setup();
 const reaches=start=>{
  const q=[start],seen=new Set([start.join(',')]);
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x>=786)return true;
   for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const k=a+','+b;if(a<759||a>=world.width||b<1||b>=world.height||seen.has(k))continue;
    if(world.isSolid(a,b,{}, {ignoreOneWay:true})&&world.getTile(a,b)!=='W')continue;
    q.push([a,b]);seen.add(k);
   }
  }return false;
 };
 assert.equal(reaches([780,53]),false);assert.equal(reaches([780,37]),false);
 game.frozenCore.reinforcedArms=true;frozenCoreAction(game);assert.equal(reaches([780,53]),true);
});
test('standard down-jump drops through the lowest cooling deck without altering the solid floor',async()=>{
 const {world,n}=setup();const {default:Player}=await import('../../src/entities/Player.js');
 const p=new Player(833.875*n,52*n-17-.01);p.caitBoostReplacesAirJump=true;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
 assert.ok(p.onGround);p.update(1/60,{...idle,isDown:k=>k==='down',wasPressed:k=>k==='jump'},world,{});
 assert.ok(p.dropTimer>0);for(let i=0;i<60;i++)p.update(1/60,idle,world,{});
 assert.ok(p.onGround);assert.ok(Math.abs((p.y+17)/n-55)<.12);
});
