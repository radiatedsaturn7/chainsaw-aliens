import {creaturePlacementInView} from '../../src/model3d/LevelScene3D.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {createCreatureLabLevel} from '../../src/creatures/CreatureLabLevel.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior,repairCreatureComponent} from '../../src/creatures/CreatureBehavior.js';
import {finisherEligibility} from '../../src/creatures/FinisherEligibility.js';
import {moveCreature,tickRosterMotion} from '../../src/creatures/RosterMotion.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
for(const d of Object.values(CREATURE_CATALOG))test(`${d.id}: lab actor has reachable component geometry, clips and fails closed on finishers`,()=>{
 const e=new CreatureEntity(d.id,0,0);const level=createCreatureLabLevel();assert(level.enemies.some(s=>s.type===e.type));
 for(const c of d.components){assert(e.inspectionModel.collision.shapes.some(s=>s.component===c.id));assert(e.interactionSockets[c.id]);}
 for(const a of d.attacks){const clip=e.inspectionModel.animations.find(c=>c.id==='attack-'+a.id);assert(clip);assert.equal(clip.events.length,2);if(a.damage>0&&!['sonic-pulse','suppress','pressure-blast','eject','launch-scrap','discharge'].includes(a.id))assert(e.inspectionModel.attackCollision[a.id].length,`${d.id}/${a.id} needs physical contacts`);}
 assert(!finisherEligibility(e,'shoulder-throw').eligible);assert.equal(e.inspectionModel.production.ready,false);
 const samples=creatureCueSamples(d.id,'activation');assert(samples.every(Number.isFinite));assert(samples.some(n=>Math.abs(n)>.01));
});
test('charge commits forward, stops at a wall and enters recovery without moving the player',()=>{
 const e=new CreatureEntity('loader',0,0),p={x:40,y:0};e.facing=1;e.creatureState.phase='active';e.creatureState.attack='charge';e.window={};
 tickRosterMotion(e,.25,{creaturePositionClear:(_,x)=>x<=20});assert(e.x>0&&e.x<=20);assert.equal(e.creatureState.phase,'recovery');assert.equal(e.window,null);assert.deepEqual(p,{x:40,y:0});
});
test('swept movement cannot step over a thin obstacle',()=>{const e=new CreatureEntity('employee',0,0);assert.equal(moveCreature(e,100,{creaturePositionClear:(_,x)=>x<15||x>22}),false);assert(e.x<15);});
test('failed treatment arm interrupts injection and removes future injection attacks',()=>{
 const e=new CreatureEntity('caretaker',0,0),s=e.creatureState;s.phase='active';s.attack='injection';applyCreatureHit(s,{weapon:'chainsaw',componentId:'treatment-arm',power:100});assert.equal(s.phase,'stagger');assert.equal(s.attack,null);
 for(let i=0;i<200;i++){tickCreatureBehavior(s,.1,{visible:true,distance:50});assert.notEqual(s.attack,'injection');}
});
test('Assembler repairs one failed drive only during assembly and cannot revive a destroyed core',()=>{
 const a=new CreatureEntity('assembler',0,0).creatureState,t=new CreatureEntity('employee',0,0).creatureState;
 applyCreatureHit(t,{weapon:'chainsaw',componentId:'wheels',power:100});assert.equal(t.posture,'grounded');assert(!repairCreatureComponent(a,t,'wheels'));
 a.phase='recovery';a.attack='assemble';a.repairReady=true;assert(repairCreatureComponent(a,t,'wheels'));assert.equal(t.posture,'standing');
 t.neutralized=true;assert(!repairCreatureComponent(a,t,'wheels'));
});
test('Unfinished appears and withdraws, and has no weapon health or anchor shortcut',()=>{
 const e=new CreatureEntity('unfinished',0,0);e.update(.2,{x:200,y:0});assert(e.manifestAlpha>0);e.damage(999);e.damage(999,'fire');assert(!e.dead);assert.equal(e.creatureState.anchor,null);
 e.update(.2,{x:20,y:0});assert.equal(e.creatureState.phase,'vanish');for(let i=0;i<5;i++)e.update(.2,{x:20,y:0});assert.equal(e.getModelSceneVisual(),null);
});
test('flame suppression is temporary and expires during live updates',()=>{const e=new CreatureEntity('employee',0,0);e.flameSuppressedComponents=Object.fromEntries(Object.keys(e.creatureState.components).map(id=>[id,.5]));assert.equal(e.canReceiveFlame([{x:-100,y:0},{x:100,y:0}],100,{}),false);e.update(.6,{x:200,y:0});assert.deepEqual(e.flameSuppressedComponents,{});});

test('new physical models fit their collider height rather than floating from a width-limited fit',()=>{
 for(const d of Object.values(CREATURE_CATALOG).filter(d=>d.physical&&!['demolisher','watcher'].includes(d.id))){
  const e=new CreatureEntity(d.id,0,0),v=e.inspectionModel.vertices.map(v=>v.position),extent=a=>Math.max(...v.map(p=>p[a]))-Math.min(...v.map(p=>p[a]));
  assert(Math.abs(e.width/extent(2)-e.height/extent(1))<1e-6,d.id);
 }
});

test('unseen lab rigs are culled with an appendage margin; ordinary characters and paired poses are preserved',()=>{
 const view={x:0,y:0,width:800,height:600},p={x:1100,y:300,w:100,h:100,model:{ref:'studio-session-creature-loader'}};
 assert.equal(creaturePlacementInView(p,view),false);assert(creaturePlacementInView({...p,x:850},view));
 assert(creaturePlacementInView({...p,pairedHead:{}},view));assert(creaturePlacementInView({...p,model:{ref:'rob'}},view));
});

function assemblyState(){const s=new CreatureEntity('assembler',0,0).creatureState;s.phase='idle';s.history=['launch-scrap'];tickCreatureBehavior(s,.1,{visible:true,distance:140,repairTargetId:'target-a'});assert.equal(s.attack,'assemble');return s;}
test('fabrication completes only after its full active motion and keeps the original target',()=>{
 const s=assemblyState();s.events=[];
 for(let i=0;i<31;i++)tickCreatureBehavior(s,.1,{repairTargetId:'target-b'});
 assert.equal(s.events.filter(e=>e.type==='repair-attempt').length,0);
 tickCreatureBehavior(s,.1,{repairTargetId:'target-b'});
 assert.equal(s.phase,'recovery');assert.deepEqual(s.events.filter(e=>e.type==='repair-attempt').map(e=>e.targetId),['target-a']);
 const target=new CreatureEntity('employee',0,0).creatureState;applyCreatureHit(target,{weapon:'chainsaw',componentId:'wheels',power:100});
 assert(repairCreatureComponent(s,target,'wheels'));applyCreatureHit(target,{weapon:'chainsaw',componentId:'wheels',power:100});assert(!repairCreatureComponent(s,target,'wheels'));
});
test('cutting a fabrication arm before completion cancels the pending repair',()=>{
 const s=assemblyState();for(let i=0;i<20;i++)tickCreatureBehavior(s,.1,{});
 applyCreatureHit(s,{weapon:'chainsaw',componentId:'arm-left',power:100});
 for(let i=0;i<40;i++)tickCreatureBehavior(s,.1,{visible:true,distance:140,repairTargetId:'target-a'});
 assert.equal(s.events.filter(e=>e.type==='repair-attempt').length,0);assert(!s.repairReady);
});

test('unseen chainsaw noise attracts a ground creature to its last heard position, then expires',()=>{
 const e=new CreatureEntity('employee',0,0);e.creatureState.phase='idle';const context={canSeePlayer:()=>false,creaturePositionClear:()=>true};
 e.update(.1,{x:100,y:0,revving:true},context);assert(e.x>0);const heard=e.creatureState.noisePosition.x;
 e.update(.1,{x:-100,y:0,revving:false},context);assert.equal(e.facing,1);assert.equal(e.creatureState.noisePosition.x,heard);
 for(let i=0;i<35;i++)e.update(.1,{x:-100,y:0,revving:false},context);
 const stopped=e.x;e.update(.1,{x:-100,y:0,revving:false},context);assert.equal(e.x,stopped);
});
test('noise investigation cannot cross solid terrain or trigger an unseen attack',()=>{
 const e=new CreatureEntity('loader',0,0);e.creatureState.phase='idle';
 for(let i=0;i<30;i++)e.update(.1,{x:100,y:0,revving:true},{canSeePlayer:()=>false,creaturePositionClear:(_,x)=>x<10});
 assert(e.x<10);assert.equal(e.creatureState.phase,'idle');assert.equal(e.creatureState.attack,null);
});
