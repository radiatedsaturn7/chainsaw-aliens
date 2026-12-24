import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import FrozenCoreArenaBoss from '../../src/entities/FrozenCoreArenaBoss.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {FROZEN_CORE_ARENAS} from '../../src/model3d/FrozenCoreArenaLayout.js';
import {resetFrozenCore,tickFrozenCore,frozenCoreAction,respawnFrozenCore} from '../../src/game/FrozenCoreRuntime.js';
import {FrozenCoreSaves} from '../../src/game/FrozenCoreSaves.js';
import {arenaEncounterHint} from '../../src/game/FrozenCoreArenaEncounters.js';
import {modelAssets} from '../../src/model3d/ModelAssets.js';
import {enemyImpactKind} from '../../src/combat/EnemyImpactFX.js';

globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:GameCore}=await import('../../src/game/GameCore.js');

function fixture(c,{late=true}={}){
 const data=createFrozenCoreCampaign(),world=new World();world.applyData(data);
 const p=new Player((c.minX-2.5)*32,(c.floorY-.8)*32);
 const g={world,player:p,abilities:{},weaponSlots:[],enemies:[],projectiles:[],lastSave:{x:p.x,y:p.y},removeFriendlyCompanion(){},spawnFriendlyCompanion(){},spawnEffect(){},audio:{hit(){},bite(){}},doorCooldown:0,getRoomCameraBounds:()=>null,
  findDoorExit:GameCore.prototype.findDoorExit,getDoorClusterAtTile:GameCore.prototype.getDoorClusterAtTile,
  getActiveWeapon:()=>({id:'chainsaw'}),tryObstacleInteraction:()=>false,recordChainsawAttackDebugBox(){},recordWeaponDamageDebugShape(){},recordFeedback(){},testHarness:{recordHit(){}},playability:{recordEnemyHit(){}},boxes:[],sawAnchor:{active:false}};
 resetFrozenCore(g);
 // Start on the adjacent native landing with equipment normally acquired
 // earlier in the main story. This tests the side-encounter entry itself.
 if(late)Object.assign(g.frozenCore,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true});
 if(late)g.frozenCore.closed.steel=false;
 for(const method of ['doesEntityOverlapRect','getEntityZoneRects','canPlayerDamageEnemyByZones','applyChainsawSlow','applyChainsawBoxDamage','tryNearbyFinisher','enemyUsesCustomDeathState','awardLoot','spawnDeathDebris'])g[method]=GameCore.prototype[method];
 let keys=new Set();const input={isDown:k=>keys.has(k),wasPressed:k=>k==='jump'&&keys.has(k),isGamepadDown:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 function step(k=[]){keys=new Set(k);g.doorCooldown=Math.max(0,g.doorCooldown-1/60);
  if(g.doorTransition)GameCore.prototype.updateDoorTransition.call(g,1/60);
  else{p.update(1/60,input,world,g.abilities);const x=Math.floor(p.x/32),y=Math.floor(p.y/32);if(world.getTile(x,y)==='D')GameCore.prototype.startDoorTransition.call(g,x,y,input);tickFrozenCore(g,1/60);}
 }
 function go(x){for(let i=0;i<600;i++){const dx=x-p.x/32;if(Math.abs(dx)<.15&&!g.doorTransition)return;step([dx>0?'right':'left']);}assert.fail('walk stalled near '+p.x/32);}
 return {data,g,world,p,step,go};
}
test('two side encounters occupy distinct roofed native rooms with clear horizontal approach and safe spawn bounds',()=>{
 for(const c of FROZEN_CORE_ARENAS){
  const {data,world}=fixture(c);
  const room=data.frozenCoreCampaign.rooms.find(r=>r.section===c.section);
  assert.ok(room);assert.deepEqual([room.minX/32,room.maxX/32,room.floorY/32],[c.minX,c.maxX,c.floorY]);
  const a=world.roomAtTile(c.consoleX,c.consoleY),b=world.roomAtTile(c.spawnX,c.floorY-1);assert.equal(a,b);assert.notEqual(a,world.roomAtTile(c.minX-2,c.floorY-1));
  assert.ok(data.decals.some(d=>d.id==='frozen-arena-console-'+c.id));
  for(let x=c.minX;x<c.maxX;x++){
   for(let y=c.floorY-3;y<c.floorY;y++)assert.ok(!world.isSolid(x,y,{}),[c.id,x,y]);
   assert.ok(world.isSolid(x,c.floorY,{}));
  }
 }
});
test('Icebreaker uses a committed jumpable charge and an exposed recovery; Archivist uses fixed rather than tracking pulse columns',()=>{
 const [ice,archive]=FROZEN_CORE_ARENAS;
 const a=new FrozenCoreArenaBoss(ice,32),p={x:a.x-150,y:a.y},shots=[];
 a.update(1,p,{});assert.equal(a.activeAttack,'charge');assert.equal(a.facing,-1);
 p.x=a.x+100;a.update(.86,p,{});assert.ok(a.strikeTime>0);
 const before=a.x;a.update(.1,p,{});assert.ok(a.x<before);assert.ok(a.bodyDamageEnabled);
 for(let i=0;i<90;i++)a.update(1/60,p,{spawnProjectile:(...args)=>shots.push(args)});
 assert.ok(a.x>=a.minX&&a.x<=a.maxX);
 assert.ok(a.vulnerableTimer>0||a.activeAttack==='');
 a.damage(10);
 for(let i=0;i<250;i++)a.update(1/60,p,{spawnProjectile:(...args)=>shots.push(args)});
 assert.ok(shots.some(s=>s[3]===0));
 const b=new FrozenCoreArenaBoss(archive,32),target={x:b.x-120,y:b.y};const bolts=[];
 b.update(1,target,{});assert.equal(b.activeAttack,'archive pulse');const fixed=[...b.targetXs];
 target.x+=200;b.update(1,target,{spawnProjectile:(...s)=>bolts.push(s)});
 assert.deepEqual(bolts.map(s=>s[0]),fixed);assert.ok(bolts.every(s=>s[2]===0&&s[3]>0&&s[5].electric));
 assert.equal(b.x,(archive.spawnX+.5)*32);assert.ok(b.vulnerableTimer>0);
 b.damage(14);
 for(let i=0;i<300;i++)b.update(1/60,target,{spawnProjectile:(...s)=>bolts.push(s)});
 assert.ok(bolts.length>=4);
 for(const boss of [a,b]){
  assert.equal(enemyImpactKind(boss),'metal-sparks');
  const v=boss.getModelSceneVisual(),model=modelAssets.get(v.model.ref);
  assert.ok(model.faces.length>1000);assert.ok(model.materials.some(m=>m.texture?.png?.length));
  assert.ok(model.animations.some(x=>x.id===v.model.clip));
  boss.damage(100);assert.equal(boss.getModelSceneVisual().model.clip,'defeat');
 }
});
for(const c of FROZEN_CORE_ARENAS)test(c.name+' native door, action interaction, actual saw combat, checkpoint and permanent completion',async()=>{
 const {data,g,p,go,step}=fixture(c),s=g.frozenCore;
 const saver=new FrozenCoreSaves(g,data,{storage:null});saver.bind();
 go(c.consoleX+.5);assert.match(arenaEncounterHint(g).text,/Challenge/);assert.equal(s.arenaBattle,null);
 assert.equal(frozenCoreAction(g),true);const guard=s.arenaBattle.guard;
 assert.equal(frozenCoreAction(g),false);assert.equal(g.enemies.filter(e=>e.frozenCoreArenaGuard).length,1);
 assert.equal(saver.capture(),null,'cannot save half-completed encounter');
 go(c.spawnX-1.5);
 const before=guard.health;GameCore.prototype.handleAttack.call(g,{allowDash:false});assert.ok(guard.health<before);
 const previousObjective=s.arenaBattle.previousObjective;
 let attacks=1;while(!guard.dead&&attacks<40){for(let i=0;i<16;i++)step();GameCore.prototype.handleAttack.call(g,{allowDash:false});attacks++;}
 assert.ok(guard.dead);step();assert.deepEqual(s.arenaDefeated,[c.id]);assert.equal(g.objective,previousObjective);
 assert.equal(p.health,p.maxHealth);assert.equal(s.arenaBattle,null);
 const snap=saver.capture();assert.ok(snap);assert.deepEqual(snap.arenaDefeated,[c.id]);
 const next=fixture(c),restored=new FrozenCoreSaves(next.g,next.data,{storage:null});restored.bind();assert.equal(restored.restore(snap),true);
 assert.equal(frozenCoreAction(next.g),false);assert.deepEqual(next.g.frozenCore.arenaDefeated,[c.id]);assert.match(arenaEncounterHint(next.g).text,/offline/i);
});
test('walking out or dying abandons an unfinished side encounter without granting completion; retry restores full boss health',()=>{
 const c=FROZEN_CORE_ARENAS[0],{g,p,go,step}=fixture(c),s=g.frozenCore;
 go(c.consoleX+.5);assert.equal(frozenCoreAction(g),true);const first=s.arenaBattle.guard;first.damage(4);
 go(c.minX-2.5);step();assert.equal(s.arenaBattle,null);assert.deepEqual(s.arenaDefeated,[]);assert.ok(!g.enemies.includes(first));
 go(c.consoleX+.5);assert.equal(frozenCoreAction(g),true);const second=s.arenaBattle.guard;
 assert.notEqual(second,first);assert.equal(second.health,second.maxHealth);
 respawnFrozenCore(g);assert.equal(s.arenaBattle,null);assert.deepEqual(s.arenaDefeated,[]);assert.ok(!g.enemies.includes(second));
});
