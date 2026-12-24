import test from 'node:test';import assert from 'node:assert/strict';
import {tickRosterMotion} from '../../src/creatures/RosterMotion.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,componentExposed,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
for(const [id,attackId,component]of [['loader','charge','rear-drive'],['excavator','charge','drive'],['compactor','ram','chamber']])test(id+' wall impact synchronizes recovery pose, vulnerability and sound',()=>{
 const d=creatureDefinition(id),attack=d.attacks.find(a=>a.id===attackId),s=createCreatureState(id);
 Object.assign(s,{phase:'active',attack:attackId,phaseTime:.1});const e={id:4,creatureId:id,creatureDefinition:d,creatureState:s,x:100,y:100,facing:1,window:{attack:attackId},attackClock:attack.anticipation+.1,animationClock:1};
 assert(!componentExposed(s,component));const stopped=[];
 tickRosterMotion(e,1/60,{creaturePositionClear:()=>false,stopCreatureAttackCues:owner=>stopped.push(owner)});
 assert.equal(e.x,100);assert.equal(e.window,null);assert.equal(s.phase,'recovery');assert.equal(e.attackClock,attack.anticipation+attack.active);assert.equal(e.animationClock,0);assert(componentExposed(s,component));assert.deepEqual(stopped,['creature:4']);
 let elapsed=0;while(elapsed+1/60<attack.recovery-1e-8){tickCreatureBehavior(s,1/60,{visible:true,distance:20});elapsed+=1/60;assert.equal(s.phase,'recovery');assert(componentExposed(s,component));}
 tickCreatureBehavior(s,1/60,{visible:true,distance:20});assert.equal(s.phase,'idle');assert(!componentExposed(s,component));assert(!drainCreatureEvents(s).some(e=>e.type==='attack-window'));
});

// A minimal rig isolates interpolation from asset generation and verifies the
// same output used by rendering and component collision proxies.
const {captureChargeRecovery,chargeRecoveryPose}=await import('../../src/creatures/CreatureChargeRecovery.js');
test('interrupted articulation keeps its contact pose, settles, and discards stale blends',()=>{
 const model={joints:[{id:'jaw',position:[0,0,0],rotation:[0,0,0,1],scale:[1,1,1]}]};
 const from={jaw:{position:[0,.5,0],rotation:[0,1,0,0]}};
 const target={jaw:{position:[0,0,0],rotation:[0,0,0,1]}};
 const e={inspectionModel:model,creatureState:{attack:'ram',phase:'active',phaseTime:0},getModelSceneVisual:()=>({pose:from})};
 captureChargeRecovery(e);e.creatureState.phase='recovery';
 let pose=chargeRecoveryPose(e,'attack-ram',1,target);assert.deepEqual(pose.jaw.position,from.jaw.position);assert.deepEqual(pose.jaw.rotation,from.jaw.rotation);
 e.creatureState.phaseTime=.09;pose=chargeRecoveryPose(e,'attack-ram',1.09,target);assert.equal(pose.jaw.position[1],.25);assert(Math.abs(pose.jaw.rotation[1]-Math.SQRT1_2)<1e-10);assert.equal(target.jaw.position[1],0);
 e.creatureState.phaseTime=.18;assert.equal(chargeRecoveryPose(e,'attack-ram',1.18,target),target);assert.equal(e.chargeRecovery,null);
 captureChargeRecovery(e);e.creatureState.phase='stagger';assert.equal(chargeRecoveryPose(e,'stagger',0,target),target);assert.equal(e.chargeRecovery,null);
});
