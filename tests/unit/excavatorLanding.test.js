import test from 'node:test';import assert from 'node:assert/strict';
import {tickExcavatorLanding} from '../../src/creatures/ExcavatorLanding.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {sampleAnimation,jointMatrices} from '../../src/model3d/ModelRig.js';
test('falling cancels committed attacks, lands once and resumes after brief recovery',()=>{
 const e=new Creature('excavator',100,100);e.creatureState.phase='active';e.creatureState.attack='charge';e.window={damage:2};e.vy=200;
 assert(tickExcavatorLanding(e,.1));assert.equal(e.window,null);assert.equal(e.creatureState.attack,null);assert.equal(e.getModelSceneVisual().model.clip,'falling');
 e.y+=100;e.vy=0;let cues=0;assert(tickExcavatorLanding(e,.1,{creatureCue:()=>cues++}));assert.equal(e.getModelSceneVisual().model.clip,'landing');
 for(let i=0;i<5;i++)assert(tickExcavatorLanding(e,.1,{creatureCue:()=>cues++}));assert.equal(cues,1);assert(!tickExcavatorLanding(e,.1));
});
test('falling update cannot open damage windows or charge toward Rob',()=>{
 const e=new Creature('excavator',100,100);e.vy=180;e.creatureState.phase='idle';e.update(.1,{x:130,y:100},{canSeePlayer:()=>true});assert.equal(e.x,100);assert.equal(e.window,null);assert.equal(e.creatureState.attack,null);
});
test('loss of support stops owned attack audio and discards queued warnings, preserving impact tails',()=>{
 const e=new Creature('excavator',100,100),stops=[];e.vy=180;
 Object.assign(e.creatureState,{phase:'active',attack:'emerge',events:[{type:'sound',cue:'emerge-anticipation'},{type:'sound',cue:'emerge-execution'},{type:'sound',cue:'terrain-collapse'},{type:'attack-window'}]});
 e.window={damage:2};const context={stopCreatureAttackCues:owner=>stops.push(owner)};
 tickExcavatorLanding(e,.01,context);tickExcavatorLanding(e,.01,context);
 assert.deepEqual(stops,['creature:'+e.id]);assert.deepEqual(e.creatureState.events,[{type:'sound',cue:'terrain-collapse'}]);
});
test('tiny spawn drops do not impose a landing lock and defeat takes precedence',()=>{
 const e=new Creature('excavator',100,100);e.vy=81;tickExcavatorLanding(e,.01);e.y+=4;e.vy=0;assert(!tickExcavatorLanding(e,.01));
 e.creatureState.neutralized=true;e.vy=200;assert(!tickExcavatorLanding(e,.1));
});
test('landing feet stay planted while the chassis compresses',()=>{
 const m=new Creature('excavator',100,100).inspectionModel;
 const feet=m.joints.filter(j=>j.name?.endsWith('Foot'));assert.equal(feet.length,4);
 for(let i=0;i<=66;i++){
  const t=i/120,matrices=jointMatrices(m,sampleAnimation(m,'landing',t,{loop:false}));
  for(const foot of feet){const y=matrices.get(foot.id).elements[13];assert(Math.abs(y-.13)<.006,`${foot.name} at ${t}: ${y}`);}
 }
});
