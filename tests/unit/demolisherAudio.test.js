import {demolisherAttackKnots} from '../../src/creatures/DemolisherMotion.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
test('Demolisher warning/execution sounds match animation windows and have finite quiet endpoints',()=>{
 for(const rate of [8000,22050,48000])for(const attack of creatureDefinition('demolisher').attacks){
  const warning=creatureCueSamples('demolisher',attack.id+'-anticipation',rate),execution=creatureCueSamples('demolisher',attack.id+'-execution',rate);
  assert.equal(warning.length,Math.ceil(rate*attack.anticipation));assert.equal(execution.length,Math.ceil(rate*attack.active));
  for(const data of [warning,execution]){assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));assert(data.reduce((s,v)=>s+v*v,0)/data.length>.00001);}
  assert.notDeepEqual(warning.slice(0,1000),execution.slice(0,1000));
 }
});
test('Demolisher execution sounds fire once after anticipation even without player contact',()=>{
 for(const attack of creatureDefinition('demolisher').attacks)for(const dt of [1/30,1/60,1/144]){
  const state=createCreatureState('demolisher');Object.assign(state,{attack:attack.id,phase:'anticipation',phaseTime:0});const events=[];
  for(let t=0;t<attack.anticipation+attack.active+.1;t+=dt){tickCreatureBehavior(state,dt,{distance:1000,visible:false});const next=drainCreatureEvents(state);if(t+dt<attack.anticipation-1e-8)assert(!next.some(e=>e.cue===attack.id+'-execution'));events.push(...next);}
  assert.equal(events.filter(e=>e.cue===attack.id+'-execution').length,1);
 }
});

test('Demolisher contact sounds follow animated impacts and do not fire after interruption',()=>{
 for(const [id,fraction]of [['overhead-impact',.8],['stomp',.65]])for(const dt of [1/30,1/60,1/144]){
  const attack=creatureDefinition('demolisher').attacks.find(a=>a.id===id),contact=attack.active*fraction;
  const knot=demolisherAttackKnots(attack).find(k=>Math.abs(k[0]-(attack.anticipation+contact))<1e-8);assert(knot);assert.equal(knot[1],Math.max(...demolisherAttackKnots(attack).map(k=>k[1])));
  for(const interrupted of [false,true]){
   const state=createCreatureState('demolisher');Object.assign(state,{attack:id,phase:'active',phaseTime:0});let count=0;
   for(let t=0;t<attack.active+.2;t+=dt){
    if(interrupted&&t>=contact/2){state.attack=null;state.phase='stagger';}
    tickCreatureBehavior(state,dt,{distance:1000,visible:false});const events=drainCreatureEvents(state).filter(e=>e.cue===id+'-contact');
    if(t+dt<contact-1e-8)assert.equal(events.length,0);count+=events.length;
   }
   assert.equal(count,interrupted?0:1);
  }
  const data=creatureCueSamples('demolisher',id+'-contact',48000);assert.equal(data.length,Math.ceil(.55*48000));assert(data.every(Number.isFinite));assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);
 }
});
