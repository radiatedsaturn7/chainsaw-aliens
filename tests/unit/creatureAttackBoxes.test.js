import test from 'node:test';import assert from 'node:assert/strict';
import {creatureMeleeHitboxes,creatureAttackDebug} from '../../src/creatures/CreatureAttackBoxes.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureComponentRects} from '../../src/creatures/CreatureContacts.js';
test('attack inspection distinguishes windup, live contact, spent contact and recovery',()=>{
 const e=new Creature('caretaker',100,200),s=e.creatureState;s.attack='arm-sweep';s.phase='anticipation';
 let debug=creatureAttackDebug(e);assert(debug.boxes.length);assert(!debug.live);assert.match(debug.label,/anticipation.*no melee damage/);
 s.phase='active';e.window={attack:s.attack,remaining:.3,damage:1};assert(creatureAttackDebug(e).live);
 e.window.hit=true;assert(!creatureAttackDebug(e).live);e.window.hit=false;e.window.remaining=0;assert(!creatureAttackDebug(e).live);
 e.window.remaining=.3;s.phase='recovery';assert(!creatureAttackDebug(e).live);s.phase='idle';assert.equal(creatureAttackDebug(e),null);s.phase='active';e.dead=true;assert.equal(creatureAttackDebug(e),null);
});
test('shared melee volumes preserve actual authored poses and exclude failed components',()=>{
 const e=new Creature('caretaker',100,200),attack='arm-sweep';e.creatureState.attack=attack;e.creatureState.phase='active';e.attackClock=1;
 const shapes=e.inspectionModel.attackCollision[attack];assert(shapes.length);
 assert.deepEqual(creatureMeleeHitboxes(e,attack,60),creatureComponentRects(e.inspectionModel,e.getModelSceneVisual(),shapes));
 for(const shape of shapes)e.creatureState.components[shape.component].failed=true;
 assert.deepEqual(creatureMeleeHitboxes(e,attack,60),[]);
});
test('ranged effects never acquire fallback melee volumes; legacy fallback retains facing and reach',()=>{
 const e={x:100,y:200,height:80,facing:1,inspectionModel:{},creatureState:{components:{}}};
 for(const id of ['discharge','suppress','pressure-blast','eject','launch-scrap','sonic-pulse','disorient'])assert.deepEqual(creatureMeleeHitboxes(e,id,100),[]);
 assert.deepEqual(creatureMeleeHitboxes(e,'legacy',60),[{x:100,y:160,w:60,h:100}]);e.facing=-1;assert.deepEqual(creatureMeleeHitboxes(e,'legacy',60),[{x:40,y:160,w:60,h:100}]);
});

test('non-damaging alarm, tracking and assembly actions have no melee volume',()=>{
 for(const [id,attacks]of [['watcher',['alarm','track-beam']],['assembler',['assemble']]]){
  const e=new Creature(id,100,200);for(const attack of attacks){e.creatureState.attack=attack;e.creatureState.phase='active';e.window={attack,remaining:1,damage:0};assert.deepEqual(creatureMeleeHitboxes(e,attack,100),[]);const debug=creatureAttackDebug(e);assert(!debug.live);assert.deepEqual(debug.boxes,[]);assert.match(debug.label,/no melee volume/);}
 }
});
