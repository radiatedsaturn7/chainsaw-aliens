import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureState,drainCreatureEvents,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
const sight={visible:true,direction:-1,distance:65,random:()=>0};
test('Caretaker chooses restraint and closes past injection range before telegraphing',()=>{
 const s=createCreatureState('caretaker');
 tickCreatureBehavior(s,.1,sight);assert.equal(s.approachAttack,'restrain');assert.equal(s.attack,null);assert.equal(s.phase,'idle');assert(drainCreatureEvents(s).some(e=>e.type==='move'&&e.direction===-1));
 tickCreatureBehavior(s,.1,{...sight,distance:58});assert.equal(s.approachAttack,'restrain');assert.equal(s.attack,null);
 tickCreatureBehavior(s,.1,{...sight,distance:51});assert.equal(s.attack,'restrain');assert.equal(s.phase,'anticipation');assert.equal(s.approachAttack,null);assert(drainCreatureEvents(s).some(e=>e.type==='telegraph'&&e.attack==='restrain'));
});
test('failed treatment appendages invalidate approach and loss of sight abandons it',()=>{
 const s=createCreatureState('caretaker');tickCreatureBehavior(s,.1,sight);applyCreatureHit(s,{weapon:'chainsaw',componentId:'restraint-arm',power:100});s.phase='idle';
 tickCreatureBehavior(s,.1,sight);assert.equal(s.attack,'injection');assert.equal(s.approachAttack,null);
 const other=createCreatureState('caretaker');tickCreatureBehavior(other,.1,sight);tickCreatureBehavior(other,.1,{...sight,visible:false});assert.equal(other.approachAttack,null);assert.equal(other.attack,null);
});
test('treatment approach respects attack history rather than choosing restraint every time',()=>{
 const s=createCreatureState('caretaker');s.history=['restrain'];tickCreatureBehavior(s,.1,sight);assert.equal(s.approachAttack,'drag');assert.equal(s.attack,null);
});
