import test from 'node:test';import assert from 'node:assert/strict';
import {finisherPathClear} from '../../src/combat/FinisherClearance.js';
import {FINISHERS,finisherById} from '../../src/combat/CombatChoreography.js';
const setup=facing=>({player:{x:0,y:100,facing},isPlayerPositionClear:()=>true,isEnemyPositionClear:()=>true});
test('all existing choreography paths remain available on clear ground in either facing',()=>{
 for(const facing of [-1,1])for(const clip of FINISHERS)assert(finisherPathClear(setup(facing),{y:100},clip),clip.id);
});
test('chasing finisher rejects an obstacle between authored player keyframes',()=>{
 const clip=finisherById('eye-poke');
 for(const facing of [-1,1]){
  const game=setup(facing);game.isPlayerPositionClear=x=>Math.abs(x-facing*60)>2;
  assert(clip.frames.every(k=>game.isPlayerPositionClear(facing*(k.travel||0)*85)),'old keyframe-only check would miss this obstacle');
  assert(!finisherPathClear(game,{y:100},clip));
 }
});
test('enemy travel is swept independently of stationary player clearance',()=>{
 const game=setup(1);let count=0;game.isEnemyPositionClear=(_enemy,_x,y)=>{count++;return Math.abs(y-80)>2;};
 assert(!finisherPathClear(game,{y:100},finisherById('rising-uppercut')));assert(count>1);
});
test('cached paths still query newly blocked terrain at the current origin',()=>{
 const game=setup(1),enemy={y:100},clip=finisherById('eye-poke');assert(finisherPathClear(game,enemy,clip));
 game.player.x=200;game.isPlayerPositionClear=x=>Math.abs(x-260)>2;assert(!finisherPathClear(game,enemy,clip));
 game.isPlayerPositionClear=()=>true;assert(finisherPathClear(game,enemy,clip));
});
test('editing travel invalidates cached choreography geometry',()=>{
 const game=setup(1),enemy={y:100},clip=finisherById('boot'),last=clip.frames.at(-1),travel=last.travel;
 try{assert(finisherPathClear(game,enemy,clip));last.travel=2;game.isPlayerPositionClear=x=>Math.abs(x-120)>2;assert(!finisherPathClear(game,enemy,clip));}
 finally{if(travel===undefined)delete last.travel;else last.travel=travel;}
});
