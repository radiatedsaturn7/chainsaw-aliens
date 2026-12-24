import test from 'node:test';import assert from 'node:assert/strict';
import {componentOverlayGeometry} from '../../tools/creature-lab/component-overlay.js';
import {createCreatureState,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
test('overlay follows component exposure and failure, including recovery-only weak points',()=>{
 const state=createCreatureState('demolisher'),model=creatureInspectionModel(state.id),inspect=()=>componentOverlayGeometry(model,state,'left-actuator',{clip:'idle'});
 assert(inspect().some(b=>b.selected));assert(inspect().some(b=>b.component==='core'));
 assert(inspect().filter(b=>b.selected).every(b=>b.status==='protected'));state.phase='recovery';assert(inspect().filter(b=>b.selected).every(b=>b.status==='exposed'));
 applyCreatureHit(state,{componentId:'left-actuator',weapon:'chainsaw',power:100});assert(inspect().filter(b=>b.selected).every(b=>b.status==='disabled'));assert(inspect().filter(b=>b.component==='core').every(b=>b.status==='protected'));
 applyCreatureHit(state,{componentId:'right-actuator',weapon:'chainsaw',power:100});assert(inspect().filter(b=>b.component==='core').every(b=>b.status==='exposed'));
});
test('articulated component boxes move with their animation and do not mutate the source rig',()=>{
 const state=createCreatureState('caretaker'),model=creatureInspectionModel(state.id),before=JSON.stringify(model.collision);
 const a=componentOverlayGeometry(model,state,'treatment-arm',{clip:'attack-arm-sweep',time:0}),b=componentOverlayGeometry(model,state,'treatment-arm',{clip:'attack-arm-sweep',time:.75});
 assert(a.some((box,i)=>JSON.stringify(box.corners)!==JSON.stringify(b[i].corners)));for(const box of b){assert.equal(box.corners.length,8);assert(box.corners.flat().every(Number.isFinite));}assert.equal(JSON.stringify(model.collision),before);
});
test('manifestation bounds never masquerade as damageable weak points',()=>{
 for(const id of ['residual','unfinished']){const state=createCreatureState(id),boxes=componentOverlayGeometry(creatureInspectionModel(id),state,'',{clip:'idle'});assert.equal(boxes.length,0,'Intangible rigs must not gain invented collision boxes');}
});
