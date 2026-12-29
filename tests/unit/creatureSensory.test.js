import test from 'node:test';import assert from 'node:assert/strict';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {tickSensoryAttack,tickPlayerSensory} from '../../src/creatures/CreatureSensory.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
const pulse=(attack='sonic-pulse')=>({attack,range:180,duration:.35,damage:attack==='sonic-pulse'?1:0,hit:false});
function player(x=100,y=0){return {x,y,hits:0,vx:90,attackTimer:.2,takeDamage(){this.hits++;}};}
test('sonic wave reaches the player after travel, hits once and keeps expanding',()=>{
 const e=new CreatureEntity('broadcaster',0,0),p=player(),w=pulse();tickSensoryAttack(e,w,.1,p);assert.equal(p.hits,0);
 tickSensoryAttack(e,w,.1,p);assert.equal(p.hits,1);assert(p.creatureSensory);const radius=w.pulseRadius;
 tickSensoryAttack(e,w,.1,p);assert.equal(p.hits,1);assert(w.pulseRadius>radius);assert.equal(p.vx,90);assert.equal(p.attackTimer,.2);
});
test('cover blocks sonic damage and disorientation',()=>{
 for(const [id,attack]of [['broadcaster','sonic-pulse'],['scroller','disorient']]){const e=new CreatureEntity(id,0,0),p=player();e.facing=1;tickSensoryAttack(e,pulse(attack),.35,p,{canSeePlayer:()=>false});assert.equal(p.hits,0);assert(!p.creatureSensory);}
});
test('Scroller screen affects only its forward cone and breaking it disables future disturbances',()=>{
 const e=new CreatureEntity('scroller',0,0);e.facing=1;
 const back=player(-60),front=player(60),above=player(20,-100);
 for(const p of [back,front,above])tickSensoryAttack(e,pulse('disorient'),.35,p);
 assert(!back.creatureSensory);assert(front.creatureSensory);assert(!above.creatureSensory);assert.equal(front.hits,0);
 e.creatureState.components.screen.failed=true;const p=player(60);tickSensoryAttack(e,pulse('disorient'),.35,p);assert(!p.creatureSensory);
 e.creatureState.phase='idle';for(let i=0;i<100;i++){tickCreatureBehavior(e.creatureState,.1,{visible:true,distance:100});assert.notEqual(e.creatureState.attack,'disorient');}
});
test('damaged speakers reduce pulse reach and call propagation; both failed speakers fall silent',()=>{
 const e=new CreatureEntity('broadcaster',0,0);e.creatureState.components['speaker-left'].failed=true;
 const distant=player(170);tickSensoryAttack(e,pulse(),.35,distant);assert.equal(distant.hits,0);
 const near=player(60);tickSensoryAttack(e,pulse(),.35,near);assert.equal(near.hits,1);assert.equal(near.creatureSensory.strength,.5);
 e.creatureState.phase='anticipation';e.creatureState.attack='call';e.creatureState.phaseTime=1.49;let range=0;e.update(.02,player(300),{alertCreatures:(_,r)=>range=r});assert.equal(range,200);
 e.creatureState.components['speaker-right'].failed=true;const quiet=player(20);tickSensoryAttack(e,pulse(),.35,quiet);assert.equal(quiet.hits,0);
});
test('sensory effects expire, cannot stack indefinitely, and leave input state unchanged',()=>{
 const e=new CreatureEntity('broadcaster',0,0),p=player(60);tickSensoryAttack(e,pulse(),.35,p);tickPlayerSensory(p,1);const remaining=p.creatureSensory.remaining;
 tickSensoryAttack(e,pulse(),.35,p);assert.equal(p.creatureSensory.remaining,remaining);tickPlayerSensory(p,.3);assert.equal(p.creatureSensory,null);
 tickPlayerSensory(p,2);tickSensoryAttack(e,pulse(),.35,p);assert(p.creatureSensory);p.dead=true;tickPlayerSensory(p,0);assert.equal(p.creatureSensory,null);assert.equal(p.vx,90);
});
test('live actor sensory window does not apply an additional instant melee hit',()=>{
 const e=new CreatureEntity('broadcaster',0,0),p=player(100);e.creatureState.phase='anticipation';e.creatureState.attack='sonic-pulse';e.creatureState.phaseTime=.99;
 e.update(.02,p);assert.equal(p.hits,0);for(let i=0;i<4;i++)e.update(.08,p);assert.equal(p.hits,1);
});

test('sensory anticipation and contact have distinct bounded audio cues',async()=>{
 const {creatureCueSamples}=await import('../../src/audio/CreatureSound.js');
 for(const [kind,attack]of [['broadcaster','sonic-pulse'],['scroller','disorient']]){
  const warning=creatureCueSamples(kind,attack+'-anticipation'),contact=creatureCueSamples(kind,attack+'-contact');assert(warning.length>contact.length);assert(contact.some(n=>Math.abs(n)>.05));assert(contact.every(n=>Number.isFinite(n)&&Math.abs(n)<.5));
 }
});

test('cutting Scroller screen interrupts its pending or active pulse without cancelling ordinary lunges',()=>{
 for(const phase of ['anticipation','active'])for(const attack of ['disorient','lunge']){
  const e=new CreatureEntity('scroller',0,0);e.creatureState.phase=phase;e.creatureState.attack=attack;e.attackClock=.5;
  e.window=phase==='active'?pulse(attack):null;e.contactComponents=e.componentRects().filter(r=>r.component==='screen');e.damage(100,'chainsaw');
  assert(e.creatureState.components.screen.failed);assert.equal(e.creatureState.attack,attack==='disorient'?null:'lunge');
  const p=player(1000);e.update(0,p,{canSeePlayer:()=>false});if(attack==='disorient'){assert.equal(e.window,null);assert(!p.creatureSensory);}
 }
});
