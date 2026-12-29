import test from 'node:test';import assert from 'node:assert/strict';
import {beginCreatureReaction,beginSawResistanceReaction,tickCreatureReaction,sampleCreatureReaction,CREATURE_REACTIONS} from '../../src/characters/CreatureReactions.js';
test('mechanical reactions fade in/out without retaining a control lock',()=>{
 for(const [id,{duration}] of Object.entries(CREATURE_REACTIONS)){
  const p={x:3,y:4,vx:5,vy:6};beginCreatureReaction(p,id);assert.equal(sampleCreatureReaction(p.creatureReaction).weight,0);
  tickCreatureReaction(p,.08);assert(sampleCreatureReaction(p.creatureReaction).weight>.9);
  tickCreatureReaction(p,duration);assert.equal(p.creatureReaction,null);assert.deepEqual({x:p.x,y:p.y,vx:p.vx,vy:p.vy},{x:3,y:4,vx:5,vy:6});
  assert.equal(sampleCreatureReaction({id,time:duration}).weight,0);
 }
});
test('death and synchronized finishers cancel mechanical reactions',()=>{
 for(const reason of ['dead','combatAnimation']){const p={};beginCreatureReaction(p,'lifted');p[reason]=true;tickCreatureReaction(p,.01);assert.equal(p.creatureReaction,null);}
 const dead={dead:true};beginCreatureReaction(dead,'impact');assert(!dead.creatureReaction);assert.equal(sampleCreatureReaction({id:'unknown'}).weight,0);
});

test('held saw contact cannot restart recoil or override heavier reactions',()=>{
 const p={};assert(beginSawResistanceReaction(p));tickCreatureReaction(p,.1);
 assert(!beginSawResistanceReaction(p));assert.equal(p.creatureReaction.time,.1);
 tickCreatureReaction(p,.2);assert.equal(p.creatureReaction,null);assert(!beginSawResistanceReaction(p));
 tickCreatureReaction(p,.26);assert(beginSawResistanceReaction(p));
 const impact={};beginCreatureReaction(impact,'impact');assert(!beginSawResistanceReaction(impact));assert.equal(impact.creatureReaction.id,'impact');
 assert(!beginSawResistanceReaction({combatAnimation:{id:'lethal-boot'}}));
});

test('intangible miss is contact-driven, rate limited, and does not override impacts',async()=>{
 const {beginIntangibleMissReaction}=await import('../../src/characters/CreatureReactions.js');
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const p={},e=new Creature('residual',100,100);e.manifestAlpha=1;e.canReceiveContact({x:90,y:90,w:20,h:20},p);e.damage(1);
 assert.equal(p.creatureReaction.id,'intangible-miss');assert(!e.creatureState.neutralized);assert(sampleCreatureReaction(p.creatureReaction).twoHanded);
 assert(!beginIntangibleMissReaction(p));tickCreatureReaction(p,.4);assert(!beginIntangibleMissReaction(p));tickCreatureReaction(p,.31);assert(beginIntangibleMissReaction(p));
 const impact={};beginCreatureReaction(impact,'impact');assert(!beginIntangibleMissReaction(impact));
 for(const mode of ['hidden','fire','miss']){const actor={},ghost=new Creature('residual',100,100);ghost.manifestAlpha=mode==='hidden'?0:1;ghost.canReceiveContact({x:mode==='miss'?500:90,y:90,w:20,h:20},actor);ghost.damage(1,mode==='fire'?'fire':'chainsaw');assert(!actor.creatureReaction,mode);}
});

test('manifestation startle requires nearby visible appearance in front and yields to attack',async()=>{
 const {beginManifestationStartle}=await import('../../src/characters/CreatureReactions.js');
 const source={x:100,y:0},p={x:0,y:0,facing:1};assert(beginManifestationStartle(p,source,true));assert.equal(p.creatureReaction.id,'startled');
 p.attackTimer=.2;tickCreatureReaction(p,.01);assert.equal(p.creatureReaction,null);p.attackTimer=0;assert(!beginManifestationStartle(p,source,true));tickCreatureReaction(p,4);assert(beginManifestationStartle(p,source,true));
 for(const overrides of [{facing:-1},{y:300},{hurtTimer:1},{chainsawHeld:true},{flamethrowerFiring:true},{combatAnimation:{}}])assert(!beginManifestationStartle({x:0,y:0,facing:1,...overrides},source,true));
 assert(!beginManifestationStartle({x:0,y:0,facing:1},source,false));
});
test('appearance reacts once when it becomes visible, not at an invisible first frame',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');const e=new Creature('residual',120,100),p={x:0,y:100,facing:1};
 e.update(.01,p,{canSeePlayer:()=>true});assert(!p.creatureReaction);
 e.update(.15,p,{canSeePlayer:()=>true});assert.equal(p.creatureReaction.id,'startled');p.creatureReaction.time=.1;e.update(.1,p,{canSeePlayer:()=>true});assert.equal(p.creatureReaction.time,.1);
});

test('mechanical withdrawal requires recent damaging blade contact and movement away',async()=>{
 const {beginMechanicalWithdrawal}=await import('../../src/characters/CreatureReactions.js');
 const {tickMechanicalCut}=await import('../../src/creatures/MechanicalCut.js');
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 for(const facing of [-1,1]){
  const p={x:0,y:100,onGround:true,facing},e=new Creature('employee',facing*50,100);
  e.componentRects=()=>[{component:'wheels',x:facing*50-5,y:95,w:10,h:10}];
  assert(!beginMechanicalWithdrawal(p,-facing));assert(e.canReceiveSawSegment({start:{x:0,y:100},end:{x:facing*60,y:100},radius:1},p));e.damage(.1,'chainsaw');
  assert(p.mechanicalSawContact);assert(!beginMechanicalWithdrawal(p,facing));
  tickMechanicalCut(p,[e],{moveX:-facing,active:false,chainsawEquipped:true,dt:.016});
  assert.equal(p.creatureReaction.id,'saw-withdrawal');assert(sampleCreatureReaction(p.creatureReaction).twoHanded);assert.equal(p.x,0);assert.equal(p.y,100);
  tickCreatureReaction(p,.4);assert.equal(p.creatureReaction,null);assert(!beginMechanicalWithdrawal(p,-facing));
  e.canReceiveSawSegment({start:{x:0,y:100},end:{x:facing*60,y:100},radius:1},p);e.damage(.1,'chainsaw');tickCreatureReaction(p,.21);assert(!beginMechanicalWithdrawal(p,-facing));
 }
});
test('weapon switch clears mechanical contact and raw damage cannot create withdrawal',async()=>{
 const {tickMechanicalCut}=await import('../../src/creatures/MechanicalCut.js');const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const p={x:0,y:0,onGround:true},e=new Creature('employee',50,0);e.lastPlayer=p;e.damage(.1,'chainsaw');assert(!p.mechanicalSawContact);
 p.mechanicalSawContact={owner:e,age:0};tickMechanicalCut(p,[e],{chainsawEquipped:false,moveX:-1,dt:.016});assert.equal(p.mechanicalSawContact,null);assert(!p.creatureReaction);
});
