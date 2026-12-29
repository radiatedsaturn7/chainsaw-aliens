import test from 'node:test';
import assert from 'node:assert/strict';
import {CREATURE_CATALOG,creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,applyCreatureHit,hitCreatureAnchor,componentExposed,coreVulnerable,creatureMobility,tickCreatureStatus,saveCreatureState,restoreCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {finisherEligibility,selectVariedFinisher} from '../../src/creatures/FinisherEligibility.js';
import {resolveAttackIntent} from '../../src/creatures/AttackIntent.js';
import {FINISHERS} from '../../src/combat/CombatChoreography.js';
import {tryFinisher} from '../../src/combat/CombatRuntime.js';
const cut=(state,id,power=100)=>applyCreatureHit(state,{weapon:'chainsaw',componentId:id,power});
const flame=(state,id,power=100)=>applyCreatureHit(state,{weapon:'flamethrower',componentId:id,power});
test('scope has exactly C02–C16 and no unfinished creature claims production readiness',()=>{
 assert.equal(Object.keys(CREATURE_CATALOG).length,15);assert.equal(creatureDefinition('couchrobot'),null);
 for(const d of Object.values(CREATURE_CATALOG)){assert(Object.isFrozen(d));assert(d.audio.length>=3);assert(d.environment&&d.tactic);assert.equal(d.production.ready,false);
  const ids=d.components.map(c=>c.id);assert.equal(new Set(ids).size,ids.length);for(const c of d.components)for(const required of c.requires||[])assert(ids.includes(required));
 }
});
test('Demolisher resists closed legs, loses mobility per leg and collapses before core damage',()=>{
 const s=createCreatureState('demolisher');assert.equal(cut(s,'left-actuator').damage,0);assert.equal(cut(s,'core').damage,0);
 s.phase='recovery';cut(s,'left-actuator');assert(creatureMobility(s)>0&&creatureMobility(s)<1);assert(!coreVulnerable(s));
 cut(s,'right-actuator');assert.equal(creatureMobility(s),0);assert.equal(s.posture,'grounded');assert(coreVulnerable(s));cut(s,'core');assert(s.neutralized);
 assert(drainCreatureEvents(s).some(e=>e.type==='locomotion-disabled'));assert.equal(drainCreatureEvents(s).length,0);
});
test('Residual is immune; flame reveals only a linked anchor and cutting it neutralizes the echo',()=>{
 const s=createCreatureState('residual',{anchorId:'terminal-3'});assert.equal(cut(s,'body').damage,0);assert(!hitCreatureAnchor(s,{anchorId:'terminal-3',weapon:'chainsaw',power:100}));
 flame(s,'body',1);assert.equal(s.anchor.health,3);assert.equal(s.anchor.revealedFor,4);
 assert(!hitCreatureAnchor(s,{anchorId:'wrong',weapon:'chainsaw',power:100}));
 assert(hitCreatureAnchor(s,{anchorId:'terminal-3',weapon:'chainsaw',power:1}));assert(!s.neutralized);
 tickCreatureStatus(s,4);assert(!hitCreatureAnchor(s,{anchorId:'terminal-3',weapon:'chainsaw'}));
 flame(s,'body',1);hitCreatureAnchor(s,{anchorId:'terminal-3',weapon:'chainsaw',power:2});assert(s.neutralized);
 const unlinked=createCreatureState('residual');flame(unlinked,'body');assert.equal(unlinked.anchor.revealedFor,0);
});
test('Unfinished has no ordinary weapon solution, and harmless Residuals remain configurable',()=>{
 const s=createCreatureState('unfinished');for(const weapon of ['chainsaw','flamethrower'])assert.equal(applyCreatureHit(s,{weapon,power:1e6}).damage,0);assert(!s.neutralized);assert.equal(s.anchor,null);
 assert(createCreatureState('residual',{harmless:true}).harmless);assert(!createCreatureState('demolisher',{harmless:true}).harmless);
});
test('Watcher heat forces descent before legs/core become available',()=>{
 const s=createCreatureState('watcher');assert.equal(s.posture,'ceiling');assert.equal(cut(s,'legs').damage,0);
 flame(s,'optics',1);assert.equal(s.posture,'ceiling');flame(s,'optics',1);assert.equal(s.posture,'grounded');assert(componentExposed(s,'legs'));assert(!componentExposed(s,'core'));
 cut(s,'legs');cut(s,'core');assert(s.neutralized);
});
test('fire-resistant Extinguisher and fire-vulnerable Display have different counterplay',()=>{
 const extinguisher=createCreatureState('extinguisher');assert.equal(flame(extinguisher,'nozzle').damage,0);cut(extinguisher,'nozzle');assert(extinguisher.components.nozzle.failed);
 const display=createCreatureState('display');assert.equal(cut(display,'joints').damage,0);flame(display,'exterior');assert(componentExposed(display,'joints'));cut(display,'joints');assert(display.neutralized);
});
test('component persistence keeps destruction, clears transient restraint and rejects unsupported versions',()=>{
 const s=createCreatureState('watcher');flame(s,'optics');cut(s,'legs');s.restrained=true;s.impaled=true;
 const restored=restoreCreatureState(JSON.parse(JSON.stringify(saveCreatureState(s))));assert(restored.components.optics.failed);assert(restored.components.legs.failed);assert.equal(restored.posture,'grounded');assert(!restored.restrained&&!restored.impaled);
 cut(restored,'core');assert(restoreCreatureState(saveCreatureState(restored)).neutralized);
 assert.throws(()=>restoreCreatureState({version:99,id:'watcher'}));assert.throws(()=>createCreatureState('missing'));
});
test('all 16 existing humanoid moves remain eligible for ordinary husks',()=>{
 const enemy={currentState:{animation:{model:{ref:'rtg-enemy-husk'}}}};
 for(const f of FINISHERS)assert(finisherEligibility(enemy,f.id).eligible,f.id);
});
test('machines, intangible bodies, missing sockets, large mass, occupied and airborne victims fail closed',()=>{
 for(const id of ['demolisher','watcher','residual','unfinished','loader'])for(const f of FINISHERS){const e={creatureState:createCreatureState(id)};assert(!finisherEligibility(e,f.id).eligible);}
 const profile={anatomy:'humanoid',mass:'human',size:[.65,1.8],physical:true,posture:'standing',vulnerable:true,lift:true,throw:true,impale:true,sockets:['abdomen']};
 for(const override of [{mass:'heavy'},{physical:false},{posture:'grounded'},{size:[2,4]},{restrained:true},{impaled:true},{sockets:[]},{lift:false}])assert(!finisherEligibility({combatProfile:{...profile,...override}},'carry').eligible);
 assert(!finisherEligibility({combatProfile:profile,onGround:false},'carry').eligible);
 assert(!finisherEligibility({combatProfile:profile},'carry',{clearance:false}).eligible);
});
test('Scroller finishers require disabled screen, actual rig sockets and remaining vulnerability',()=>{
 const s=createCreatureState('scroller'),enemy={creatureState:s,interactionSockets:{head:{},neck:{},abdomen:{},chest:{},shoulder:{},pelvis:{}}};
 assert(!finisherEligibility(enemy,'punch-decap').eligible);cut(s,'screen');assert.equal(finisherEligibility(enemy,'punch-decap').reason,'unsupported-choreography');enemy.inspectionModel={validatedFinishers:['punch-decap']};assert(finisherEligibility(enemy,'punch-decap').eligible);
 delete enemy.interactionSockets.neck;assert(!finisherEligibility(enemy,'punch-decap').eligible);
});
test('weighted variety never chooses an ineligible move and penalizes recent use',()=>{
 const pool=[{id:'boot'},{id:'roundhouse'}];assert.equal(selectVariedFinisher([],[]),null);
 assert.equal(selectVariedFinisher(pool,['boot'],()=>.2).id,'roundhouse');assert.equal(selectVariedFinisher([pool[0]],['boot'],()=>.99).id,'boot');
});
test('simple input maps to directional, sustained and context-sensitive action intent',()=>{
 assert.equal(resolveAttackIntent({directionY:-1}).action,'overhead-cut');assert.equal(resolveAttackIntent({directionY:1}).action,'downward-cut');
 assert.equal(resolveAttackIntent({heldSeconds:.5}).action,'sustained-cut');assert.equal(resolveAttackIntent({componentHeight:.3}).action,'low-cut');
 assert.equal(resolveAttackIntent({target:{physical:false}}).action,'intangible-miss');assert.equal(resolveAttackIntent({target:{sawEmbedded:true},retreating:true}).action,'emergency-withdrawal');
 assert.equal(resolveAttackIntent({weapon:'flamethrower',retreating:true}).action,'flame-retreat');assert.equal(resolveAttackIntent({weapon:'ignitir'}),null);
});
test('explicit finisher request cannot bypass physical compatibility',()=>{
 const enemy={x:60,y:0,health:1,currentState:{animation:{model:{ref:'rtg-enemy-husk'}}},combatProfile:{anatomy:'machine',mass:'heavy'}};
 const game={enemies:[enemy],player:{x:0,y:0,onGround:true,facing:1},getActiveWeapon:()=>({id:'chainsaw'})};
 assert.equal(tryFinisher(game,enemy,'ddt'),false);assert(!game.combatFinisher);
});

test('generic execution cannot bypass a component creature defeat condition',async()=>{
 const previous=globalThis.window;globalThis.window={};const {default:Game}=await import('../../src/game/GameCore.js');if(previous===undefined)delete globalThis.window;else globalThis.window=previous;
 const game=Object.create(Game.prototype),enemy={creatureState:createCreatureState('demolisher'),health:1};
 game.executeEnemy(enemy,'front');assert(!enemy.dead);assert(!enemy.creatureState.neutralized);
});

test('Cait weighting increases selection frequency while retaining recent-use penalties',()=>{
 const pool=[{id:'solo'},{id:'team',companion:true}],weight=f=>f.companion?3:1;
 const count=history=>Array.from({length:1000},(_,i)=>selectVariedFinisher(pool,history,()=>(i+.5)/1000,weight)).filter(f=>f.companion).length;
 assert.equal(count([]),750);
 assert(count(['team'])<count([]));
 assert.equal(selectVariedFinisher([pool[0]],[],()=>.99,weight).id,'solo');
});
