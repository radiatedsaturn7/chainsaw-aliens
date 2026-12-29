import test from 'node:test';import assert from 'node:assert/strict';
import {bindConduitDuct,tickConduitDuct} from '../../src/creatures/ConduitDuct.js';
import {createCreatureState,saveCreatureState,restoreCreatureState} from '../../src/creatures/CreatureCombat.js';
const path={id:'duct',startX:100,endX:356,y:100};
const clear={creaturePositionClear:()=>true};
function actor(saved){const e={creatureId:'conduit',width:140,x:100,y:100,gravity:true,creatureState:createCreatureState('conduit')};if(saved)e.creatureState=restoreCreatureState(saved);bindConduitDuct(e,path);return e;}
function step(e,count=1,context=clear){for(let i=0;i<count;i++)tickConduitDuct(e,.1,{x:200},context);}
test('duct warning precedes travel; travel exits and does not restart',()=>{const e=actor();step(e);assert.equal(e.conduitDuct.phase,'warning');step(e,8);assert.equal(e.x,100);step(e,100);assert.equal(e.x,356);assert.equal(e.gravity,true);assert.equal(e.conduitDuct.phase,'complete');step(e,20);assert.equal(e.x,356);});
test('duct warning belongs to its actor and disabling both links cancels it once',()=>{
 const e=actor(),calls=[];e.id='duct-machine';
 const context={...clear,creatureCue:(...args)=>calls.push(args),stopCreatureAttackCues:owner=>calls.push(['stop',owner])};
 step(e,2,context);assert.deepEqual(calls,[['conduit','duct-anticipation',100,'creature:duct-machine']]);
 e.creatureState.components['front-link'].failed=true;e.creatureState.components['rear-link'].failed=true;
 step(e,3,context);assert.deepEqual(calls.at(-1),['stop','creature:duct-machine']);assert.equal(calls.length,2);
 assert.equal(e.conduitDuct.phase,'complete');
});
test('duct travel stops at collision and resumes after clearing',()=>{const e=actor();step(e,15);const x=e.x;step(e,20,{creaturePositionClear:()=>false});assert.equal(e.x,x);step(e);assert.ok(e.x>x);});
test('broken links slow then stop duct travel',()=>{const e=actor();step(e,15);const a=e.x;step(e);const healthy=e.x-a;e.creatureState.components['front-link'].failed=true;const b=e.x;step(e);assert.ok(e.x-b<healthy);e.creatureState.components['rear-link'].failed=true;const c=e.x;step(e);assert.equal(e.x,c);assert.equal(e.gravity,true);assert.equal(e.conduitDuct.phase,'complete');});
test('unfinished and completed duct positions survive restore',()=>{for(const count of [20,110]){const e=actor();step(e,count);const r=actor(saveCreatureState(e.creatureState));step(r);assert.ok(Math.abs(r.x-e.x)<=3.81);assert.equal(r.conduitDuct.phase,e.conduitDuct.phase);}});
test('blocked saved placement fails closed, without teleporting',()=>{const e=actor();step(e,20);const r=actor(saveCreatureState(e.creatureState));step(r,1,{creaturePositionClear:()=>false});assert.equal(r.x,100);assert.equal(r.conduitDuct.phase,'complete');});
test('settling into tunnel suppresses ordinary pursuit',()=>{const e=actor();e.y=70;assert.equal(tickConduitDuct(e,.1,{x:200},clear),true);assert.equal(e.x,100);assert.equal(e.gravity,true);});
test('reverse route travels toward its exit and invalid paths are ignored',()=>{const e=actor();delete e.conduitDuct;bindConduitDuct(e,{...path,endX:-156});assert.equal(e.facing,-1);step(e,110);assert.equal(e.x,-156);assert.equal(e.facing,-1);const bad=actor();delete bad.conduitDuct;bindConduitDuct(bad,{...path,y:NaN});assert.equal(bad.conduitDuct,undefined);});
