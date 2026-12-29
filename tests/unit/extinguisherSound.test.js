import test from 'node:test';import assert from 'node:assert/strict';
import {extinguisherSoundSamples} from '../../src/audio/ExtinguisherSound.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
test('Extinguisher cues follow attack duration with finite bounded samples and faded edges',()=>{
 for(const rate of [8000,22050,48000])for(const a of creatureDefinition('extinguisher').attacks)for(const phase of ['anticipation','execution','contact']){
  const cue=a.id+'-'+phase,data=creatureCueSamples('extinguisher',cue,rate);
  assert.equal(data.length,Math.ceil(rate*(phase==='anticipation'?a.anticipation:phase==='execution'?a.active:.25)));
  assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));
  assert(data.reduce((n,v)=>n+v*v,0)>.1);
 }
 assert.equal(extinguisherSoundSamples('unrecognized',8000),null);
});
test('spray, blast and arm-strike warning signatures differ and defeat winds down',()=>{
 const cues=creatureDefinition('extinguisher').attacks.map(a=>extinguisherSoundSamples(a.id+'-anticipation',22050).slice(0,6000));
 for(let i=0;i<cues.length;i++)for(let j=i+1;j<cues.length;j++)assert.notDeepEqual(cues[i],cues[j]);
 for(const cue of ['component-failed','defeated']){
  const data=extinguisherSoundSamples(cue,22050),n=Math.floor(data.length/4);
  const energy=s=>s.reduce((a,v)=>a+v*v,0);
  assert(energy(data.slice(0,n))>energy(data.slice(-n))*10);
 }
});
test('every Extinguisher attack emits execution once at the active boundary',()=>{
 for(const a of creatureDefinition('extinguisher').attacks)for(const fps of [30,60,144]){
  const state=createCreatureState('extinguisher');Object.assign(state,{attack:a.id,phase:'anticipation',phaseTime:0});
  const events=[];let time=0;
  while(state.phase!=='recovery'&&time<5){
   tickCreatureBehavior(state,1/fps,{distance:50,visible:true});time+=1/fps;
   for(const event of drainCreatureEvents(state))if(event.cue===a.id+'-execution'){assert(time+1e-8>=a.anticipation);events.push(event);}
  }
  assert.equal(events.length,1);assert.equal(state.phase,'recovery');
 }
});
test('severing an active nozzle cancels owned spray audio before its failure cue',()=>{
 const e=new CreatureEntity('extinguisher',0,0),calls=[];
 Object.assign(e.creatureState,{attack:'suppress',phase:'active',phaseTime:.1});
 const hit=applyCreatureHit(e.creatureState,{weapon:'chainsaw',componentId:'nozzle',power:100});assert(hit.failed);
 e.flushCues({stopCreatureAttackCues:owner=>calls.push(['stop',owner]),creatureCue:(kind,cue,x,owner)=>calls.push([cue,owner])});
 assert.deepEqual(calls,[['stop','creature:'+e.id],['component-failed','creature:'+e.id]]);
 assert.equal(e.creatureState.attack,null);
 e.flushCues({stopCreatureAttackCues:()=>assert.fail('cancellation repeated')});
});
test('suppression hiss remains present through the active window instead of decaying like an impact',()=>{
 const data=extinguisherSoundSamples('suppress-execution',48000),energy=(a,b)=>{const v=data.slice(a*48000,b*48000);return v.reduce((n,x)=>n+x*x,0)/v.length;};
 assert(energy(.6,.7)>energy(.1,.2)*.5);
});
