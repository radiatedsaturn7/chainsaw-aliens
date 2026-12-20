import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ScriptedActor from '../../src/entities/ScriptedActor.js';
import EnemyBase from '../../src/entities/EnemyBase.js';
import Player from '../../src/entities/Player.js';
const oldWindow=globalThis.window;globalThis.window={location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');globalThis.window=oldWindow;
const read=name=>JSON.parse(fs.readFileSync(new URL(`../../data/server-storage/files/actors/${name}/document.json`,import.meta.url)));
function gameWith(enemy){
 const game=Object.create(GameCore.prototype);game.enemies=[enemy];game.player=new Player(enemy.x,enemy.y);game.world={tileSize:32};game.abilities={};game.input={};game.boss=null;
 game.permanentlyDeadRoomEnemyKeys=new Set();
 for(const name of ['spawnProjectile','spawnBeam','spawnHomingMissile','emitActionParticles','playActorMidi','stopActorMidi','playSfxById','stopSfxById','applyEnemyGravity','resolveEnemyCollision','resolvePlayerTileOverlap','applyPlayerKnockback'])game[name]=()=>{};
 game.isRevHeld=()=>false;game.isPlayerBlockedAt=()=>false;game.isPlayerPositionClear=()=>true;game.canEnemySeePlayer=()=>false;
 return game;
}
for(const file of ['Husk1.json','Husk2.json','New Actor.json']){
 test(`${file}: living model enemy deals damage; dead hidden enemy neither blocks nor damages`,()=>{
  const enemy=new ScriptedActor(100,100,read(file)),game=gameWith(enemy);
  assert.ok(enemy.getModelSceneVisual()?.model.ref);game.updateEnemies(0);
  assert.equal(game.player.health,4,'live contact must damage the player');assert.equal(game.player.invulnTimer,.6);
  enemy.damage(999);assert.equal(enemy.dead,true);assert.equal(game.shouldKeepDeadEnemyVisible(enemy),false);
  game.player.x=100;game.player.y=100;game.player.invulnTimer=0;game.player.onGround=false;game.player.vx=12;
  game.updateEnemies(.016);
  assert.equal(game.player.health,4);assert.equal(game.player.x,100);assert.equal(game.player.y,100);assert.equal(game.player.vx,12);assert.equal(game.player.onGround,false);
 });
}
test('direct execution death cannot leave a solid blocker, including the same-frame overlap path',()=>{
 const enemy=new EnemyBase(100,100),game=gameWith(enemy);enemy.dead=true;
 assert.equal(game.resolvePlayerEnemyOverlap(enemy),false);game.updateEnemies(.016);assert.equal(game.player.y,100);assert.equal(game.player.health,5);
});
test('authored solid zones on a dead actor do not leave an invisible wall',()=>{
 const definition=read('Husk1.json');definition.collisionZones=[{type:'solid-damage-player',x:0,y:0,width:64,height:64}];
 const enemy=new ScriptedActor(100,100,definition),game=gameWith(enemy);enemy.damage(999);game.updateEnemies(.016);
 assert.equal(game.player.x,100);assert.equal(game.player.y,100);assert.equal(game.player.health,5);
});
test('boss explicitly retains its visible collidable corpse without contact damage',()=>{
 const enemy=new ScriptedActor(100,100,read('Head.json')),game=gameWith(enemy);enemy.damage(999);
 assert.equal(enemy.isDeadCollidable(),true);assert.equal(game.shouldKeepDeadEnemyVisible(enemy),true);
 const zone=enemy.getCollisionZoneRects(['solid'])[0];game.player.x=zone.x+zone.w/2;game.player.y=zone.y+zone.h/2;
 const before=[game.player.x,game.player.y];game.updateEnemies(0);
 assert.notDeepEqual([game.player.x,game.player.y],before);assert.equal(game.player.health,5);assert.equal(enemy.bodyDamageEnabled,false);
 assert.ok(enemy.getModelSceneVisual()?.model.ref.endsWith('-dead'));
});
test('a hidden corpse cannot push the player out of contact before a living enemy applies damage',()=>{
 const corpse=new ScriptedActor(100,100,read('Husk1.json'));corpse.damage(999);
 const living=new ScriptedActor(100,100,read('Husk2.json')),game=gameWith(corpse);game.enemies.push(living);living.stateId='state-4';living.stateTimer=.4;
 game.updateEnemies(0);assert.equal(game.player.health,4);assert.equal(living.damagedPlayerThisFrame,true);
});

for(const file of ['Husk1.json','Husk2.json'])test(`${file}: touching a husk damages during idle, wind-up and recovery, respecting player invulnerability`,()=>{
 for(const [state,time] of [['idle',0],['state-4',.1],['state-4',.8],['husk-grab',0],['husk-bite',.8]]){
  const enemy=new ScriptedActor(100,100,read(file)),game=gameWith(enemy);
  enemy.stateId=state;enemy.stateTimer=time;
  assert.equal(enemy.getMeleeAttackRect(),null);
  game.updateEnemies(0);assert.equal(game.player.health,4,`${state}/${time}`);
  game.updateEnemies(0);assert.equal(game.player.health,4,'invulnerability prevents repeated contact hits');
 }
});
