import test from 'node:test';import assert from 'node:assert/strict';
import {beginCreatureHeavyImpact,tickCreatureHeavyImpact} from '../../src/creatures/CreatureHeavyImpact.js';
import {tickCreatureReaction} from '../../src/characters/CreatureReactions.js';
const owner={creatureId:'demolisher',x:0,facing:1};
test('only damaging heavy contacts knock back, in either direction',()=>{
 for(const direction of [-1,1]){const p={x:direction*40,y:0,onGround:true};assert(!beginCreatureHeavyImpact(owner,'ball-sweep',p,false));assert(!beginCreatureHeavyImpact(owner,'unknown',p,true));assert(beginCreatureHeavyImpact(owner,'ball-sweep',p,true));for(let i=0;i<12;i++)tickCreatureHeavyImpact(p,1/60);assert((p.x-direction*40)*direction>10);assert.equal(p.creatureReaction.id,'ground-recovery');}
});
test('impulse is frame-rate independent and cannot cross a wall',()=>{
 for(const fps of [30,60,144]){const p={x:40,y:0,onGround:true};beginCreatureHeavyImpact(owner,'ball-sweep',p,true);for(let i=0;i<fps;i++)tickCreatureHeavyImpact(p,1/fps);assert(Math.abs(p.x-53.5)<1e-8);}
 const p={x:40,y:0,onGround:true};beginCreatureHeavyImpact(owner,'ball-sweep',p,true);for(let i=0;i<30;i++)tickCreatureHeavyImpact(p,1/60,{}, {playerPositionClear:x=>x<45});assert(p.x<45);assert(p.x>=43);
});
test('normal recovery finishes, airborne recovery waits for landing, jump and death cancel',()=>{
 const p={x:40,y:0,onGround:false};beginCreatureHeavyImpact(owner,'ball-sweep',p,true);tickCreatureHeavyImpact(p,.1);tickCreatureHeavyImpact(p,.1);assert.equal(p.creatureReaction.id,'impact');p.onGround=true;tickCreatureHeavyImpact(p,.01);assert.equal(p.creatureReaction.id,'ground-recovery');
 for(let i=0;i<75;i++){tickCreatureReaction(p,1/60);tickCreatureHeavyImpact(p,1/60);}assert(!p.creatureHeavyImpact);assert(!p.creatureReaction);
 for(const mode of ['jump','death','finisher','restraint']){const p={x:40,onGround:true};beginCreatureHeavyImpact(owner,'stomp',p,true);tickCreatureHeavyImpact(p,.1);tickCreatureHeavyImpact(p,.1);if(mode==='death')p.dead=true;if(mode==='finisher')p.combatAnimation={};if(mode==='restraint')p.creatureRestraint={};tickCreatureHeavyImpact(p,.01,{wasPressed:()=>mode==='jump'});assert(!p.creatureHeavyImpact);assert.notEqual(p.creatureReaction?.id,'ground-recovery');}
});
test('Loader reuses its existing push instead of applying a second impulse',()=>{
 const p={x:40,y:0,onGround:true};beginCreatureHeavyImpact({...owner,creatureId:'loader'},'charge',p,true);tickCreatureHeavyImpact(p,.1);tickCreatureHeavyImpact(p,.1);assert.equal(p.x,40);assert.equal(p.creatureReaction.id,'ground-recovery');
});

test('long airborne knockback waits for landing without extending the impulse',()=>{
 const p={x:40,y:0,onGround:false};beginCreatureHeavyImpact(owner,'ball-sweep',p,true);
 for(let i=0;i<240;i++){tickCreatureReaction(p,1/60);tickCreatureHeavyImpact(p,1/60);}
 assert(p.creatureHeavyImpact);assert(!p.creatureReaction);assert(Math.abs(p.x-53.5)<1e-8);
 p.onGround=true;tickCreatureHeavyImpact(p,1/60);assert.equal(p.creatureReaction.id,'ground-recovery');
 for(let i=0;i<75;i++){tickCreatureReaction(p,1/60);tickCreatureHeavyImpact(p,1/60);}
 assert(!p.creatureHeavyImpact);assert(!p.creatureReaction);assert(Math.abs(p.x-53.5)<1e-8);
});
test('losing support suspends recovery until the next landing; jumping cancels it',()=>{
 const p={x:40,y:0,onGround:true};beginCreatureHeavyImpact(owner,'stomp',p,true);
 tickCreatureHeavyImpact(p,.1);tickCreatureHeavyImpact(p,.1);assert.equal(p.creatureReaction.id,'ground-recovery');
 p.onGround=false;tickCreatureHeavyImpact(p,.1);assert(!p.creatureReaction);assert(p.creatureHeavyImpact);assert(!p.creatureHeavyImpact.recovering);
 p.onGround=true;tickCreatureHeavyImpact(p,.1);assert.equal(p.creatureReaction.id,'ground-recovery');
 tickCreatureHeavyImpact(p,.1,{wasPressed:action=>action==='jump'});assert(!p.creatureHeavyImpact);assert(!p.creatureReaction);
});
