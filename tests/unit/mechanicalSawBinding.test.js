import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {tickMechanicalCut} from '../../src/creatures/MechanicalCut.js';
import {tickCreatureReaction,sampleCreatureReaction} from '../../src/characters/CreatureReactions.js';
function fixture(facing=1){
 const p={x:0,y:100,onGround:true,facing},e=new Creature('demolisher',facing*50,100);e.creatureState.phase='recovery';
 e.componentRects=()=>[{component:'left-actuator',x:facing*50-5,y:95,w:10,h:10}];
 const hit=()=>{assert(e.canReceiveSawSegment({start:{x:0,y:100},end:{x:facing*60,y:100},radius:1},p));e.damage(.1,'chainsaw');};
 const tick=options=>tickMechanicalCut(p,[e],{active:true,chainsawEquipped:true,dt:.016,...options});
 return {p,e,hit,tick};
}
test('repeated physical actuator contact starts a bounded two-hand struggle in both directions',()=>{
 for(const facing of [-1,1]){const {p,e,hit,tick}=fixture(facing);hit();assert(!p.mechanicalSawBinding);tickCreatureReaction(p,.18);hit();assert(p.mechanicalSawBinding);tick();assert.equal(p.creatureReaction.id,'saw-struggle');assert(sampleCreatureReaction(p.creatureReaction).twoHanded);
 const before=[p.x,p.y,e.x,e.y];for(let i=0;i<50;i++){hit();tick();}assert(!p.mechanicalSawBinding);assert(!p.creatureReaction);assert(p.sawBindingCooldown>0);assert.deepEqual([p.x,p.y,e.x,e.y],before);
 }
});
test('protected, failed, raw and stale contact never start a binding',()=>{
 for(const mode of ['protected','failed','raw','stale']){const {p,e,hit}=fixture();if(mode==='protected')e.creatureState.phase='idle';if(mode==='failed')e.creatureState.components['left-actuator'].failed=true;
 if(mode==='raw'){e.lastPlayer=p;e.damage(.1);e.damage(.1);}else{hit();if(mode==='stale')tickCreatureReaction(p,.23);hit();}assert(!p.mechanicalSawBinding,mode);}
});
test('all escape inputs and lost ownership release without an input lock',()=>{
 for(const mode of ['attack-release','switch','retreat','jump','dead','owner-dead','failed','stale','removed','finisher','restraint']){
 const {p,e,hit,tick}=fixture();hit();hit();tick();assert(p.mechanicalSawBinding);
 const opts={};if(mode==='attack-release')opts.active=false;if(mode==='switch')opts.chainsawEquipped=false;if(mode==='retreat')opts.moveX=-1;if(mode==='jump')p.onGround=false;if(mode==='dead')p.dead=true;if(mode==='owner-dead')e.dead=true;if(mode==='failed')e.creatureState.components['left-actuator'].failed=true;if(mode==='stale')tickCreatureReaction(p,.23);if(mode==='finisher')p.combatAnimation={};if(mode==='restraint')p.creatureRestraint={};
 if(mode==='removed')tickMechanicalCut(p,[],{active:true,chainsawEquipped:true,dt:.016});else tick(opts);
 assert(!p.mechanicalSawBinding,mode);assert.notEqual(p.creatureReaction?.id,'saw-struggle',mode);
 if(mode==='retreat')assert.equal(p.creatureReaction?.id,'saw-withdrawal');
 }
});
test('ordinary machines retain cuts without actuator binding',()=>{
 const {p,e,hit}=fixture();e.creatureDefinition={...e.creatureDefinition,components:e.creatureDefinition.components.map(c=>({...c,sawBinding:false}))};hit();hit();assert(p.mechanicalSawContact);assert(!p.mechanicalSawBinding);
});

test('a rising articulated contact carries Rob only along a swept clear path',async()=>{
 const {recordMechanicalSawContact,followMechanicalSawBinding}=await import('../../src/creatures/MechanicalSawBinding.js');
 for(const facing of [-1,1]){
  const owner=new Creature('excavator',facing*50,100),p={x:0,y:100,onGround:true,facing};
  const shape=owner.inspectionModel.collision.shapes.find(s=>s.component==='digging-arm');
  for(let i=0;i<2;i++)recordMechanicalSawContact(p,owner,'digging-arm',{damage:.1},{joint:shape.joint});
  assert(p.mechanicalSawBinding.socket);const initial={x:p.x,y:p.y};owner.y-=6;
  assert(followMechanicalSawBinding(p,1/60));assert(Math.abs(p.y-initial.y+6)<1e-8);assert.equal(p.x,initial.x);assert(!p.onGround);assert.equal(p.creatureReaction.id,'saw-lifted');assert(sampleCreatureReaction(p.creatureReaction).twoHanded);
  const before={x:p.x,y:p.y};owner.y-=6;let checks=0;
  assert(!followMechanicalSawBinding(p,1/60,{playerPositionClear:(x,y)=>{checks++;return y>=before.y-3;}}));
  assert(checks>=2);assert.deepEqual({x:p.x,y:p.y},before);assert(!p.mechanicalSawBinding);
 }
});
test('lowering, teleported and disabled mechanisms release the embedded lift without snapping',async()=>{
 const {recordMechanicalSawContact,followMechanicalSawBinding}=await import('../../src/creatures/MechanicalSawBinding.js');
 for(const mode of ['lowering','teleport','failure','death']){
  const owner=new Creature('excavator',50,100),p={x:0,y:100,onGround:true};const shape=owner.inspectionModel.collision.shapes.find(s=>s.component==='digging-arm');
  for(let i=0;i<2;i++)recordMechanicalSawContact(p,owner,'digging-arm',{damage:.1},{joint:shape.joint});
  if(mode==='lowering')owner.y+=3;if(mode==='teleport')owner.y-=100;if(mode==='failure')owner.creatureState.components['digging-arm'].failed=true;if(mode==='death')owner.dead=true;
  assert(!followMechanicalSawBinding(p,1/60));assert.equal(p.y,100);assert(!p.mechanicalSawBinding);
 }
});
test('jump releases an already airborne binding without overriding jump velocity',()=>{
 const {p,hit,tick}=fixture();hit();hit();p.mechanicalSawBinding.lifting=true;p.onGround=false;p.vy=-300;
 tick({jump:true});assert(!p.mechanicalSawBinding);assert.equal(p.vy,-300);
});

test('Excavator catch raises its real contact joint and settles continuously after release',async()=>{
 const {recordMechanicalSawContact,tickMechanicalCatchPose}=await import('../../src/creatures/MechanicalSawBinding.js');
 const {creatureSocketPoint}=await import('../../src/creatures/CreatureContacts.js');
 for(const facing of [-1,1]){
  const e=new Creature('excavator',0,100);e.facing=facing;const p={x:-50*facing,y:100,onGround:true};
  const shape=e.inspectionModel.collision.shapes.find(s=>s.component==='digging-arm'&&s.joint===e.inspectionModel.joints.find(j=>j.name==='bucket').id);
  const socket={joint:shape.joint,position:shape.center},point=()=>creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),socket);
  const start=point();for(let i=0;i<2;i++)recordMechanicalSawContact(p,e,'digging-arm',{damage:.1},{joint:shape.joint});
  assert.deepEqual(point(),start);tickMechanicalCatchPose(e,.32);const raised=point();assert(raised.y<start.y-10,'Real bucket rises with the hydraulic boom');
  p.mechanicalSawBinding=null;assert.deepEqual(point(),raised);tickMechanicalCatchPose(e,.77);const nearRest=point();assert(Math.abs(nearRest.y-start.y)<.1);tickMechanicalCatchPose(e,.02);assert.deepEqual(point(),start);
 }
});

test('destroyed catch mechanism loses its lifting response smoothly',async()=>{
 const {recordMechanicalSawContact,tickMechanicalCatchPose}=await import('../../src/creatures/MechanicalSawBinding.js');
 const {creatureSocketPoint}=await import('../../src/creatures/CreatureContacts.js');
 const e=new Creature('excavator',0,100),p={x:-50,y:100,onGround:true};
 const shape=e.inspectionModel.collision.shapes.find(s=>s.component==='digging-arm'),socket={joint:shape.joint,position:shape.center};
 const point=()=>creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),socket);
 const rest=point();for(let i=0;i<2;i++)recordMechanicalSawContact(p,e,'digging-arm',{damage:.1},{joint:shape.joint});
 tickMechanicalCatchPose(e,.16);const raised=point();e.creatureState.components['digging-arm'].failed=true;
 tickMechanicalCatchPose(e,0);assert.deepEqual(point(),raised);tickMechanicalCatchPose(e,.1);
 assert(point().y>raised.y&&point().y<rest.y);tickMechanicalCatchPose(e,.1);assert.deepEqual(point(),rest);
});


test('heavy impacts and stronger reactions prevent or interrupt an embedded catch',()=>{
 for(const interruption of [{creatureHeavyImpact:{time:0}},{creatureReaction:{id:'ground-recovery',time:.2}},{creatureReaction:{id:'impact',time:.1}}]){
  const a=fixture();Object.assign(a.p,interruption);a.hit();a.hit();assert(!a.p.mechanicalSawBinding,'Must not catch during recovery');
  const b=fixture();b.hit();b.hit();b.tick();assert(b.p.mechanicalSawBinding);Object.assign(b.p,interruption);b.tick();assert(!b.p.mechanicalSawBinding,'Higher priority reaction releases catch');
  if(interruption.creatureReaction)assert.equal(b.p.creatureReaction,interruption.creatureReaction,'Preserve the stronger reaction');
 }
});


test('a rising mechanism releases a separated blade before carrying Rob',async()=>{
 const {recordMechanicalSawContact,followMechanicalSawBinding}=await import('../../src/creatures/MechanicalSawBinding.js');
 const e=new Creature('excavator',50,100),p={x:0,y:100,onGround:true},shape=e.inspectionModel.collision.shapes.find(s=>s.component==='digging-arm');
 for(let i=0;i<2;i++)recordMechanicalSawContact(p,e,'digging-arm',{damage:.1},{joint:shape.joint});
 e.y-=6;const position=[p.x,p.y];
 assert(!followMechanicalSawBinding(p,1/60,{sawSegment:()=>({start:{x:-1000,y:0},end:{x:-900,y:0},radius:3})}));
 assert(!p.mechanicalSawBinding);assert.deepEqual([p.x,p.y],position);assert(p.onGround);
});
