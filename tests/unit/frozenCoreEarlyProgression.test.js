import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {resetFrozenCore,tickFrozenCore,respawnFrozenCore,frozenCoreAction} from '../../src/game/FrozenCoreRuntime.js';
import {FrozenCoreSaves} from '../../src/game/FrozenCoreSaves.js';
function fixture(){
 const data=createFrozenCoreCampaign(),world=new World();world.applyData(data);
 const player=new Player((data.spawn.x+.5)*32,(data.spawn.y+.5)*32);
 const game={world,player,abilities:{},weaponSlots:[],enemies:[],lastSave:{x:player.x,y:player.y},removeFriendlyCompanion(){},spawnEffect(){},audio:{hit(){}}};
 resetFrozenCore(game);const p=game.frozenCore.config.points;
 const visit=(q)=>{player.x=(q.x+.5)*32;player.y=(q.y+.5)*32;tickFrozenCore(game,1/60);};
 return {data,world,player,game,p,visit};
}
test('saw is upstairs and the radio warden, not just the marker, controls the battery latch',()=>{
 const {world,game,p,visit}=fixture(),s=game.frozenCore;
 assert.deepEqual(p.chainsaw,{x:79,y:7});
 assert.notEqual(world.roomAtTile(p.chainsaw.x,p.chainsaw.y),world.roomAtTile(82,25));
 visit({x:82,y:25});assert.equal(s.saw,false);
 visit(p.battery);assert.equal(s.saw,false);assert.equal(s.battery,false);assert.equal(s.towerGuard,null);
 visit(p.chainsaw);assert.equal(s.saw,true);
 visit(p.battery);assert.equal(s.battery,false);const first=s.towerGuard;assert.equal(first.health,14);
 first.damage(3);visit(p.battery);assert.equal(s.battery,false);assert.equal(game.enemies.length,1);
 respawnFrozenCore(game);assert.equal(s.towerGuard,null);assert.equal(game.enemies.length,0);
 visit(p.battery);const boss=s.towerGuard;assert.notEqual(boss,first);assert.equal(boss.health,14);
 boss.damage(13);visit(p.battery);assert.equal(s.battery,false);
 boss.damage(1);visit(p.battery);assert.equal(s.towerGuardDefeated,true);assert.equal(s.battery,true);
 visit(p.battery);assert.equal(game.enemies.length,1);visit(p.table);assert.equal(frozenCoreAction(game),true);
});
test('warden telegraphs shots, changes pace as it is damaged, stays on deck',async()=>{
 const {game,p,visit}=fixture();visit(p.chainsaw);visit(p.battery);const b=game.frozenCore.towerGuard,shots=[];
 const player={x:b.x+80,y:b.y};
 for(let i=0;i<300;i++)b.update(1/60,player,{canShoot:()=>true,spawnProjectile:(...a)=>shots.push(a)});
 assert.ok(shots.length>=2);assert.ok(shots.every(a=>a[4]===1));assert.ok(b.x<=b.maxX&&b.x>=b.minX);
 b.damage(9);assert.ok(b.phase>0);player.x=b.minX-20;
 for(let i=0;i<300;i++)b.update(1/60,player,{canShoot:()=>true,spawnProjectile:(...a)=>shots.push(a)});
 assert.ok(b.x>=b.minX&&b.x<=b.maxX);assert.equal(b.y,b.originY);
 const {modelAssets}=await import('../../src/model3d/ModelAssets.js');const visual=b.getModelSceneVisual(),model=modelAssets.get(visual.model.ref);
 assert.ok(model.faces.length>2000);assert.ok(model.materials.some(m=>m.texture?.png?.length&&m.surfaceMaps?.normalMap?.png?.length));assert.ok(model.animations.some(c=>c.id===visual.model.clip));
 const {enemyImpactKind}=await import('../../src/combat/EnemyImpactFX.js');assert.equal(enemyImpactKind(b),'metal-sparks');
 b.damage(100);assert.equal(b.getModelSceneVisual().model.clip,'defeat');
});
test('261-room initial staging saves migrate without losing earned equipment or bypassing the new guard',()=>{
 const a=fixture(),saver=new FrozenCoreSaves(a.game,a.data,{storage:null});saver.bind();a.visit(a.p.chainsaw);
 const snapshot=saver.capture();snapshot.map='f105377b';delete snapshot.towerGuardDefeated;
 const b=fixture(),fresh=new FrozenCoreSaves(b.game,b.data,{storage:null});fresh.bind();assert.equal(fresh.restore(snapshot),true);
 assert.equal(b.game.frozenCore.saw,true);b.visit(b.p.battery);assert.equal(b.game.frozenCore.battery,false);assert.ok(b.game.frozenCore.towerGuard);
 const c=fixture(),oldEarned=structuredClone(snapshot);oldEarned.progress.battery=true;
 const next=new FrozenCoreSaves(c.game,c.data,{storage:null});next.bind();assert.equal(next.restore(oldEarned),true);c.visit(c.p.battery);
 assert.equal(c.game.frozenCore.battery,true);assert.equal(c.game.frozenCore.towerGuardDefeated,true);assert.equal(c.game.frozenCore.towerGuard,null);
});

test('the new saw is reachable from actual starting spawn by single jumps and native door traversal, then back to tower',async()=>{
 globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
 const {default:GameCore}=await import('../../src/game/GameCore.js');
 const {world,game,player:p}=fixture();const {configureCaitBoost}=await import('../../src/game/FrozenCoreCaitBoost.js');configureCaitBoost(game);
 Object.assign(game,{doorCooldown:0,getRoomCameraBounds:()=>null,findDoorExit:GameCore.prototype.findDoorExit,getDoorClusterAtTile:GameCore.prototype.getDoorClusterAtTile});
 let keys=new Set();const input={isDown:k=>keys.has(k),wasPressed:k=>k==='jump'&&keys.has(k),isGamepadDown:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 function step(k=[]){keys=new Set(k);game.doorCooldown=Math.max(0,game.doorCooldown-1/60);
  if(game.doorTransition)GameCore.prototype.updateDoorTransition.call(game,1/60);
  else{p.update(1/60,input,world,game.abilities);const x=Math.floor(p.x/32),y=Math.floor(p.y/32);if(world.getTile(x,y)==='D')GameCore.prototype.startDoorTransition.call(game,x,y,input);tickFrozenCore(game,1/60);}
  assert.equal(p.jumpsRemaining,0);
 }
 const move=dx=>Math.abs(dx)<.1?[]:[dx>0?'right':'left'];
 function wait(n){for(let i=0;i<n;i++)step();}
 function go(x){for(let i=0;i<1000;i++){const dx=x-p.x/32;if(Math.abs(dx)<.16&&!game.doorTransition)return;step(move(dx));}assert.fail('walk stalled at '+x);}
 function hop(x){assert.ok(p.onGround||p.coyote>0||p.onWall!==0);step([...move(x-p.x/32),'jump']);for(let i=0;i<160;i++){step(move(x-p.x/32));if(i>12&&p.onGround&&!game.doorTransition)return;}assert.fail('jump stalled at '+x);}
 function drop(){step(['down','jump']);for(let i=0;i<35;i++)step(['down']);}
 wait(15);go(79.5);go(77.4);assert.equal(game.frozenCore.saw,false);
 hop(77.4);hop(77.4);hop(74.8);hop(74.8);wait(15);go(68.5);wait(12);
 hop(67.5);hop(67.5);hop(68.5);go(74.5);go(79.5);
 assert.equal(game.frozenCore.saw,true);assert.ok(p.y<8*32);
 go(68.5);drop();drop();drop();wait(20);go(74.5);wait(40);go(60.4);
 assert.ok(p.y>25*32);assert.equal(world.roomAtTile(Math.floor(p.x/32),Math.floor(p.y/32)),world.roomAtTile(39,12));
 // Continue on foot to the mast's existing switchback stair. Even reaching
 // the battery pickup cannot set its acquired flag while the Warden lives.
 hop(56);go(53.4);hop(49.6);go(46.2);hop(42.6);go(43.5);hop(47.5);go(45.5);hop(41.1);go(34.5);
 assert.equal(game.frozenCore.battery,false);const guard=game.frozenCore.towerGuard;assert.ok(guard&&!guard.dead);
 // Exercise the engine's real saw attack/overlap/damage method. Stub only
 // rendering/audio/box effects and the missing editor services in this Node
 // fixture. The player walked here; boss HP, inventory, and coordinates are
 // never seeded. Browser integration additionally covers full AI/rendering.
 for(const method of ['doesEntityOverlapRect','getEntityZoneRects','canPlayerDamageEnemyByZones','applyChainsawSlow','applyChainsawBoxDamage','tryNearbyFinisher','enemyUsesCustomDeathState','awardLoot','spawnDeathDebris'])game[method]=GameCore.prototype[method];
 Object.assign(game,{sawAnchor:{active:false},boxes:[],getActiveWeapon:()=>({id:'chainsaw'}),tryObstacleInteraction:()=>false,recordChainsawAttackDebugBox(){},recordWeaponDamageDebugShape(){},recordFeedback(){},testHarness:{recordHit(){}},playability:{recordEnemyHit(){}},audio:{hit(){},bite(){}},spawnEffect(){}});
 go(36.5);wait(12);
 let attackCount=0;
 while(!guard.dead&&attackCount<25){
  GameCore.prototype.handleAttack.call(game,{allowDash:false});attackCount++;
  wait(12);
 }
 assert.ok(guard.dead&&attackCount>=9&&attackCount<=14);assert.equal(game.frozenCore.towerGuardDefeated,true);
 go(34.5);assert.equal(game.frozenCore.battery,true);
 go(40.9);go(43.5);wait(60);go(60.4);wait(10);go(119.5);wait(15);
 assert.equal(frozenCoreAction(game),true);
});

test('legacy cleared Farewell Lounge barricade follows its relocated tiles without losing saved progress',()=>{
 const a=fixture(),saver=new FrozenCoreSaves(a.game,a.data,{storage:null});
 saver.bind();a.visit(a.p.chainsaw);
 const snapshot=saver.capture();
 snapshot.map='f105377b';snapshot.removed=[[732,54],[733,54]];
 const b=fixture(),fresh=new FrozenCoreSaves(b.game,b.data,{storage:null});fresh.bind();
 assert.equal(fresh.restore(snapshot),true);
 assert.equal(b.game.frozenCore.saw,true);
 assert.equal(b.world.getTile(728,54),'.');assert.equal(b.world.getTile(729,54),'.');
 assert.equal(b.world.getTile(734,52),'D');
 const rewritten=fresh.capture();assert.equal(rewritten.map,fresh.fingerprint);
 assert.ok(rewritten.removed.some(q=>q[0]===728&&q[1]===54));
});
