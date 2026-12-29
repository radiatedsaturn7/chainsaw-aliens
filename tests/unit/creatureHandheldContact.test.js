import test from 'node:test';
import assert from 'node:assert/strict';
const previous=globalThis.window;globalThis.window={location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');globalThis.window=previous;
function fixture(){const game=Object.create(GameCore.prototype);game.player={x:0,y:0};return game;}
test('an unavailable native saw cannot fall back to broad creature damage',()=>{
 const game=fixture();let rectangles=0;
 const enemy={canReceiveSawSegment:()=>true,canReceiveContact:()=>{rectangles++;return true;}};
 assert.equal(game.canPlayerDamageEnemyByZones(enemy,{x:0,y:0,w:100,h:100},{handheldSaw:true}),false);
 assert.equal(rectangles,0);
});
test('remote saw impacts retain their projectile contact rectangle',()=>{
 const game=fixture();game.player.mechanicalCutWeight=1;const rect={x:500,y:100,w:20,h:20};let received;
 const enemy={canReceiveSawSegment(){throw Error('Remote impact must not query the held saw');},canReceiveContact:r=>{received=r;return true;}};
 assert(game.canPlayerDamageEnemyByZones(enemy,rect,{handheldSaw:false}));assert.equal(received,rect);
});
test('legacy actors without articulated blade contacts retain existing collision zones',()=>{
 const game=fixture();const rect={x:0,y:0,w:10,h:10};let received;
 const enemy={canReceiveContact:r=>{received=r;return true;}};
 assert(game.canPlayerDamageEnemyByZones(enemy,rect,{handheldSaw:true}));assert.equal(received,rect);
});
test('an intangible manifestation keeps its harmless miss-contact path',()=>{
 const game=fixture();let missed=false;
 const enemy={creatureState:{physical:false},canReceiveSawSegment(){throw Error('Intangible form has no physical blade contact');},canReceiveContact:()=>{missed=true;return true;}};
 assert(game.canPlayerDamageEnemyByZones(enemy,{x:0,y:0,w:10,h:10},{handheldSaw:true}));assert(missed);assert(!game.player.creatureSawContactPose);
});
