import test from 'node:test';import assert from 'node:assert/strict';
import {sprayTouches,tickCreatureSpray,suppressWithSpray} from '../../src/creatures/CreatureSpray.js';
import {clipCreatureBeam} from '../../src/creatures/CreatureBeam.js';
const spray={x:16,y:16,direction:1,radius:170};
const cover={clipCreatureBeam:(start,target)=>clipCreatureBeam({tileSize:32,isEnemySolid:(x,y)=>x===2},null,start,target)};
const source=()=>({creatureId:'extinguisher',x:0,y:0,facing:1,creatureState:{components:{nozzle:{failed:false}}},componentRects:()=>[{component:'nozzle',x:0,y:11,w:17,h:10}]});
test('spray respects direction, cone, range and intervening solid tiles',()=>{
 assert(sprayTouches(spray,{x:50,y:10,w:5,h:10}));
 for(const box of [{x:-30,y:10,w:5,h:10},{x:60,y:100,w:5,h:10},{x:250,y:10,w:5,h:10}])assert(!sprayTouches(spray,box));
 assert(!sprayTouches(spray,{x:100,y:10,w:5,h:10},cover));assert(sprayTouches(spray,{x:50,y:10,w:5,h:10},cover));
});
test('suppression removes only exposed heat and coats only contacted components',()=>{
 const e=source(),fields=new Map([['near',{x:48,y:16}],['behind',{x:100,y:16}],['back',{x:-40,y:16}]]);
 const target={creatureState:{components:{a:{heat:2},b:{heat:2}}},componentRects:()=>[{component:'a',x:48,y:12,w:5,h:8},{component:'b',x:100,y:12,w:5,h:8}]};
 suppressWithSpray(e,spray,fields,[target],cover);
 assert.deepEqual([...fields.keys()],['behind','back']);assert.equal(target.creatureState.components.a.heat,0);assert.equal(target.creatureState.components.b.heat,2);assert.deepEqual(target.flameSuppressedComponents,{a:.75});
});
test('pressure travels from the nozzle, hits once, and pushes without crossing cover',()=>{
 const e=source(),w={attack:'pressure-blast',range:120,damage:1},p={x:50,y:16,damage:0,takeDamage(n){this.damage+=n;}};
 const context={playerCreatureHurtbox:()=>({x:p.x-5,y:12,w:10,h:8}),playerPositionClear:x=>x<55,...cover};
 tickCreatureSpray(e,w,.01,p,context);assert.equal(p.damage,0);
 for(let i=0;i<20;i++)tickCreatureSpray(e,w,.01,p,context);
 assert.equal(p.damage,1);assert(p.x>50&&p.x<55);assert.equal(p.creatureReaction.id,'impact');assert(w.spray.rays.every(r=>r.x<=64.00001));
});
test('broken nozzle cancels spray and cannot suppress or hit',()=>{
 const e=source(),w={attack:'suppress',range:170,damage:1},p={x:50,y:16,takeDamage(){throw Error('broken nozzle hit');}};e.creatureState.components.nozzle.failed=true;
 tickCreatureSpray(e,w,.1,p,{suppressCreatureFire(){throw Error('broken nozzle suppressed');}});assert.equal(w.spray,null);
});
test('mirrored spray follows the nozzle facing and misses a target behind it',()=>{
 const e=source();e.facing=-1;const w={attack:'suppress',range:170,damage:1},p={x:50,y:16,takeDamage(){throw Error('rear hit');}};
 tickCreatureSpray(e,w,.2,p);assert.equal(w.spray.x,1);assert(w.spray.rays.every(r=>r.x<1));assert(!w.hit);
});

test('animated Extinguisher spray starts at its authored nozzle socket in both facings',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');const {creatureSocketPoint}=await import('../../src/creatures/CreatureContacts.js');
 for(const facing of [-1,1]){
  const e=new Creature('extinguisher',200,200);e.facing=facing;e.creatureState.attack='pressure-blast';e.creatureState.phase='active';e.attackClock=1.15;
  const socket=creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.inspectionModel.emissionSockets.spray),w={attack:'pressure-blast',range:120,damage:1};
  tickCreatureSpray(e,w,.1,{x:1000,y:1000});assert.equal(w.spray.x,socket.x);assert.equal(w.spray.y,socket.y);assert(Number.isFinite(socket.y));
 }
});

test('thermal targeting chooses a nearby exposed fire source instead of always following Rob',async()=>{
 const {extinguisherFireTarget}=await import('../../src/creatures/CreatureSpray.js');const e=source();
 const fields=new Map([['near',{x:70,y:0,heat:1}],['far',{x:250,y:0,heat:1}]]);
 const p={x:-200,y:0};assert.equal(extinguisherFireTarget(e,p,fields,[]).x,70);
 assert.equal(extinguisherFireTarget(e,p,fields,[],{clipCreatureBeam:(start,end)=>({x:30,y:0})}),null);
 fields.clear();assert.equal(extinguisherFireTarget(e,p,fields,[]),null);
 assert.equal(extinguisherFireTarget(e,p,fields,[],{playerFlameActive:()=>true}).kind,'flamethrower');
 e.creatureState.components.nozzle.failed=true;assert.equal(extinguisherFireTarget(e,p,fields,[],{playerFlameActive:()=>true}),null);
});
test('heated components attract suppression but cold machinery and unreachable floors do not',async()=>{
 const {extinguisherFireTarget}=await import('../../src/creatures/CreatureSpray.js');const e=source(),p={x:-200,y:0};
 const machine={id:'target',creatureState:{components:{wire:{heat:1}}},componentRects:()=>[{component:'wire',x:80,y:-20,w:30,h:40}]};
 assert.equal(extinguisherFireTarget(e,p,new Map(),[machine]).owner,'target');
 machine.creatureState.components.wire.heat=0;assert.equal(extinguisherFireTarget(e,p,new Map(),[machine]),null);
 assert.equal(extinguisherFireTarget(e,p,new Map([['other-floor',{x:50,y:150,heat:1}]]),[]),null);
});
test('fire pursuit turns away from player, closes range, then telegraphs suppression',async()=>{
 const {createCreatureState}=await import('../../src/creatures/CreatureCombat.js');const {tickCreatureBehavior}=await import('../../src/creatures/CreatureBehavior.js');
 const s=createCreatureState('extinguisher');s.phase='idle';
 tickCreatureBehavior(s,.01,{visible:true,distance:40,direction:-1,fireTarget:{distance:240,direction:1}});
 assert.equal(s.phase,'idle');assert(s.events.some(e=>e.type==='move'&&e.direction===1));
 tickCreatureBehavior(s,.01,{visible:false,distance:400,fireTarget:{distance:140,direction:1}});assert.equal(s.attack,'suppress');assert.equal(s.phase,'anticipation');
});

test('coating blocks only the sprayed component and expires through live updates',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');const e=new Creature('employee',60,16);
 e.componentRects=()=>[{component:'wheels',x:48,y:12,w:5,h:8},{component:'cables',x:100,y:12,w:5,h:8}];
 suppressWithSpray(source(),spray,new Map(),[e],cover);
 const flame=[{x:40,y:16},{x:110,y:16}];assert(e.canReceiveFlame(flame,1,{}));assert.deepEqual(e.contactComponents.map(r=>r.component),['cables']);
 assert(!e.canReceiveFlame([{x:40,y:16},{x:55,y:16}],1,{}));
 e.update(.8,{x:1000,y:16});assert(e.canReceiveFlame(flame,1,{}));assert.deepEqual(e.contactComponents.map(r=>r.component),['wheels','cables']);
});
