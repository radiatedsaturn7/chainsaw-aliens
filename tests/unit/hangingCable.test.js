import test from 'node:test';
import assert from 'node:assert/strict';
import HangingCable from '../../src/entities/HangingCable.js';
import Projectile from '../../src/entities/Projectile.js';
import {LEGEND} from '../../src/content/legend.js';
const prior=globalThis.window;globalThis.window={};
const {default:Game}=await import('../../src/game/GameCore.js');
if(prior===undefined)delete globalThis.window;else globalThis.window=prior;

test('cable keeps its ceiling anchor, gently swings and has no gravity or body blocking',()=>{
 const cable=new HangingCable(100,20);let left=Infinity,right=-Infinity;
 for(let i=0;i<600;i++){cable.update(1/60,{x:900,y:900});left=Math.min(left,cable.x);right=Math.max(right,cable.x);assert(Math.abs(Math.hypot(cable.x-100,cable.y-20)-72)<1e-8);}
 assert(left<95&&right>105);assert(right-left<24);assert.equal(cable.anchorY,20);assert.equal(cable.gravity,false);assert.equal(cable.solid,false);assert.equal(cable.bodyDamageEnabled,false);
});
test('warning precedes drops from the swinging tip, independent of player aim',()=>{
 const cable=new HangingCable(40,10),shots=[],context={spawnProjectile:(...a)=>shots.push(a)};
 cable.update(1.5,{x:999,y:-100},context);assert(cable.cooldown<cable.warning);assert.equal(shots.length,0);
 cable.update(.31,{x:999,y:-100},context);assert.equal(shots.length,1);
 assert.deepEqual(shots[0],[cable.x,cable.y+12,0,190,1,{electric:true}]);
 cable.update(20,null,context);assert.equal(shots.length,2,'no catch-up barrage');
});
test('cutting the tip disables drops',()=>{
 const cable=new HangingCable(0,0);cable.damage(1);assert(!cable.dead);cable.damage(1);assert(cable.dead);
 cable.update(10,null,{spawnProjectile:()=>assert.fail('dead cable fires')});
});
test('game factory spawns the editor type with its placement as ceiling attachment',()=>{
 const game=Object.create(Game.prototype);game.enemies=[];
 game.spawnEnemyByType('hanging-cable',160,32);
 assert.equal(game.enemies.length,1);assert(game.enemies[0] instanceof HangingCable);assert.equal(game.enemies[0].anchorX,160);assert.equal(game.enemies[0].anchorY,32);
 assert.equal(LEGEND['hanging-cable'].label,'Hanging cable');
});
test('electrical drops use existing player damage, terrain collision and expiry',()=>{
 const game=Object.create(Game.prototype),hits=[];game.projectiles=[];game.abilities={};
 game.world={tileSize:32,isSolid:()=>false};game.player={x:20,y:30,takeDamage:n=>hits.push(n)};
 game.spawnProjectile(20,11,0,190,1,{electric:true});assert(game.projectiles[0].electric);
 game.updateProjectiles(.1);assert.deepEqual(hits,[1]);assert(game.projectiles[0].dead);
 game.projectiles=[];game.world.isSolid=()=>true;game.spawnProjectile(20,11,0,190,1,{electric:true});game.updateProjectiles(.1);assert.equal(game.projectiles.length,0);assert.equal(hits.length,1);
 const p=new Projectile(0,0,0,190,1,{electric:true});p.update(3.1);assert(p.dead);
 assert.equal(new Projectile(0,0,1,1).electric,false);
});
