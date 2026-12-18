import test from 'node:test';import assert from 'node:assert/strict';
import {archiveCreatureProgress,enterCreatureProgress,captureCreatureProgress,restoreCreatureProgress} from '../../src/creatures/CreatureProgress.js';
import {createCreatureState,applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
const key='creature-prototype:employee:100,200';
const fixture=()=>({world:{data:{creatureProgressScope:'hospital'}},creatureEncounterStates:new Map()});
function damaged(){const s=createCreatureState('employee');applyCreatureHit(s,{weapon:'chainsaw',componentId:'wheels',power:100});return s;}
test('encounter component damage survives area changes and remains isolated by scope',()=>{
 const g=fixture();g.creatureEncounterStates.set(key,damaged());archiveCreatureProgress(g);g.world.data={creatureProgressScope:'office'};enterCreatureProgress(g);assert.equal(g.creatureEncounterStates.size,0);
 g.creatureEncounterStates.set(key,createCreatureState('employee'));archiveCreatureProgress(g);g.world.data={creatureProgressScope:'hospital'};enterCreatureProgress(g);assert(g.creatureEncounterStates.get(key).components.wheels.failed);
});
test('campaign snapshot round-trip retains damage without half-finished attacks or shared references',()=>{
 const g=fixture(),s=damaged();s.phase='active';s.attack='discharge';s.restrained=true;g.creatureEncounterStates.set(key,s);const snapshot=captureCreatureProgress(g),loaded=fixture();restoreCreatureProgress(loaded,JSON.parse(JSON.stringify(snapshot)));
 const state=loaded.creatureEncounterStates.get(key);assert(state.components.wheels.failed);assert.notEqual(state.phase,'active');assert(!state.restrained);state.components.wheels.health=2;assert.equal(g.creatureEncounterStates.get(key).components.wheels.health,0);
});
test('fresh labs without a scope never leak damage into campaign saves',()=>{
 const g=fixture();delete g.world.data.creatureProgressScope;g.creatureEncounterStates.set(key,damaged());assert.deepEqual(captureCreatureProgress(g).scopes,[]);enterCreatureProgress(g);assert.equal(g.creatureEncounterStates.size,0);
});
test('legacy and corrupt snapshots fail closed and slot replacement clears previous encounters',()=>{
 const g=fixture();g.creatureEncounterStates.set(key,damaged());const valid=captureCreatureProgress(g);restoreCreatureProgress(g,{version:1,scopes:[['hospital',[[key,{version:999}],['wrong-key',damaged()],null]] ]});assert.equal(g.creatureEncounterStates.size,0);
 restoreCreatureProgress(g,valid);assert.equal(g.creatureEncounterStates.size,1);restoreCreatureProgress(g,undefined);assert.equal(g.creatureEncounterStates.size,0);assert.equal(g.creatureProgress.size,0);
});

test('destroyed barriers restore only their authored tiles, preserving replaced terrain',()=>{
 const g=fixture();g.world.data.creatureLab={structures:[{id:'wall',health:0,destroyed:true,tiles:[{x:1,y:1,tile:'#'},{x:2,y:1,tile:'#'}]}]};const snapshot=captureCreatureProgress(g);
 const loaded=fixture(),tiles=new Map([['1,1','#'],['2,1','M']]);loaded.world.width=5;loaded.world.height=5;loaded.world.getTile=(x,y)=>tiles.get(x+','+y);loaded.world.setTile=(x,y,c)=>tiles.set(x+','+y,c);loaded.world.data.creatureLab={structures:[{id:'wall',health:1,destroyed:false,tiles:[{x:1,y:1,tile:'#'},{x:2,y:1,tile:'#'}]}]};
 restoreCreatureProgress(loaded,snapshot);assert.equal(tiles.get('1,1'),'.');assert.equal(tiles.get('2,1'),'M');assert(loaded.world.data.creatureLab.structures[0].destroyed);
});

test('archiving refreshes disabled placement from the live actor after its fall',()=>{
 const g=fixture(),state=damaged();state.placement={x:100,y:200,facing:1};g.creatureEncounterStates.set(key,state);
 g.enemies=[{creatureProgressScope:'hospital',creatureEncounterKey:key,snapshot:()=>({...state,placement:{x:140,y:640,facing:-1}})},{snapshot:()=>{throw Error('Unrelated actor must not be archived');}}];
 const snapshot=captureCreatureProgress(g),loaded=fixture();restoreCreatureProgress(loaded,JSON.parse(JSON.stringify(snapshot)));
 assert.deepEqual(loaded.creatureEncounterStates.get(key).placement,{x:140,y:640,facing:-1});
});
test('saved placements reject invalid coordinates and do not relocate active creatures',()=>{
 for(const placement of [{x:NaN,y:10},{x:Infinity,y:10},{x:10,y:1e20}]){const g=fixture();g.creatureEncounterStates.set(key,{...damaged(),placement});const loaded=fixture();restoreCreatureProgress(loaded,captureCreatureProgress(g));assert.equal(loaded.creatureEncounterStates.get(key).placement,undefined);}
 const g=fixture();g.creatureEncounterStates.set(key,{...createCreatureState('employee'),placement:{x:10,y:20,facing:-1}});const loaded=fixture();restoreCreatureProgress(loaded,captureCreatureProgress(g));assert.equal(loaded.creatureEncounterStates.get(key).placement,undefined);
});

test('outgoing actors cannot overwrite the new area during successive loads',()=>{
 const g=fixture();g.enemies=[{creatureProgressScope:'office',creatureEncounterKey:key,snapshot:()=>damaged()}];g.creatureEncounterStates.set(key,createCreatureState('employee'));archiveCreatureProgress(g);assert(!g.creatureProgress.get('hospital').get(key).components.wheels.failed);
});
