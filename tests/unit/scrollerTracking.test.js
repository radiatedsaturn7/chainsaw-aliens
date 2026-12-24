import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureState,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {creatureVisionRange} from '../../src/creatures/CreatureHeatResponse.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import {tickSensoryAttack,sensoryStrength} from '../../src/creatures/CreatureSensory.js';
const blind=()=>{const s=createCreatureState('scroller');applyCreatureHit(s,{weapon:'chainsaw',componentId:'screen',power:100});return s;};
test('screen failure shortens visual tracking and cancels the active disorientation pulse',()=>{
 const s=createCreatureState('scroller');assert.equal(creatureVisionRange(s),450);s.phase='active';s.attack='disorient';applyCreatureHit(s,{weapon:'chainsaw',componentId:'screen',power:100});
 assert.equal(creatureVisionRange(s),55);assert.equal(s.attack,null);assert.equal(s.phase,'stagger');assert(s.events.some(e=>e.type==='attack-window-end'));
 const entity={creatureId:'scroller',creatureState:s,x:0,y:0,facing:1},player={x:20,y:0};assert.equal(sensoryStrength(entity),0);tickSensoryAttack(entity,{attack:'disorient',range:150,duration:.35},.35,player);assert.equal(player.creatureSensory,undefined);
});
test('blind Scroller retains close physical attacks and noise investigation, never screen pulses',()=>{
 const s=blind();s.events=[];for(let i=0;i<100;i++)tickCreatureBehavior(s,.1,{visible:true,distance:35,direction:1,random:()=>0});
 const attacks=s.events.filter(e=>e.type==='telegraph').map(e=>e.attack);assert(attacks.includes('lunge'));assert(attacks.includes('grab'));assert(!attacks.includes('disorient'));
 s.phase='idle';s.events=[];tickCreatureBehavior(s,.1,{visible:false,distance:150,noiseAudible:false});assert(!s.events.some(e=>e.type==='move'||e.type==='investigate'));
 tickCreatureBehavior(s,.1,{visible:false,distance:150,noiseAudible:true,noisePosition:{x:150,y:0}});assert(s.events.some(e=>e.type==='investigate'&&e.position.x===150));
});
