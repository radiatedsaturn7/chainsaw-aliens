import test from 'node:test';import assert from 'node:assert/strict';
import {unfinishedSoundSamples} from '../../src/audio/UnfinishedSound.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {createCreatureState,drainCreatureEvents,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
test('Unfinished manifestation and machine cues are finite and softly bounded at device sample rates',()=>{
 for(const rate of [8000,22050,48000])for(const [cue,duration]of [['manifest',1.6],['machine-interference',.85]]){
  const data=creatureCueSamples('unfinished',cue,rate);assert.equal(data.length,Math.ceil(rate*duration));
  assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.7));
  assert(data.reduce((n,v)=>n+v*v,0)>.1);
 }
 assert.equal(unfinishedSoundSamples('attack',48000),null);
});
test('manifestation contains a local gap and resumes with a structural step',()=>{
 const rate=48000,data=unfinishedSoundSamples('manifest',rate),energy=(a,b)=>data.slice(a*rate,b*rate).reduce((n,v)=>n+v*v,0);
 assert.equal(energy(.56,.71),0);assert(energy(.3,.5)>0);assert(energy(.96,1.05)>0);
 assert.notDeepEqual(data.slice(0,8000),creatureCueSamples('residual','manifest',rate).slice(0,8000));
});
test('encounter produces one manifestation and interference without damage windows or ordinary defeat',()=>{
 const state=createCreatureState('unfinished');
 tickCreatureBehavior(state,.1,{encounterAuthorized:true,distance:200});
 const events=drainCreatureEvents(state);
 for(let i=0;i<10;i++){tickCreatureBehavior(state,.1,{encounterAuthorized:true,distance:40,machineTargetId:'lamp'});events.push(...drainCreatureEvents(state));}
 assert.equal(events.filter(e=>e.type==='manifest').length,1);assert.equal(events.filter(e=>e.type==='machine-interference').length,1);
 assert(!events.some(e=>e.type==='attack-window'));
 for(const weapon of ['chainsaw','flamethrower'])assert.equal(applyCreatureHit(state,{weapon,power:999}).damage,0);
 assert(!state.neutralized);
});
