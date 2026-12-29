import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {resetFrozenCore,tickFrozenCore,frozenCoreAction} from '../../src/game/FrozenCoreRuntime.js';
import {caitSacrificeHint,respawnCaitSacrifice} from '../../src/game/FrozenCoreCaitSacrifice.js';
function setup(){
 const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);
 const n=world.tileSize,player={x:760.5*n,y:38*n-17,height:34,dead:false,health:5,maxHealth:5};
 const c={x:761.25*n,y:player.y,height:34,onGround:true,dead:false,vx:0,vy:0};
 const game={world,player,abilities:{},objective:'',weaponSlots:[{id:'chainsaw'},{id:'flamethrower'}],removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){},hit(){}}};
 resetFrozenCore(game);
 Object.assign(game.frozenCore,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true});
 game.friendlyCompanion=c;
 return {game,world,level,player,c,n,ward:game.frozenCore.sacrifices.find(s=>s.config.id==='last-connection-pressure'),annex:game.frozenCore.sacrifices[0]};
}
const step=(h,d)=>{for(let t=0;t<d;t+=1/60)tickFrozenCore(h.game,1/60);};
const locked=(w,x,y)=>w.isSolid(x,y,{});
function reach(h,target){
 // Optimistic connectivity: ignore any jump limitations and allow all
 // ordinary one-way grates and chainsaw boards. A fail proves no shortcut.
 const {world}=h,queue=[[700,53]],seen=new Set(['700,53']);
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(x===target[0]&&y===target[1])return true;
  for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const k=a+','+b;if(a<688||a>=world.width||b<1||b>=world.height||seen.has(k))continue;
   if(world.isSolid(a,b,{}, {ignoreOneWay:true})&&world.getTile(a,b)!=='W')continue;
   seen.add(k);queue.push([a,b]);
  }
 }return false;
}
test('ward pressure hatch is mandatory even for optimistic graph reachability; controls are on opposite sides',()=>{
 const h=setup();assert.equal(h.game.frozenCore.sacrifices.length,5);
 assert.ok(locked(h.world,69,63));assert.ok(locked(h.world,758,37));
 assert.ok(!reach(h,[749,37]));assert.ok(reach(h,[760,37]),'theatre side remains reachable');
 assert.equal(frozenCoreAction(h.game),true);step(h,1);
 assert.ok(h.ward.holding);assert.ok(!locked(h.world,758,37));assert.ok(locked(h.world,69,63));
 assert.ok(reach(h,[749,37]),'open ward hatch connects intended path');
});
test('reinforced arms require relief and reunion, then open optional pressure hatch permanently',()=>{
 const h=setup();const {game,player,c,n,world,ward,annex}=h;
 assert.match(caitSacrificeHint(game),/Ask Cait/);
 frozenCoreAction(game);step(h,1);assert.ok(ward.holding);assert.equal(c.facing,-1);
 player.x=749.5*n;step(h,.1);assert.equal(game.frozenCore.reinforcedArms,false);
 player.x=753.5*n;assert.equal(frozenCoreAction(game),true);assert.ok(ward.returning);assert.ok(c.stationed);
 player.x=749.5*n;step(h,.1);assert.equal(game.frozenCore.reinforcedArms,false);
 step(h,1.5);assert.ok(!c.stationed);assert.equal(game.frozenCore.reinforcedArms,true);
 assert.ok(!locked(world,758,37));assert.ok(locked(world,69,63));
 player.x=67.5*n;player.y=64*n-17;c.x=66.65*n;c.y=player.y;c.onGround=true;
 assert.match(caitSacrificeHint(game),/permanently/);
 assert.equal(frozenCoreAction(game),true);assert.ok(annex.released);assert.ok(!locked(world,69,63));assert.equal(c.stationed,false);
 respawnCaitSacrifice(game);assert.ok(!locked(world,69,63));assert.ok(!locked(world,758,37));
});
test('cancel or death outside the second hatch restores only that gate, without opening first',()=>{
 const h=setup();frozenCoreAction(h.game);step(h,1);
 assert.ok(h.ward.holding);assert.equal(frozenCoreAction(h.game),true);
 assert.ok(locked(h.world,758,37));assert.ok(locked(h.world,69,63));assert.equal(h.c.stationed,false);
 h.c.x=761.25*h.n;h.c.onGround=true;frozenCoreAction(h.game);step(h,1);assert.ok(h.ward.holding);
 respawnCaitSacrifice(h.game);assert.ok(locked(h.world,758,37));assert.ok(locked(h.world,69,63));
});
