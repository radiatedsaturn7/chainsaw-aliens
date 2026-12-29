import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureState,applyCreatureHit,tickCreatureStatus,drainCreatureEvents,saveCreatureState,restoreCreatureState} from '../../src/creatures/CreatureCombat.js';
import {creatureHeatPursuitScale} from '../../src/creatures/CreatureHeatResponse.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import Creature from '../../src/creatures/CreatureEntity.js';
const heat=s=>applyCreatureHit(s,{weapon:'flamethrower',componentId:'treatment-arm',power:2});
test('Caretaker heat escalates once, cools with hysteresis and does not invent a fire response for others',()=>{
 const s=createCreatureState('caretaker');heat(s);assert.equal(creatureHeatPursuitScale(s),1.4);
 assert.equal(drainCreatureEvents(s).filter(e=>e.cue==='heat-escalation').length,1);
 tickCreatureStatus(s,3);assert.equal(s.heatAgitated,true);assert.equal(drainCreatureEvents(s).length,0);
 tickCreatureStatus(s,2);assert.equal(s.heatAgitated,false);assert.equal(creatureHeatPursuitScale(s),1);
 heat(s);assert.equal(drainCreatureEvents(s).filter(e=>e.cue==='heat-escalation').length,1);
 const other=createCreatureState('extinguisher');applyCreatureHit(other,{weapon:'flamethrower',componentId:'nozzle',power:2});assert.equal(creatureHeatPursuitScale(other),1);
});
test('failed heated parts and neutralization stop escalation; save restoration does not replay its alarm',()=>{
 const s=createCreatureState('caretaker');heat(s);tickCreatureStatus(s,3);const saved=restoreCreatureState(saveCreatureState(s));assert(saved.heatAgitated);assert.equal(saved.events.length,0);
 applyCreatureHit(s,{weapon:'chainsaw',componentId:'treatment-arm',power:100});assert.equal(s.heatAgitated,false);
 heat(saved);saved.neutralized=true;tickCreatureStatus(saved,0);assert.equal(creatureHeatPursuitScale(saved),1);
});
test('heated pursuit is faster but wall blocking and attack timings remain identical',()=>{
 const cool=new Creature('caretaker',0,0),hot=new Creature('caretaker',0,0);heat(hot.creatureState);
 const p={x:400,y:0};cool.update(.1,p,{});hot.update(.1,p,{});assert(Math.abs(hot.x/cool.x-1.4)<1e-8);
 const x=hot.x;hot.update(.1,p,{creaturePositionClear:()=>false});assert.equal(hot.x,x);
 const a=createCreatureState('caretaker'),b=createCreatureState('caretaker');heat(b);drainCreatureEvents(b);
 const obs={visible:true,distance:30,direction:1,random:()=>.5};tickCreatureBehavior(a,0,obs);tickCreatureBehavior(b,0,obs);
 for(let i=0;i<140;i++){tickCreatureBehavior(a,1/60,obs);tickCreatureBehavior(b,1/60,obs);assert.equal(a.phase,b.phase);assert.equal(a.attack,b.attack);assert.equal(a.phaseTime,b.phaseTime);}
});
test('heat warning differs from ordinary treatment cues and remains bounded',()=>{
 const alarm=creatureCueSamples('caretaker','heat-escalation'),ordinary=creatureCueSamples('caretaker','injection-anticipation');assert.notDeepEqual(alarm,ordinary);assert(alarm.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
});

test('Scroller fire panic speeds pursuit, cools, and preserves damaged screen tracking',async()=>{
 const {creatureVisionRange}=await import('../../src/creatures/CreatureHeatResponse.js');
 const s=createCreatureState('scroller');applyCreatureHit(s,{weapon:'flamethrower',componentId:'screen',power:1});assert.equal(creatureHeatPursuitScale(s),1.55);
 assert.equal(drainCreatureEvents(s).filter(e=>e.cue==='heat-panic').length,1);
 const restored=restoreCreatureState(saveCreatureState(s));assert(restored.heatAgitated);assert.equal(restored.events.length,0);
 tickCreatureStatus(s,6);assert.equal(creatureHeatPursuitScale(s),1);
 applyCreatureHit(restored,{weapon:'chainsaw',componentId:'screen',power:100});assert.equal(creatureHeatPursuitScale(restored),1);assert.equal(creatureVisionRange(restored),55);
 applyCreatureHit(restored,{weapon:'flamethrower',componentId:'body',power:2});assert.equal(creatureHeatPursuitScale(restored),1.55);assert.equal(creatureVisionRange(restored),55,'heat does not restore broken screen vision');
});
test('Scroller panic retains attack telegraphs, swept movement and distance-driven stepping',()=>{
 const cold=new Creature('scroller',0,0),hot=new Creature('scroller',0,0),p={x:350,y:0};
 applyCreatureHit(hot.creatureState,{weapon:'flamethrower',componentId:'screen',power:1});
 cold.update(.1,p,{});hot.update(.1,p,{});assert(Math.abs(hot.x/cold.x-1.55)<1e-8);assert.equal(hot.scrollerTravel,hot.x);
 const before=hot.x;hot.update(.1,p,{creaturePositionClear:()=>false});assert.equal(hot.x,before);assert.equal(hot.scrollerTravel,before);
 const a=createCreatureState('scroller'),b=createCreatureState('scroller');applyCreatureHit(b,{weapon:'flamethrower',componentId:'screen',power:1});drainCreatureEvents(b);
 const obs={visible:true,distance:30,direction:1,random:()=>.5};
 for(let i=0;i<140;i++){tickCreatureBehavior(a,1/60,obs);tickCreatureBehavior(b,1/60,obs);assert.equal(a.phase,b.phase);assert.equal(a.attack,b.attack);assert.equal(a.phaseTime,b.phaseTime);}
 const cue=creatureCueSamples('scroller','heat-panic');assert.notDeepEqual(cue,creatureCueSamples('scroller','lunge-anticipation'));assert(cue.every(v=>Number.isFinite(v)&&Math.abs(v)<.5));
});
