import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {applyCreatureHit,tickCreatureStatus,saveCreatureState,restoreCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {creatureVisionRange} from '../../src/creatures/CreatureHeatResponse.js';
const heat=e=>applyCreatureHit(e.creatureState,{weapon:'flamethrower',componentId:'cables',power:1});
test('overheated cables reduce vision until cooling, with one warning and silent save restoration',()=>{
 const e=new Creature('employee',0,0),s=e.creatureState;assert.equal(creatureVisionRange(s),450);heat(e);assert.equal(creatureVisionRange(s),70);
 assert.equal(drainCreatureEvents(s).filter(e=>e.cue==='tracking-short').length,1);
 tickCreatureStatus(s,4);assert.equal(creatureVisionRange(s),70);const restored=restoreCreatureState(saveCreatureState(s));assert.equal(creatureVisionRange(restored),70);assert.equal(restored.events.length,0);
 tickCreatureStatus(s,2);assert.equal(creatureVisionRange(s),450);
});
test('wheel heating does not short the cable network; destroyed cables stay impaired after cooling/reload',()=>{
 const e=new Creature('employee',0,0),s=e.creatureState;applyCreatureHit(s,{weapon:'flamethrower',componentId:'wheels',power:1});assert.equal(creatureVisionRange(s),450);
 applyCreatureHit(s,{weapon:'chainsaw',componentId:'cables',power:100});tickCreatureStatus(s,100);assert.equal(creatureVisionRange(s),70);assert.equal(creatureVisionRange(restoreCreatureState(saveCreatureState(s))),70);
});
test('shorted Employee cannot track silent distant players but still hears and investigates the saw',()=>{
 const e=new Creature('employee',0,0);e.facing=1;heat(e);e.update(.1,{x:-200,y:0},{});assert.equal(e.x,0);assert.equal(e.facing,1);assert.equal(e.creatureState.attack,null);
 e.update(.1,{x:-200,y:0,revving:true},{});assert.equal(e.x,0);assert.equal(e.requestedTurnFacing,-1);
 for(let i=0;i<9;i++)e.update(.1,{x:-200,y:0,revving:true},{});assert(e.x<0);assert.equal(e.facing,-1);assert.equal(e.creatureState.attack,null);
});
test('nearby players remain visible and an already committed charge does not turn toward a lost target',()=>{
 const e=new Creature('employee',0,0);heat(e);e.update(.01,{x:50,y:0},{});assert.equal(e.creatureState.phase,'anticipation');assert.equal(e.creatureState.attack,'chair-charge');
 e.creatureState.phase='active';e.creatureState.phaseTime=.2;e.attackClock=.95;e.facing=1;e.update(.05,{x:-200,y:0},{});assert(e.x>0);assert.equal(e.facing,1);
});
test('cable-short cue is distinct and bounded',async()=>{
 const {creatureCueSamples}=await import('../../src/audio/CreatureSound.js');const short=creatureCueSamples('employee','tracking-short'),normal=creatureCueSamples('employee','activation');assert.notDeepEqual(short,normal);assert(short.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
});
