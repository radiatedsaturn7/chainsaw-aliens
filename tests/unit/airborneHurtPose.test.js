import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../../src/entities/Player.js';
import {gameplayLocomotion, gameplayVisualState, updateJumpVariant} from '../../src/characters/GameplayCharacterCatalog.js';

const sample=(p,tracker,time)=>{
  const locomotion=gameplayLocomotion(p),state=gameplayVisualState(p);
  return {locomotion,state,flip:updateJumpVariant(tracker,{locomotion,time,interrupted:!['jump','fall'].includes(state)})};
};
function takeoff(p,vy=-280){p.onGround=false;p.vy=vy;p.updateState();}
function land(p){p.onGround=true;p.vy=0;p.updateState();}

test('actual damage during second ascent does not manufacture a third takeoff',()=>{
  const p=new Player(0,0),tracker={};p.health=8;
  takeoff(p);assert.equal(sample(p,tracker,1).flip,null);
  land(p);sample(p,tracker,1.7);
  takeoff(p);assert.equal(sample(p,tracker,2).flip,null);
  const velocity=p.vy;
  assert.equal(p.takeDamage(1),true);
  assert.equal(p.vy,velocity);
  assert.deepEqual(sample(p,tracker,2.04),{locomotion:'jump',state:'hurt',flip:null});
  p.hurtTimer=0;
  assert.deepEqual(sample(p,tracker,2.35),{locomotion:'jump',state:'jump',flip:null});
  assert.equal(tracker.count,2);
  p.vy=80;p.updateState();
  assert.equal(sample(p,tracker,2.5).locomotion,'fall');
  land(p);sample(p,tracker,2.7);
  takeoff(p);assert.equal(sample(p,tracker,3).flip,0);
  assert.equal(tracker.count,3);
});

test('descent damage retains airborne legs, while grounded and lethal states remain unchanged',()=>{
  const p=new Player(0,0),tracker={};p.health=8;
  takeoff(p,120);assert.equal(sample(p,tracker,1).locomotion,'fall');
  assert.equal(p.takeDamage(1),true);
  assert.deepEqual(sample(p,tracker,1.01),{locomotion:'fall',state:'hurt',flip:null});
  land(p);
  assert.deepEqual(sample(p,tracker,1.1),{locomotion:'hurt',state:'hurt',flip:null});
  p.hurtTimer=0;p.invulnTimer=0;
  assert.equal(sample(p,tracker,1.4).state,'idle');
  assert.equal(p.takeDamage(1),true);
  assert.deepEqual(sample(p,tracker,1.5),{locomotion:'hurt',state:'hurt',flip:null});
  p.invulnTimer=0;takeoff(p);p.health=1;
  assert.equal(p.takeDamage(2),true);
  assert.equal(p.dead,true);
  assert.deepEqual(sample(p,tracker,1.6),{locomotion:'dead',state:'dead',flip:null});
});
