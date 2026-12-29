import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {SACRIFICE_ROOM} from '../../src/model3d/FrozenCoreSacrificeRoom.js';
import {resetFrozenCore,respawnFrozenCore,tickFrozenCore,frozenCoreAction} from '../../src/game/FrozenCoreRuntime.js';
import {isCaitHoldingDoorCluster,caitSacrificeHint} from '../../src/game/FrozenCoreCaitSacrifice.js';

function setup(){
 const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);
 const n=world.tileSize,player={x:67.5*n,y:64*n-17,height:34,dead:false,health:5,maxHealth:5};
 const companion={x:66.65*n,y:player.y,height:34,onGround:true,dead:false,vx:0,vy:0};
 const game={world,player,abilities:{},objective:'',weaponSlots:[{id:'chainsaw'},{id:'flamethrower'}],
  removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){}}};
 resetFrozenCore(game);
 const s=game.frozenCore;Object.assign(s,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true});
 game.friendlyCompanion=companion;
 return {game,world,level,player,companion,s:s.sacrifice,n};
}
const gateOpen=w=>[60,61,62,63].every(y=>!w.isSolid(69,y,{}));
const gateClosed=w=>[60,61,62,63].every(y=>w.isSolid(69,y,{}));
const move=(h,x,y=64)=>{h.player.x=x*h.n;h.player.y=y*h.n-17;};
const step=(h,duration)=>{for(let t=0;t<duration;t+=1/60)tickFrozenCore(h.game,1/60);};

test('annex is a separate native room bounded by physical roof and a D pressure hatch',()=>{
 const {world,level}=setup();
 const before=world.getRoomBounds(world.roomAtTile(63,63));
 const annex=world.getRoomBounds(world.roomAtTile(...SACRIFICE_ROOM.witness));
 assert.deepEqual([before.minX,before.minY,before.maxX,before.maxY],[56,53,68,63]);
 assert.deepEqual([annex.minX,annex.minY,annex.maxX,annex.maxY],[70,53,88,63]);
 assert.ok(level.tiles[52].slice(70,89).split('').every(t=>t==='#'));
 assert.ok(level.tiles[64].slice(70,89).split('').every(t=>t==='#'));
 assert.ok(gateClosed(world));
 assert.ok(level.decals.some(d=>d.id==='cait-sacrifice-release-console'));
});
test('Cait must be recruited and present; approach is visible, not a remote key unlock',()=>{
 const h=setup(),{game,s,world,companion}=h;
 game.frozenCore.recruited=false;
 assert.equal(frozenCoreAction(game),false);assert.ok(gateClosed(world));
 game.frozenCore.recruited=true;
 companion.x=60*h.n;
 assert.equal(frozenCoreAction(game),true);assert.equal(s.active,false);assert.ok(gateClosed(world));
 companion.x=66.65*h.n;
 assert.match(caitSacrificeHint(game),/Ask Cait/);
 assert.equal(frozenCoreAction(game),true);assert.equal(s.active,true);assert.equal(s.bracing,true);
 assert.ok(companion.stationed);assert.ok(gateClosed(world));step(h,.15);
 assert.equal(s.holding,false);assert.ok(companion.x>66.65*h.n&&companion.x<68.46*h.n);
 step(h,1);assert.equal(s.holding,true);assert.ok(companion.caitHoldingDoor);assert.ok(gateOpen(world));
 assert.equal(isCaitHoldingDoorCluster(game,{minX:69,minY:60,width:1,height:4}),true);
 assert.equal(isCaitHoldingDoorCluster(game,{minX:55,minY:60,width:1,height:4}),false);
});
test('Cait remains stationed while Rob crosses, backtracking can cancel, far switch permanently releases',()=>{
 const h=setup(),{game,s,world,companion,n}=h;
 frozenCoreAction(game);step(h,1);const x=companion.x,y=companion.y;
 move(h,76);step(h,1);
 assert.equal(companion.x,x);assert.equal(companion.y,y);assert.ok(gateOpen(world));assert.ok(s.active);
 assert.match(caitSacrificeHint(game),/holding/);assert.equal(frozenCoreAction(game),false);
 move(h,67.5);assert.equal(frozenCoreAction(game),true);assert.equal(s.active,false);assert.ok(gateClosed(world));assert.equal(companion.stationed,false);
 assert.equal(frozenCoreAction(game),true);step(h,1);move(h,85.5);
 assert.match(caitSacrificeHint(game),/Open pressure relief/);
 assert.equal(frozenCoreAction(game),true);assert.ok(gateOpen(world));assert.equal(s.released,true);
 assert.equal(companion.stationed,true);assert.equal(companion.caitHoldingDoor,false);
 const beforeReturn=companion.x;step(h,.15);assert.ok(companion.x>beforeReturn&&companion.stationed);
 step(h,1);assert.equal(companion.stationed,false);assert.ok(companion.x>70*n);
 move(h,67.5);assert.equal(frozenCoreAction(game),false);assert.ok(gateOpen(world));
 respawnFrozenCore(game);assert.ok(gateOpen(world));
});
test('respawn before release resets outside but cannot lock Rob in the annex',()=>{
 const h=setup(),{game,s,world,companion}=h;
 frozenCoreAction(game);step(h,1);move(h,63.5);respawnFrozenCore(game);
 assert.ok(gateClosed(world));assert.equal(s.active,false);assert.equal(companion.stationed,false);
 move(h,67.5);companion.x=66.65*h.n;companion.y=h.player.y;
 frozenCoreAction(game);step(h,1);move(h,80);respawnFrozenCore(game);
 assert.ok(gateOpen(world));assert.equal(s.holding,true);assert.equal(companion.stationed,true);
 assert.ok(companion.x<69*h.n);
 game.friendlyCompanion=null;step(h,.1);
 assert.ok(gateOpen(world));assert.equal(s.released,true);assert.equal(s.active,false);
});

test('native doorway transition keeps stationed Cait at the hatch until relief',async()=>{
 const oldWindow=globalThis.window;globalThis.window=new EventTarget();globalThis.window.location={search:''};
 try{
  const {default:GameCore}=await import('../../src/game/GameCore.js');
  const h=setup(),{game,s,companion,player,n}=h;
  frozenCoreAction(game);step(h,1);
  const cx=companion.x,cy=companion.y;
  game.doorTransition={from:{x:68.5*n,y:player.y},to:{x:70.5*n,y:player.y},progress:0,duration:.35,exitDir:{dx:1,dy:0}};
  GameCore.prototype.updateDoorTransition.call(game,.35);
  assert.equal(player.x,70.5*n);assert.equal(game.doorTransition,null);
  assert.equal(companion.x,cx);assert.equal(companion.y,cy);assert.equal(s.active,true);
  move(h,85.5);assert.equal(frozenCoreAction(game),true);assert.ok(s.returning);
  step(h,.2);assert.ok(companion.x>cx&&companion.stationed);
  step(h,1);assert.ok(companion.x>70*n&&!companion.stationed);
 }finally{globalThis.window=oldWindow;}
});
