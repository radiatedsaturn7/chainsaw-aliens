import test from 'node:test';import assert from 'node:assert/strict';
import {alertNearbyCreatures} from '../../src/creatures/CreatureAlert.js';
import {createCreatureState,drainCreatureEvents} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
const actor=(id,x)=>({x,y:100,creatureState:createCreatureState(id)});
test('call creates source-position investigation without player knowledge or new actors',()=>{
 const source=actor('broadcaster',100),target=actor('employee',220),enemies=[source,target];
 assert.equal(alertNearbyCreatures(source,enemies,400),1);assert.equal(enemies.length,2);assert.equal(target.disturbance,1);
 tickCreatureBehavior(target.creatureState,.1,{visible:false,distance:1000});const events=drainCreatureEvents(target.creatureState);
 assert.deepEqual(events.find(e=>e.type==='investigate').position,{x:100,y:100});assert(!events.some(e=>e.type==='attack-window'));
 source.x=400;assert.equal(target.creatureState.noisePosition.x,100);
 for(let i=0;i<40;i++)tickCreatureBehavior(target.creatureState,.1,{visible:false,distance:1000});assert.equal(target.creatureState.noiseMemory,0);
});
test('alerts reject cover, out-of-range, dead, neutralized and intangible listeners',()=>{
 const source=actor('broadcaster',0),near=actor('employee',100),far=actor('employee',500),dead={...actor('employee',100),dead:true},gone=actor('employee',100),echo=actor('residual',100);gone.creatureState.neutralized=true;
 assert.equal(alertNearbyCreatures(source,[near,far,dead,gone,echo],400,{clipCreatureBeam:(a,b)=>({x:b.x-10,y:b.y})}),0);
 assert.equal(alertNearbyCreatures(source,[near,far,dead,gone,echo],400),1);assert.equal(near.creatureState.noiseMemory,3);
 for(const range of [0,-1,NaN,Infinity])assert.equal(alertNearbyCreatures(source,[near],range),0);
 source.dead=true;assert.equal(alertNearbyCreatures(source,[near],400),0);
});
test('dormant listeners activate then investigate the caller',()=>{
 const source=actor('watcher',0),target=actor('display',100);alertNearbyCreatures(source,[target],400);
 tickCreatureBehavior(target.creatureState,.1,{visible:false,disturbed:target.disturbance>0,distance:900});assert.equal(target.creatureState.phase,'activation');
 for(let i=0;i<8;i++)tickCreatureBehavior(target.creatureState,.1,{visible:false,distance:900});
 assert(drainCreatureEvents(target.creatureState).some(e=>e.type==='investigate'));
});

test('a solid room divider blocks calls until its passage opens',async()=>{
 const {clipCreatureBeam}=await import('../../src/creatures/CreatureBeam.js');
 const source=actor('broadcaster',100),target=actor('employee',220);let open=false;
 const world={tileSize:32,isEnemySolid:(x,y)=>x===5&&!(open&&y===3)};
 const context={clipCreatureBeam:(a,b)=>clipCreatureBeam(world,null,a,b)};
 assert.equal(alertNearbyCreatures(source,[target],400,context),0);assert.equal(target.creatureState.noiseMemory,undefined);
 open=true;assert.equal(alertNearbyCreatures(source,[target],400,context),1);assert.equal(target.creatureState.noiseMemory,3);
});
