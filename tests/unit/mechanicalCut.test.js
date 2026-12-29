import test from 'node:test';import assert from 'node:assert/strict';
import {tickMechanicalCut,mechanicalCutTarget} from '../../src/creatures/MechanicalCut.js';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
test('down and attack blend into a low cut only near physical machines',()=>{
 const p={x:0,y:0,onGround:true},machine={x:50,y:0,width:30,creatureDefinition:{anatomy:'machine'},creatureState:{physical:true}};
 assert.equal(tickMechanicalCut(p,[machine],{active:true,down:true,dt:.06}),.5);
 assert.equal(tickMechanicalCut(p,[machine],{active:true,down:true,dt:.06}),1);
 assert.equal(tickMechanicalCut(p,[machine],{active:true,down:false,dt:.06}),.5);
 assert.equal(tickMechanicalCut(p,[machine],{active:false,down:true,dt:.01}),0);
 for(const e of [{...machine,dead:true},{...machine,x:500},{...machine,creatureState:{physical:false}},{...machine,creatureDefinition:{anatomy:'humanoid'}}])assert.equal(tickMechanicalCut(p,[e],{active:true,down:true,dt:1}),0);
 p.onGround=false;assert.equal(tickMechanicalCut(p,[machine],{active:true,down:true,dt:1}),0);
});
test('low saw uses segment intersection, not its diagonal bounding rectangle',()=>{
 const e=new CreatureEntity('employee',100,100),p={x:0,y:0};
 e.componentRects=()=>[{component:'wheels',x:20,y:20,w:5,h:5},{component:'power',x:20,y:60,w:5,h:5}];
 assert(e.canReceiveSawSegment({start:{x:0,y:0},end:{x:50,y:50},radius:1},p));
 assert.deepEqual(e.contactComponents.map(r=>r.component),['wheels']);e.damage(1);assert(e.creatureState.components.wheels.health<3);assert.equal(e.creatureState.components.power.health,4);
 assert(!e.canReceiveSawSegment({start:{x:0,y:50},end:{x:50,y:100},radius:1},p));
 assert(!e.canReceiveSawSegment(null,p));
});

test('held attack selects sustained cuts and directions crossfade without exceeding full weight',()=>{
 const p={x:0,y:0,onGround:true},e={x:40,y:0,creatureDefinition:{anatomy:'machine'},creatureState:{physical:true}};
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.2,dt:.12});assert.equal(p.mechanicalSustainedWeight,0);
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.4,dt:.12});assert.equal(p.mechanicalSustainedWeight,1);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.06});assert.equal(p.mechanicalOverheadWeight,.5);assert.equal(p.mechanicalSustainedWeight,.5);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.6,dt:.06});assert.equal(p.mechanicalOverheadWeight,1);assert.equal(p.mechanicalSustainedWeight,0);
 tickMechanicalCut(p,[e],{active:true,down:true,heldSeconds:.7,dt:.06});assert.equal(p.mechanicalOverheadWeight,.5);assert.equal(p.mechanicalCutWeight,.5);
 tickMechanicalCut(p,[e],{active:false,dt:.01});assert.equal(p.mechanicalOverheadWeight+p.mechanicalCutWeight+p.mechanicalSustainedWeight,0);
});

test('ordinary attack selects reachable Watcher legs and returns to a core-height cut after failure',()=>{
 const e=new CreatureEntity('watcher',40,0),p={x:0,y:0,onGround:true};
 e.creatureState.components.optics.failed=true;e.creatureState.posture='grounded';
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalSustainedWeight,0);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);assert.equal(p.mechanicalCutWeight,0);
 e.creatureState.components.legs.failed=true;tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
});

test('mechanical stance targets the nearest forward surface independently of enemy order',()=>{
 const machine=(x,width=30,y=0)=>({x,y,width,height:40,creatureDefinition:{anatomy:'machine'},creatureState:{physical:true}}),p={x:0,y:0,height:40,facing:1};
 const behind=machine(-40),near=machine(50),far=machine(90);
 for(const enemies of [[behind,far,near],[far,near,behind],[near,behind,far]])assert.equal(mechanicalCutTarget(p,enemies),near);
 p.facing=-1;assert.equal(mechanicalCutTarget(p,[near,behind,far]),behind);
 p.facing=1;assert.equal(mechanicalCutTarget(p,[behind]),null);
 // Surface reach matters for a large chassis even if its center is farther away.
 const large=machine(90,150);assert.equal(mechanicalCutTarget(p,[near,large]),large);
 const straddling=machine(-5,40);assert.equal(mechanicalCutTarget(p,[straddling]),straddling);
 assert.equal(mechanicalCutTarget(p,[{...near,dead:true},{...near,creatureState:{physical:true,neutralized:true}},machine(50,30,300)]),null);
});
test('a failed Watcher behind Rob cannot force a low stance against the machine ahead',()=>{
 const watcher=new CreatureEntity('watcher',-80,0),front={x:60,y:0,width:30,height:80,creatureDefinition:{anatomy:'machine'},creatureState:{physical:true}},p={x:0,y:0,onGround:true,facing:1};
 watcher.creatureState.components.optics.failed=true;watcher.creatureState.posture='grounded';
 tickMechanicalCut(p,[watcher,front],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
 p.facing=-1;tickMechanicalCut(p,[front,watcher],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalSustainedWeight,0);
});

 test('Employee wheel failure switches automatic low cutting to exposed power height',()=>{
 const e=new CreatureEntity('employee',50,0),p={x:0,y:0,onGround:true,facing:1};
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalSustainedWeight,0);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);
 e.creatureState.components.wheels.failed=true;e.creatureState.posture='grounded';
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
 });

test('Extinguisher low joints stay targetable with or without a surviving nozzle',()=>{
 const e=new CreatureEntity('extinguisher',50,0),p={x:0,y:0,onGround:true,facing:1};
 for(const nozzleFailed of [false,true]){e.creatureState.components.nozzle.failed=nozzleFailed;tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);}
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);
 e.creatureState.components.joints.failed=true;e.creatureState.posture='grounded';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
});

test('Conduit keeps low cutting through both coupling failures and exposed control assembly',()=>{
 const e=new CreatureEntity('conduit',70,0),p={x:0,y:0,onGround:true,facing:1};
 for(const failed of [null,'front-link','rear-link']){if(failed)e.creatureState.components[failed].failed=true;tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalSustainedWeight,0);}
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);
});

test('standing above a machine directs the low cut downward without changing controls',()=>{
 const e=new CreatureEntity('conduit',0,100),p={x:0,y:60,width:24,height:34,onGround:true,facing:1};
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalDownwardWeight,1);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);assert.equal(p.mechanicalDownwardWeight,0);
 p.y=100;tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalDownwardWeight,0);
 tickMechanicalCut(p,[e],{active:false,dt:.12});assert.equal(p.mechanicalDownwardWeight,0);
});

test('Excavator recovery exposes a low drive cut and returns to sustained cutting after drive failure',async()=>{
 const {creatureDefinition}=await import('../../src/creatures/CreatureCatalog.js'),{createCreatureState}=await import('../../src/creatures/CreatureCombat.js');
 const e={x:50,y:0,width:100,height:100,creatureDefinition:creatureDefinition('excavator'),creatureState:createCreatureState('excavator')},p={x:0,y:0,onGround:true,facing:1};
 e.creatureState.phase='recovery';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);
 e.creatureState.components.drive.failed=true;tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
});

test('Loader selects low cutting for exposed drive, then sustained cutting for its power assembly',async()=>{
 const {creatureDefinition}=await import('../../src/creatures/CreatureCatalog.js'),{createCreatureState}=await import('../../src/creatures/CreatureCombat.js');
 const e={x:50,y:0,width:100,height:100,creatureDefinition:creatureDefinition('loader'),creatureState:createCreatureState('loader')},p={x:0,y:0,onGround:true,facing:1};
 e.creatureState.phase='anticipation';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);
 e.creatureState.phase='recovery';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,1);
 e.creatureState.components['rear-drive'].failed=true;e.creatureState.posture='grounded';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalCutWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);
});

test('Compactor recovery raises the sustained grip smoothly and restores default height outside its opening',async()=>{
 const {creatureDefinition}=await import('../../src/creatures/CreatureCatalog.js'),{createCreatureState}=await import('../../src/creatures/CreatureCombat.js');
 const e={x:50,y:0,width:100,height:100,creatureDefinition:creatureDefinition('compactor'),creatureState:createCreatureState('compactor')},p={x:0,y:0,onGround:true,facing:1};
 e.creatureState.phase='active';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalSustainedHeight,1.02);
 e.creatureState.phase='recovery';tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:1/60});assert(p.mechanicalSustainedHeight>1.02&&p.mechanicalSustainedHeight<1.3);
 for(let i=0;i<10;i++)tickMechanicalCut(p,[e],{active:true,heldSeconds:.5,dt:1/60});assert.equal(p.mechanicalSustainedHeight,1.3);assert.equal(p.mechanicalSustainedWeight,1);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:.5,dt:.12});assert.equal(p.mechanicalSustainedHeight,1.02);assert.equal(p.mechanicalOverheadWeight,1);
});

test('revealed Residual terminals select low cutting without making the echo damageable',()=>{
 const player={x:0,y:0,facing:1,onGround:true},anchor={type:'creature-prototype-anchor',x:40,y:0,width:28,height:38,owner:{creatureState:{anchor:{revealedFor:0},neutralized:false}}};
 assert.equal(mechanicalCutTarget(player,[anchor]),null);
 anchor.owner.creatureState.anchor.revealedFor=4;assert.equal(mechanicalCutTarget(player,[anchor]),anchor);
 tickMechanicalCut(player,[anchor],{active:true,dt:.2});assert.equal(player.mechanicalCutWeight,1);
 anchor.owner.creatureState.neutralized=true;assert.equal(mechanicalCutTarget(player,[anchor]),null);
});

test('short forward intent extends a mechanical thrust then blends into sustained cutting',()=>{
 const p={x:0,y:0,onGround:true},e={x:40,y:0,creatureDefinition:{anatomy:'machine'},creatureState:{physical:true}};
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.06,dt:.06});assert.equal(p.mechanicalThrustWeight,.5);
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.12,dt:.06});assert.equal(p.mechanicalThrustWeight,1);
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.35,dt:.06});assert.equal(p.mechanicalThrustWeight,.5);assert.equal(p.mechanicalSustainedWeight,.5);
 tickMechanicalCut(p,[e],{active:true,heldSeconds:.4,dt:.06});assert.equal(p.mechanicalThrustWeight,0);assert.equal(p.mechanicalSustainedWeight,1);
});
test('tap contact thrust is directional, mechanical only, and recovers without holding B',async()=>{
 const {commitMechanicalThrust,mechanicalCutActive}=await import('../../src/creatures/MechanicalCut.js');
 for(const facing of [-1,1]){
  const p={x:0,y:100,onGround:true,facing},e=new CreatureEntity('caretaker',facing*50,100);
  assert(commitMechanicalThrust(p,[e]));assert(mechanicalCutActive(p));assert.equal(p.x,0);
  tickMechanicalCut(p,[e],{active:false,dt:.06});assert.equal(p.mechanicalThrustWeight,.5);
  tickMechanicalCut(p,[e],{active:false,dt:.06});assert.equal(p.mechanicalThrustWeight,0);
  for(const override of [{onGround:false},{aimingUp:true},{aimingDown:true},{dead:true},{combatAnimation:{}},{creatureReaction:{id:'impact'}},{mechanicalSustainedWeight:1}])assert(!commitMechanicalThrust({...p,...override},[e]));
  assert(!commitMechanicalThrust(p,[new CreatureEntity('residual',facing*50,100)]));assert(!commitMechanicalThrust(p,[new CreatureEntity('scroller',facing*50,100)]));
  e.x=facing*500;assert(!commitMechanicalThrust(p,[e]));
 }
});

test('a grounded large machine selects an immediate sustained core cut while directions retain priority',()=>{
 const p={x:0,y:100,height:34,onGround:true,facing:1},e=new CreatureEntity('demolisher',60,100);
 e.creatureState.components['left-actuator'].failed=true;e.creatureState.components['right-actuator'].failed=true;e.creatureState.posture='grounded';
 tickMechanicalCut(p,[e],{active:true,heldSeconds:0,dt:.12});assert.equal(p.mechanicalSustainedWeight,1);assert.equal(p.mechanicalThrustWeight,0);
 tickMechanicalCut(p,[e],{active:true,up:true,heldSeconds:0,dt:.12});assert.equal(p.mechanicalOverheadWeight,1);assert.equal(p.mechanicalSustainedWeight,0);
 tickMechanicalCut(p,[e],{active:true,down:true,heldSeconds:0,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalOverheadWeight,0);
});
test('grounded machines with a low exposed component retain a low cutting stance',()=>{
 const p={x:0,y:100,height:34,onGround:true,facing:1},e=new CreatureEntity('loader',60,100);e.creatureState.posture='grounded';
 tickMechanicalCut(p,[e],{active:true,heldSeconds:0,dt:.12});assert.equal(p.mechanicalCutWeight,1);assert.equal(p.mechanicalSustainedWeight,0);
});
