import test from 'node:test';import assert from 'node:assert/strict';
import {planCreatureBootContact,creatureBootApproach} from '../../src/creatures/CreatureBootContact.js';
test('boot closes a short horizontal gap smoothly without repositioning the victim',()=>{
 for(const facing of [-1,1]){const foot={x:100,y:50},abdomen={x:100+20*facing,y:51},plan=planCreatureBootContact({foot,abdomen,facing});assert(plan);assert.equal(plan.heightError,1);assert.equal(creatureBootApproach(plan,0),0);assert.equal(creatureBootApproach(plan,.23),20*facing);assert.equal(creatureBootApproach(plan,1),20*facing);assert.equal(foot.x,100);assert.equal(abdomen.y,51);let last=0;for(let i=0;i<=23;i++){const distance=creatureBootApproach(plan,i/100)*facing;assert(distance>=last);assert(distance-last<1.4);last=distance;}}
});
test('unreachable, wrong-height, behind and invalid contacts reject the approach',()=>{
 for(const abdomen of [{x:125,y:50},{x:110,y:54},{x:99,y:50},{x:NaN,y:50}])assert.equal(planCreatureBootContact({foot:{x:100,y:50},abdomen}),null);
 assert.equal(creatureBootApproach(null,.1),0);
});

test('boot approach checks intervening walls and support in both directions without moving actors',async()=>{
 const {creatureBootPathClear}=await import('../../src/creatures/CreatureBootContact.js');
 for(const facing of [-1,1]){
  const p={x:100,y:200,onGround:true},plan={advance:20*facing},samples=[];
  assert(creatureBootPathClear(plan,p,{positionClear:(x,y)=>{samples.push({x,y});return true;},supportedAt:()=>true}));assert.equal(samples.length,21);assert.equal(samples[0].x,100);assert.equal(samples.at(-1).x,100+20*facing);assert.equal(p.x,100);
  const obstacle=100+9*facing;assert(!creatureBootPathClear(plan,p,{positionClear:x=>Math.abs(x-obstacle)>.4,supportedAt:()=>true}));
  assert(!creatureBootPathClear(plan,p,{positionClear:()=>true,supportedAt:x=>Math.abs(x-obstacle)>.4}));
 }
});
test('boot clearance rejects missing support data, airborne players and invalid plans',async()=>{
 const {creatureBootPathClear}=await import('../../src/creatures/CreatureBootContact.js'),p={x:0,y:0,onGround:true},checks={positionClear:()=>true,supportedAt:()=>true};
 for(const plan of [null,{advance:Infinity},{advance:25}])assert(!creatureBootPathClear(plan,p,checks));
 assert(!creatureBootPathClear({advance:5},{...p,onGround:false},checks));assert(!creatureBootPathClear({advance:5},p,{positionClear:()=>true}));assert(!creatureBootPathClear({advance:5},p,{...checks,supportedAt:()=>undefined}));
});

test('world boot clearance respects real tile collisions, one-way floors, hazards and ledges',async()=>{
 const {default:World}=await import('../../src/world/World.js'),{creatureBootWorldPathClear:clear}=await import('../../src/creatures/CreatureBootContact.js');
 const world=new World();world.width=20;world.height=12;world.tiles=Array.from({length:12},(_,y)=>Array(20).fill(y===10?'#':'.'));
 const game={world,player:{x:150,y:280,width:24,height:80,onGround:true},boxes:[],enemies:[],abilities:{}};
 for(const facing of [-1,1])assert(clear({advance:20*facing},game));
 // Mid-body obstruction is not at any of the four corner sample heights.
 world.tiles[8][5]='#';assert(!clear({advance:20},game));world.tiles[8][5]='.';
 world.tiles[10][5]='.';assert(!clear({advance:20},game));world.tiles[10][5]='#';
 world.tileDefinitions.byChar.set('~',{oneWay:true});world.tiles[10].fill('~');assert(clear({advance:20},game));
 world.tileDefinitions.byChar.set('!',{solid:true,hazardDamage:1});world.tiles[10][5]='!';assert(!clear({advance:20},game));
 assert.equal(game.player.x,150);
});
test('world boot clearance rejects crates, solid actors, unsupported platforms and world edges',async()=>{
 const {creatureBootWorldPathClear:clear}=await import('../../src/creatures/CreatureBootContact.js');
 const world={tileSize:32,width:20,height:12,isSolid:(x,y)=>y===10};
 const game={world,player:{x:150,y:280,width:24,height:80,onGround:true},boxes:[],enemies:[],getBoxRect:b=>b};
 game.boxes=[{x:170,y:260,w:10,h:40}];assert(!clear({advance:20},game));game.boxes=[];
 game.enemies=[{x:180,y:280,width:20,height:80,solid:true}];assert(!clear({advance:20},game));game.enemies[0].solid=false;assert(clear({advance:20},game));
 world.isSolid=()=>false;assert(!clear({advance:20},game));
 world.isSolid=(x,y)=>y===10;game.player.x=12;assert(!clear({advance:-20},game));
});
