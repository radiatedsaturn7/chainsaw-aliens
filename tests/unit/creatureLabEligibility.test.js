import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureState,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {inspectCreatureFinisherEligibility,creatureEligibilitySummary} from '../../tools/creature-lab/eligibility.js';
test('lab uses actual validated humanoid sockets and responds to component vulnerability',()=>{
 for(const [id,component]of [['scroller','screen'],['display','exterior']]){
  const state=createCreatureState(id);assert(!inspectCreatureFinisherEligibility(state).some(r=>r.eligible));
  applyCreatureHit(state,{weapon:'flamethrower',componentId:component,power:100});
  const rows=inspectCreatureFinisherEligibility(state);assert.equal(rows.length,35);assert.deepEqual(rows.filter(r=>r.eligible).map(r=>r.id),['boot','overhead-slash']);
  assert.match(creatureEligibilitySummary(rows),/Gameplay also checks health, contact, reach and terrain/);
  state.neutralized=true;assert(!inspectCreatureFinisherEligibility(state).some(r=>r.eligible));
 }
});
test('machines and manifestations never gain a finisher from the lab preview',()=>{
 for(const id of ['demolisher','residual','unfinished']){
  const rows=inspectCreatureFinisherEligibility(createCreatureState(id));assert.equal(rows.length,35);assert(!rows.some(r=>r.eligible));assert.match(creatureEligibilitySummary(rows),/No rule-eligible/);
 }
});
