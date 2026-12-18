import test from 'node:test';import assert from 'node:assert/strict';
import {assemblerSoundSamples} from '../../src/audio/AssemblerSound.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {tickAssemblerRepairContact} from '../../src/creatures/CreatureRepair.js';
test('Assembler cues follow attack duration with finite bounded samples and faded edges',()=>{
 for(const rate of [8000,22050,48000])for(const a of creatureDefinition('assembler').attacks)for(const phase of ['anticipation','execution','contact']){
  const cue=a.id+'-'+phase,data=creatureCueSamples('assembler',cue,rate);
  assert.equal(data.length,Math.ceil(rate*(phase==='anticipation'?a.anticipation:phase==='execution'?a.active:.3)));
  assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));
  assert(data.reduce((n,v)=>n+v*v,0)>.1);
 }
 assert.equal(assemblerSoundSamples('unrecognized',8000),null);
});
test('fabrication, launch and strike warning signatures differ and defeat winds down',()=>{
 const cues=creatureDefinition('assembler').attacks.map(a=>assemblerSoundSamples(a.id+'-anticipation',22050).slice(0,6000));
 for(let i=0;i<cues.length;i++)for(let j=i+1;j<cues.length;j++)assert.notDeepEqual(cues[i],cues[j]);
 for(const cue of ['component-failed','defeated']){
  const data=assemblerSoundSamples(cue,22050),n=Math.floor(data.length/4);
  const energy=s=>s.reduce((a,v)=>a+v*v,0);
  assert(energy(data.slice(0,n))>energy(data.slice(-n))*10);
 }
});
test('every Assembler attack emits execution once at the active boundary',()=>{
 for(const a of creatureDefinition('assembler').attacks)for(const fps of [30,60,144]){
  const state=createCreatureState('assembler');Object.assign(state,{attack:a.id,phase:'anticipation',phaseTime:0});
  const events=[];let time=0;
  while(state.phase!=='recovery'&&time<5){
   tickCreatureBehavior(state,1/fps,{distance:50,visible:true});time+=1/fps;
   for(const event of drainCreatureEvents(state))if(event.cue===a.id+'-execution'){assert(time+1e-8>=a.anticipation);events.push(event);}
  }
  assert.equal(events.length,1);assert.equal(state.phase,'recovery');
 }
});
test('heat and broken repair contact cancel welding audio through actor events',()=>{
 for(const reason of ['heat','contact']){
  const e=new CreatureEntity('assembler',0,0),stopped=[];
  Object.assign(e.creatureState,{attack:'assemble',phase:'active',repairTargetId:'other'});
  if(reason==='heat')applyCreatureHit(e.creatureState,{weapon:'flamethrower',componentId:'arm-left',power:.1});
  else tickAssemblerRepairContact(e,.25,{creatureRepairContact:()=>null});
  e.flushCues({stopCreatureAttackCues:owner=>stopped.push(owner)});
  assert.deepEqual(stopped,['creature:'+e.id]);
  assert.equal(e.creatureState.repairTargetId,null);assert.notEqual(e.creatureState.phase,'active');
  e.flushCues({stopCreatureAttackCues:()=>assert.fail('duplicate cancellation')});
 }
});
test('fabrication arc sustains through the two-second work window',()=>{
 const data=assemblerSoundSamples('assemble-execution',48000),energy=(a,b)=>{const v=data.slice(a*48000,b*48000);return v.reduce((n,x)=>n+x*x,0)/v.length;};
 assert.equal(data.length,96000);assert(energy(1.5,1.8)>energy(.2,.5)*.5);
});
