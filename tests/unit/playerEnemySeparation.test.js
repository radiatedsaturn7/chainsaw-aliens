import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../../src/entities/Player.js';
const previous=globalThis.window;globalThis.window={location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');globalThis.window=previous;
for(const side of [-1,1])test(`player exits the nearest side of a wider enemy (${side})`,()=>{
 const game=Object.create(GameCore.prototype);game.player=new Player(100+side*25,100);game.isPlayerPositionClear=()=>true;
 const enemy={x:100,y:100,rect:{x:20,y:30,w:160,h:140}};
 assert(game.resolvePlayerEnemyOverlap(enemy));
 assert(side<0?game.player.x+game.player.width/2<=20:game.player.x-game.player.width/2>=180,'separation must not cross the enemy center');
 const x=game.player.x;assert(!game.resolvePlayerEnemyOverlap(enemy));assert.equal(game.player.x,x);
});
test('a player above the center of a tall enemy separates upward',()=>{
 const game=Object.create(GameCore.prototype);game.player=new Player(100,80);game.isPlayerPositionClear=()=>true;
 const enemy={x:100,y:100,rect:{x:-100,y:40,w:400,h:120}};
 assert(game.resolvePlayerEnemyOverlap(enemy));assert(game.player.y+game.player.height/2<=40);assert(game.player.onGround);
});
test('a player below the center of a tall enemy separates downward without gaining support',()=>{
 const game=Object.create(GameCore.prototype);game.player=new Player(100,120);game.isPlayerPositionClear=()=>true;game.player.onGround=false;
 const enemy={x:100,y:100,rect:{x:-100,y:40,w:400,h:120}};
 assert(game.resolvePlayerEnemyOverlap(enemy));assert(game.player.y-game.player.height/2>=160);assert.equal(game.player.onGround,false);
});
test('blocked separation does not teleport the player through an obstacle',()=>{
 const game=Object.create(GameCore.prototype);game.player=new Player(75,100);const attempts=[];
 game.isPlayerPositionClear=(x,y)=>{attempts.push({x,y});return false;};
 const enemy={x:100,y:100,rect:{x:20,y:30,w:160,h:140}};
 game.resolvePlayerEnemyOverlap(enemy);assert.equal(game.player.x,75);assert.equal(attempts.length,1);assert(attempts[0].x<75);
});
