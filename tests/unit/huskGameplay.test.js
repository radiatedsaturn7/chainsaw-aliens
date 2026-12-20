import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Actor from '../../src/entities/ScriptedActor.js';
const make=()=>new Actor(100,100,JSON.parse(fs.readFileSync('data/server-storage/files/actors/Husk1.json/document.json')));
test('husks pursue, stop within reach, and complete swat/grab/bite before returning to pursuit',()=>{
 const a=make(),p={x:250,y:100},ctx={canSeePlayer:()=>true};
 a.update(0,p,ctx);assert.equal(a.stateId,'idle-2');
 a.update(.1,p,ctx);assert.ok(a.x>100);
 p.x=a.x+48;a.update(0,p,ctx);assert.equal(a.vx,0);assert.equal(a.stateId,'state-4');
 a.update(1.2,p,ctx);assert.equal(a.stateId,'husk-grab');
 a.update(1.05,p,ctx);assert.equal(a.stateId,'husk-bite');
 a.update(.9,p,ctx);assert.equal(a.stateId,'idle-2');
 assert.equal(a.bodyDamageEnabled,true);
});
test('melee windows, facing, height and death constrain damage',()=>{
 const a=make();a.stateId='state-4';
 for(const time of [0,.1,.8,1.2]){a.stateTimer=time;assert.equal(a.getMeleeAttackRect(),null);}
 a.stateTimer=.4;assert.equal(a.getMeleeAttackRect().x,a.x);
 a.facing=-1;assert.equal(a.getMeleeAttackRect().x+a.getMeleeAttackRect().w,a.x);
 assert.equal(a.evaluateCondition({type:'player-within',params:{distance:58,verticalDistance:60}},{x:100,y:200}),false);
 a.dead=true;assert.equal(a.getMeleeAttackRect(),null);
});
test('visible character height preserves the authored collision footprint and foot position',()=>{
 const a=make(),v=a.getModelSceneVisual();assert.equal(v.h,85);assert.equal(v.y+v.h,a.y+a.height/2);assert.equal(a.width,64);assert.equal(a.height,64);
});

test('saved version 1 husks regain contact damage without replacing their transitions',()=>{
 const source=make().definition;source.advanced.huskCombatVersion=1;
 for(const s of source.states)s.overrides.bodyDamageEnabled=false;
 source.states[0].transitions[0].name='Saved transition';
 const a=new Actor(100,100,source);
 assert.equal(a.definition.advanced.huskCombatVersion,2);
 assert.equal(a.definition.states[0].transitions[0].name,'Saved transition');
 a.update(0,{x:100,y:100});assert.equal(a.bodyDamageEnabled,true);
 assert.deepEqual(new Actor(100,100,a.definition).definition,a.definition);
});
