import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureHeatVisuals,recordCreatureHeatContact,drawCreatureHeat} from '../../src/creatures/CreatureHeatVisual.js';
import {tickCreatureStatus} from '../../src/creatures/CreatureCombat.js';
test('visible heat is attached to the contacted articulated component and follows its pose',()=>{
 const e=new Creature('employee',300,200),box=e.componentRects().filter(b=>b.component==='cables').at(-1);
 recordCreatureHeatContact(e,{damage:.75},'flamethrower',box);e.creatureState.components.cables.heat=.75;
 const first=creatureHeatVisuals(e);assert.equal(first.length,1);assert.equal(first[0].kind,'sparks');assert.equal(first[0].joint,box.joint);
 e.creatureState.attack='cable-lash';e.attackClock=.84;const next=creatureHeatVisuals(e);assert.equal(next[0].joint,box.joint);assert(Math.hypot(next[0].x-first[0].x,next[0].y-first[0].y)>1);
});
test('cooling, suppression, component failure and death remove heat feedback',()=>{
 const e=new Creature('caretaker',0,0),c=e.creatureState.components['treatment-arm'];c.heat=.6;assert.equal(creatureHeatVisuals(e)[0].kind,'smoke');
 e.flameSuppressedComponents={'treatment-arm':.5};assert.equal(creatureHeatVisuals(e).length,0);delete e.flameSuppressedComponents;
 c.failed=true;assert.equal(creatureHeatVisuals(e).length,0);c.failed=false;
 tickCreatureStatus(e.creatureState,5);assert.equal(creatureHeatVisuals(e).length,0);c.heat=.6;e.dead=true;assert.equal(creatureHeatVisuals(e).length,0);
});
test('susceptible humanoid surfaces flame while intangible and protective fire machines do not',()=>{
 for(const [id,part]of [['scroller','body'],['display','exterior']]){const e=new Creature(id,0,0);e.creatureState.components[part].heat=.6;assert.equal(creatureHeatVisuals(e)[0].kind,'flame');}
 for(const id of ['residual','unfinished','extinguisher']){const e=new Creature(id,0,0);for(const c of Object.values(e.creatureState.components))c.heat=10;assert.deepEqual(creatureHeatVisuals(e),[]);}
});
test('heat plume height stops at world obstruction and rejected hits create no attachment',()=>{
 const e=new Creature('caretaker',0,0);e.creatureState.components.core.heat=1;e.context={clipCreatureBeam:a=>({x:a.x,y:a.y-4})};assert.equal(creatureHeatVisuals(e)[0].height,4);
 recordCreatureHeatContact(e,{damage:0},'flamethrower',{component:'core',joint:'fake'});assert.equal(e.heatContactJoints,undefined);
 const ctx={save(){},restore(){},beginPath(){},rect(){},clip(){},arc(){},fill(){}};const before=structuredClone(e.creatureState);drawCreatureHeat(ctx,e);assert.deepEqual(e.creatureState,before);
});
