import test from 'node:test';import assert from 'node:assert/strict';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
test('Employee warning/execution sounds match animation windows and have finite quiet endpoints',()=>{
 for(const rate of [8000,22050,48000])for(const attack of creatureDefinition('employee').attacks){
  const warning=creatureCueSamples('employee',attack.id+'-anticipation',rate),execution=creatureCueSamples('employee',attack.id+'-execution',rate);
  assert.equal(warning.length,Math.ceil(rate*attack.anticipation));assert.equal(execution.length,Math.ceil(rate*attack.active));
  for(const data of [warning,execution]){assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));assert(data.reduce((s,v)=>s+v*v,0)/data.length>.00001);}
  assert.notDeepEqual(warning.slice(0,1000),execution.slice(0,1000));
 }
});
test('Employee execution sounds fire once after anticipation even without player contact',()=>{
 for(const attack of creatureDefinition('employee').attacks)for(const dt of [1/30,1/60,1/144]){
  const state=createCreatureState('employee');Object.assign(state,{attack:attack.id,phase:'anticipation',phaseTime:0});const events=[];
  for(let t=0;t<attack.anticipation+attack.active+.1;t+=dt){tickCreatureBehavior(state,dt,{distance:1000,visible:false});const next=drainCreatureEvents(state);if(t+dt<attack.anticipation-1e-8)assert(!next.some(e=>e.cue===attack.id+'-execution'));events.push(...next);}
  assert.equal(events.filter(e=>e.cue===attack.id+'-execution').length,1);
 }
});
