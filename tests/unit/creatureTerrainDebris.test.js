import test from 'node:test';import assert from 'node:assert/strict';
import {creatureTerrainDebris,spawnCreatureTerrainDebris} from '../../src/creatures/CreatureTerrainDebris.js';
import {strikeCreatureStructures} from '../../src/creatures/CreatureEnvironment.js';
const world=()=>({tileSize:32,isSolid:(x,y)=>x>=4||y>=5});
test('fragments are bounded, move ballistically, settle outside floors and walls, and expire',()=>{
 const w=world(),e=creatureTerrainDebris(w,Array.from({length:40},()=>({x:1,y:2})));assert.equal(e.particles.length,24);
 const start=e.particles[0].y;e.update(.1);assert(e.particles[0].y<start);
 for(let i=0;i<150;i++)e.update(1/60);
 assert(!e.alive);assert(e.particles.some(p=>p.resting));
 for(const p of e.particles){assert(p.x+p.r<128);assert(p.y+p.r<160);}
});
test('large time steps cannot tunnel fragments through a one-tile wall',()=>{
 const e=creatureTerrainDebris(world(),[{x:1,y:2}]);for(const p of e.particles){p.vx=1200;p.vy=0;}
 e.update(.25);for(const p of e.particles)assert(p.x+p.r<128);
});
test('terrain destruction emits only matching tiles once, after destruction',()=>{
 let tile='#',events=0;const w={width:2,height:2,tileSize:32,data:{creatureLab:{structures:[{id:'floor',health:1,creatures:['excavator'],tiles:[{x:0,y:0,tile:'#'},{x:1,y:0,tile:'#'}]}]}},getTile:x=>x===0?tile:'M',setTile:()=>tile='.'};
 const options={onDestroyed:(_target,tiles)=>{events++;assert.equal(tile,'.');assert.deepEqual(tiles,[{x:0,y:0,tile:'#'}]);}},window={attack:'overhead'};
 for(let i=0;i<3;i++)strikeCreatureStructures(w,{creatureId:'excavator'},[{x:0,y:0,w:32,h:32}],window,options);assert.equal(events,1);
});
test('repeated breaks cap active debris without deleting unrelated effects',()=>{
 const other={type:'fire'},game={world:world(),effects:[other]};for(let i=0;i<10;i++)spawnCreatureTerrainDebris(game,{facing:1},[{x:1,y:2}]);
 assert.equal(game.effects.length,5);assert(game.effects.includes(other));
});

test('collapse audio follows confirmed destruction once, at the damaged terrain position',()=>{
 let tile='#';const calls=[],w={...world(),width:2,height:2,data:{creatureLab:{structures:[{id:'support',health:2,creatures:['demolisher'],tiles:[{x:0,y:0,tile:'#'}]}]}},getTile:()=>tile,setTile:()=>tile='.'};
 const game={world:w,player:{x:116},effects:[],audio:{creatureCue:(...args)=>calls.push(args)}},source={creatureId:'demolisher',x:0,facing:1},options={onDestroyed:(_,tiles)=>spawnCreatureTerrainDebris(game,source,tiles)},box={x:0,y:0,w:32,h:32};
 strikeCreatureStructures(w,source,[{x:80,y:80,w:2,h:2}],{attack:'overhead-impact'},options);assert.equal(calls.length,0);
 const first={attack:'overhead-impact'};for(let i=0;i<3;i++)strikeCreatureStructures(w,source,[box],first,options);assert.equal(calls.length,0);assert.equal(tile,'#');
 for(let i=0;i<3;i++)strikeCreatureStructures(w,source,[box],{attack:'overhead-impact'},options);assert.equal(calls.length,1);assert.equal(tile,'.');assert.equal(calls[0][0],'demolisher');assert.equal(calls[0][1],'terrain-collapse');assert.equal(calls[0][2].pan,-100/450);assert(calls[0][2].gain>0);
});
