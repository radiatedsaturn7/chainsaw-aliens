import test from 'node:test';import assert from 'node:assert/strict';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,drainCreatureEvents,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior,repairCreatureComponent} from '../../src/creatures/CreatureBehavior.js';
for(const d of Object.values(CREATURE_CATALOG).filter(d=>d.attacks.length))test(`${d.id} telegraphs before one attack event then opens recovery`,()=>{
 for(const fps of [30,60,144]){
  const s=createCreatureState(d.id);s.phase='idle';const obs={distance:30,visible:true,direction:1};tickCreatureBehavior(s,0,obs);
  const selected=d.attacks.find(a=>a.id===s.attack);let elapsed=0,events=drainCreatureEvents(s);assert(events.some(e=>e.type==='telegraph'));assert(!events.some(e=>e.type==='attack-window'));
  while(s.phase!=='recovery'&&elapsed<10){tickCreatureBehavior(s,1/fps,obs);elapsed+=1/fps;const next=drainCreatureEvents(s);if(elapsed+1e-8<selected.anticipation)assert(!next.some(e=>e.type==='attack-window'));events.push(...next);}
  assert.equal(events.filter(e=>e.type==='attack-window').length,1);assert.equal(s.phase,'recovery');
 }
});
test('manifestations require authored encounters and never emit damage windows',()=>{
 for(const id of ['residual','unfinished']){
  const s=createCreatureState(id);for(let i=0;i<100;i++)tickCreatureBehavior(s,.1,{visible:true,distance:30});assert.equal(s.phase,'idle');
  tickCreatureBehavior(s,.1,{encounterAuthorized:true,distance:300});assert.equal(s.phase,'observe');
  tickCreatureBehavior(s,.1,{distance:40,machineTargetId:'lamp-2'});assert.equal(s.phase,'vanish');
  const events=drainCreatureEvents(s);assert(!events.some(e=>e.type==='attack-window'));assert(events.some(e=>e.type==='machine-interference'&&e.targetId==='lamp-2'));
 }
});
test('dormant Demolisher needs disturbance and disabled watcher optics remove beam/alarm',()=>{
 const d=createCreatureState('demolisher');tickCreatureBehavior(d,.1,{visible:true,distance:40});assert.equal(d.phase,'dormant');tickCreatureBehavior(d,.1,{disturbed:true});assert.equal(d.phase,'activation');
 const w=createCreatureState('watcher');applyCreatureHit(w,{weapon:'flamethrower',componentId:'optics',power:3});w.phase='idle';tickCreatureBehavior(w,0,{visible:true,distance:50});assert(!['track-beam','alarm'].includes(w.attack));
});
test('assembler can repair a disabled machine limb but cannot resurrect a destroyed core',()=>{
 const a=createCreatureState('assembler'),t=createCreatureState('loader');a.phase='recovery';a.attack='assemble';a.repairReady=true;t.phase='recovery';applyCreatureHit(t,{weapon:'chainsaw',componentId:'rear-drive',power:100});
 assert(repairCreatureComponent(a,t,'rear-drive'));assert(!t.components['rear-drive'].failed);t.phase='recovery';
 applyCreatureHit(t,{weapon:'chainsaw',componentId:'rear-drive',power:100});applyCreatureHit(t,{weapon:'chainsaw',componentId:'power',power:100});assert(t.neutralized);assert(!repairCreatureComponent(a,t,'rear-drive'));
});
test('background time jumps do not skip a readable attack anticipation',()=>{
 const s=createCreatureState('loader');tickCreatureBehavior(s,99,{visible:true,distance:20});assert.equal(s.phase,'anticipation');tickCreatureBehavior(s,99,{visible:true,distance:20});assert.equal(s.phase,'anticipation');
 assert(!drainCreatureEvents(s).some(e=>e.type==='attack-window'));
});

test('every eligible attack is reached before a recent attack repeats',async()=>{
 const {selectCreatureAttack}=await import('../../src/creatures/CreatureBehavior.js');
 for(const d of Object.values(CREATURE_CATALOG).filter(d=>d.attacks.length)){
  for(const roll of [0,.5,.9999]){
   let history=[];
   for(let i=0;i<d.attacks.length;i++){
    const attack=selectCreatureAttack(d.attacks,history,()=>roll);
    assert(!history.includes(attack.id),`${d.id} repeated ${attack.id} before covering its pool`);history.push(attack.id);
   }
   assert.equal(new Set(history).size,d.attacks.length);
  }
 }
});
test('variety cannot reintroduce ineligible attacks and supports a single remaining move',async()=>{
 const {selectCreatureAttack}=await import('../../src/creatures/CreatureBehavior.js');
 assert.equal(selectCreatureAttack([],['invalid']),null);
 assert.equal(selectCreatureAttack([{id:'stomp'}],['stomp','stomp'],()=>.99).id,'stomp');
 const pool=[{id:'cut'},{id:'push'},{id:'sweep'}];
 assert.equal(selectCreatureAttack(pool,['cut'],()=>0).id,'push');
 assert.equal(selectCreatureAttack(pool,['cut'],()=>.99).id,'sweep');
 assert.equal(selectCreatureAttack(pool,['cut','sweep','push'],()=>.99).id,'cut');
});
test('full Demolisher behavior reaches all four attacks, then respects a failed suspension',()=>{
 const s=createCreatureState('demolisher');s.phase='idle';const seen=new Set();
 for(let i=0;i<2400;i++){
  tickCreatureBehavior(s,1/60,{visible:true,distance:30,random:()=>.8});
  for(const e of drainCreatureEvents(s))if(e.type==='attack-window')seen.add(e.attack);
 }
 assert.deepEqual([...seen].sort(),CREATURE_CATALOG.demolisher.attacks.map(a=>a.id).sort());
 s.components.suspension.failed=true;s.phase='idle';s.attack=null;
 for(let i=0;i<900;i++){
  tickCreatureBehavior(s,1/60,{visible:true,distance:30,random:()=>.8});
  for(const e of drainCreatureEvents(s))if(e.type==='attack-window')assert.equal(e.attack,'stomp');
 }
});

test('all physical roster behavior pools remain reachable over complete attack cycles',()=>{
 for(const d of Object.values(CREATURE_CATALOG).filter(d=>d.attacks.length)){
  const s=createCreatureState(d.id);s.phase='idle';const seen=new Set();
  for(let i=0;i<4800;i++){
   tickCreatureBehavior(s,1/60,{visible:true,distance:20,direction:1,repairTargetId:'damaged-machine',random:()=>.5});
   for(const e of drainCreatureEvents(s))if(e.type==='attack-window')seen.add(e.attack);
  }
  const expected=d.attacks.filter(a=>d.id!=='watcher'||a.id!=='leg-strike').map(a=>a.id);
  for(const id of expected)assert(seen.has(id),`${d.id}/${id} was starved`);
  if(d.id==='watcher'){
   s.posture='grounded';s.phase='idle';s.attack=null;s.history=[];s.components.optics.failed=true;
   for(let i=0;i<300;i++){tickCreatureBehavior(s,1/60,{visible:true,distance:20});for(const e of drainCreatureEvents(s))if(e.type==='attack-window')seen.add(e.attack);}
   assert(seen.has('leg-strike'));
  }
 }
});
