import test from 'node:test';import assert from 'node:assert/strict';
import {caretakerSoundSamples} from '../../src/audio/CaretakerSound.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
test('Caretaker cues follow attack duration with finite bounded samples and faded edges',()=>{
 for(const rate of [8000,22050,48000])for(const a of creatureDefinition('caretaker').attacks)for(const phase of ['anticipation','execution','contact']){
  const cue=a.id+'-'+phase,data=creatureCueSamples('caretaker',cue,rate);
  assert.equal(data.length,Math.ceil(rate*(phase==='anticipation'?a.anticipation:phase==='execution'?a.active:.22)));
  assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));
  assert(data.reduce((n,v)=>n+v*v,0)>.1);
 }
 assert.equal(caretakerSoundSamples('unrecognized',8000),null);
});
test('restraint, pump, drag and sweep warning signatures differ and defeat winds down',()=>{
 const cues=creatureDefinition('caretaker').attacks.map(a=>caretakerSoundSamples(a.id+'-anticipation',22050).slice(0,6000));
 for(let i=0;i<cues.length;i++)for(let j=i+1;j<cues.length;j++)assert.notDeepEqual(cues[i],cues[j]);
 for(const cue of ['component-failed','defeated']){
  const data=caretakerSoundSamples(cue,22050),n=Math.floor(data.length/4);
  const energy=s=>s.reduce((a,v)=>a+v*v,0);
  assert(energy(data.slice(0,n))>energy(data.slice(-n))*10);
 }
});
test('every Caretaker attack emits execution once at the active boundary',()=>{
 for(const a of creatureDefinition('caretaker').attacks)for(const fps of [30,60,144]){
  const state=createCreatureState('caretaker');Object.assign(state,{attack:a.id,phase:'anticipation',phaseTime:0});
  const events=[];let time=0;
  while(state.phase!=='recovery'&&time<5){
   tickCreatureBehavior(state,1/fps,{distance:50,visible:true});time+=1/fps;
   for(const event of drainCreatureEvents(state))if(event.cue===a.id+'-execution'){assert(time+1e-8>=a.anticipation);events.push(event);}
  }
  assert.equal(events.length,1);assert.equal(state.phase,'recovery');
 }
});
test('Caretaker contact audio requires a physical hit and cannot repeat within one window',()=>{
 const e=new CreatureEntity('caretaker',0,0),calls=[];
 Object.assign(e.creatureState,{phase:'active',attack:'injection',phaseTime:.01});
 e.window={attack:'injection',damage:2,remaining:.19,range:65};
 const p={x:50,y:0,width:22,height:34,takeDamage(){}};
 const context={creatureCue:(...args)=>calls.push(args),playerCreatureHurtbox:()=>({x:10000,y:10000,w:1,h:1})};
 e.update(.01,p,context);assert(!calls.some(c=>c[1]==='injection-contact'));
 context.playerCreatureHurtbox=()=>({x:-1000,y:-1000,w:2000,h:2000});
 e.update(.01,p,context);e.update(.01,p,context);
 const hits=calls.filter(c=>c[1]==='injection-contact');assert.equal(hits.length,1);assert.equal(hits[0][3],'creature:'+e.id);
});
