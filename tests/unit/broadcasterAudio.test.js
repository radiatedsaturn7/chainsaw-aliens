import test from 'node:test';import assert from 'node:assert/strict';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import {tickSensoryAttack} from '../../src/creatures/CreatureSensory.js';
test('Broadcaster cues fit attack timing, differ by purpose and have bounded click-free endpoints',()=>{
 for(const rate of [8000,22050,48000]){
  const cues=['call-anticipation','sonic-pulse-anticipation','sonic-pulse-contact','component-failed','defeated'],samples=[];
  for(const cue of cues){const data=creatureCueSamples('broadcaster',cue,rate);samples.push(data);let energy=0;for(const x of data){assert(Number.isFinite(x)&&Math.abs(x)<=(cue==='defeated'?.9:.65));energy+=x*x;}assert(energy/data.length>.00001);assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);}
  assert.equal(samples[0].length,rate*1.5);assert.equal(samples[1].length,rate);assert.equal(samples[2].length,Math.ceil(rate*.35));
  for(let i=1;i<samples.length;i++)assert.notDeepEqual(samples[i],samples[i-1]);
 }
});
test('sonic emission sounds exactly once on attack execution even when Rob is outside the pulse',()=>{
 for(const dt of [1/30,1/60,1/144,.25]){
  const state=createCreatureState('broadcaster');state.phase='anticipation';state.attack='sonic-pulse';state.phaseTime=0;drainCreatureEvents(state);
  const events=[];for(let t=0;t<1.8;t+=dt){tickCreatureBehavior(state,dt,{distance:1000,visible:false});events.push(...drainCreatureEvents(state));}
  assert.equal(events.filter(e=>e.type==='sound'&&e.cue==='sonic-pulse-contact').length,1);
 }
 const calls=[],state=createCreatureState('broadcaster'),entity={creatureId:'broadcaster',creatureState:state,x:0,y:0,facing:1};
 tickSensoryAttack(entity,{attack:'sonic-pulse',range:180,duration:.35,damage:1},.35,{x:0,y:0,takeDamage(){}},{creatureCue:(...args)=>calls.push(args)});
 assert.equal(calls.length,0,'player contact must not replay the emitted sound');
});
