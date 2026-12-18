import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../../src/entities/Player.js';
import {createCombatTestLevel,tickCombatTestArena} from '../../src/combat/CombatTestArena.js';
function fixture(){
 const level=createCombatTestLevel(),player=new Player(400,600);
 return {player,world:{data:level,tileSize:32},enemies:[],spawnEnemyByType:()=>null};
}
test('animation arena retains damage across ticks and permits death',()=>{
 const game=fixture(),p=game.player,initial=p.health;
 assert(p.takeDamage(1));
 for(let i=0;i<120;i++)tickCombatTestArena(game,1/60);
 assert.equal(p.health,initial-1);
 p.invulnTimer=0;assert(p.takeDamage(initial));assert(p.dead);
 const deadHealth=p.health;tickCombatTestArena(game,1/60);assert.equal(p.health,deadHealth);assert(p.dead);
});
test('arena keeps test fuel but does not change armor or explicit invulnerability',()=>{
 const game=fixture(),p=game.player;p.oilLevel=0;p.armor=2;
 assert(p.takeDamage(1));assert.equal(p.armor,1);
 tickCombatTestArena(game,1/60);assert.equal(p.oilLevel,1);assert.equal(p.armor,1);
 p.invulnTimer=0;p.unlocks={'cheat.ignore':true};
 assert.equal(p.takeDamage(1),false);
});

test('lab damage bypasses saved ignore cheat but respects temporary invulnerability',()=>{
 const p=new Player(0,0);p.unlocks={'cheat.ignore':true};p.ignoreSavedDamageCheat=true;
 const health=p.health;assert(p.takeDamage(1));assert.equal(p.health,health-1);
 assert.equal(p.takeDamage(1),false);
 p.invulnTimer=0;p.ignoreSavedDamageCheat=false;assert.equal(p.takeDamage(1),false);
 assert.equal(p.unlocks['cheat.ignore'],true);
});
