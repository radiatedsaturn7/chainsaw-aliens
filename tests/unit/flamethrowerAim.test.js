import test from 'node:test';import assert from 'node:assert/strict';
import {resolveFlamethrowerAim as aim} from '../../src/creatures/FlamethrowerAim.js';
import {gameplayLocomotion} from '../../src/characters/GameplayCharacterCatalog.js';
test('reversing movement preserves held fire and body facing in both directions',()=>{
 for(const facing of [-1,1]){
  const previous=aim({x:facing,facing});const result=aim({previous,x:-facing,facing:-facing,moveX:-facing});assert.deepEqual(result,{x:facing,y:0,facing,retreating:true});
  assert.equal(gameplayLocomotion({flameRetreating:true,onGround:true,vx:-facing*100,facing,state:'run'}),'backpedal');
  assert.equal(aim({x:-facing,facing:-facing,moveX:-facing}).x,-facing,'New burst can turn');
 }
});
test('up and down remain adjustable during a held retreat',()=>{
 for(const facing of [-1,1]){let previous=aim({x:facing,facing});
  for(const vertical of [-1,1,0]){previous=aim({previous,x:-facing,y:0,facing:-facing,moveX:-facing,vertical});assert.equal(previous.x,facing);assert.equal(previous.y,vertical);assert(previous.retreating);}
  previous=aim({previous,x:0,y:-1,facing,vertical:-1});assert.equal(previous.x,0);assert.equal(previous.y,-1);
  assert.equal(aim({previous,x:-facing,facing:-facing,moveX:-facing}).facing,facing,'Vertical aim retains facing for retreat');
 }
});
test('retreat pose yields to death, hurt, airborne movement and crouching',()=>{
 const base={flameRetreating:true,onGround:true,vx:-100,facing:1,state:'run'};
 for(const [change,expected]of [[{dead:true},'dead'],[{hurtTimer:1},'hurt'],[{onGround:false,vy:100},'fall'],[{ducking:true},'crouchWalk']])assert.equal(gameplayLocomotion({...base,...change}),expected);
});

test('legacy stationary gamepad aiming retains diagonals without creating a retreat',()=>{
 const result=aim({previous:aim({x:1}),x:-1,y:-1,facing:1,moveX:0,directionalAim:true});assert.equal(result.x,-1);assert.equal(result.y,-1);assert(!result.retreating);
});
