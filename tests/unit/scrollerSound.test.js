import test from 'node:test';import assert from 'node:assert/strict';
import {scrollerSoundSamples} from '../../src/audio/ScrollerSound.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
test('Scroller cues follow attack duration with finite bounded samples and faded edges',()=>{
 for(const rate of [8000,22050,48000])for(const a of creatureDefinition('scroller').attacks)for(const phase of ['anticipation','execution','contact']){
  const cue=a.id+'-'+phase,data=creatureCueSamples('scroller',cue,rate);
  assert.equal(data.length,Math.ceil(rate*(phase==='anticipation'?a.anticipation:phase==='execution'?a.active:.25)));
  assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));
  assert(data.reduce((n,v)=>n+v*v,0)>.1);
 }
 assert.equal(scrollerSoundSamples('unrecognized',8000),null);
});
test('distinct attack warning signatures differ and defeat winds down',()=>{
 const cues=creatureDefinition('scroller').attacks.map(a=>scrollerSoundSamples(a.id+'-anticipation',22050).slice(0,6000));
 for(let i=0;i<cues.length;i++)for(let j=i+1;j<cues.length;j++)assert.notDeepEqual(cues[i],cues[j]);
 for(const cue of ['component-failed','defeated']){
  const data=scrollerSoundSamples(cue,22050),n=Math.floor(data.length/4);
  const energy=s=>s.reduce((a,v)=>a+v*v,0);
  assert(energy(data.slice(0,n))>energy(data.slice(-n))*10);
 }
});
test('every Scroller attack emits execution once at the active boundary',()=>{
 for(const a of creatureDefinition('scroller').attacks)for(const fps of [30,60,144]){
  const state=createCreatureState('scroller');Object.assign(state,{attack:a.id,phase:'anticipation',phaseTime:0});
  const events=[];let time=0;
  while(state.phase!=='recovery'&&time<5){
   tickCreatureBehavior(state,1/fps,{distance:50,visible:true});time+=1/fps;
   for(const event of drainCreatureEvents(state))if(event.cue===a.id+'-execution'){assert(time+1e-8>=a.anticipation);events.push(event);}
  }
  assert.equal(events.length,1);assert.equal(state.phase,'recovery');
 }
});
test('screen failure cancels the disorientation warning before the glass failure cue',()=>{
 const e=new CreatureEntity('scroller',0,0),calls=[];
 Object.assign(e.creatureState,{phase:'anticipation',attack:'disorient'});
 assert(applyCreatureHit(e.creatureState,{weapon:'chainsaw',componentId:'screen',power:100}).failed);
 e.flushCues({stopCreatureAttackCues:owner=>calls.push(['stop',owner]),creatureCue:(kind,cue,x,owner)=>calls.push([cue,owner])});
 assert.deepEqual(calls,[['stop','creature:'+e.id],['component-failed','creature:'+e.id]]);
 assert.equal(e.creatureState.attack,null);
});
