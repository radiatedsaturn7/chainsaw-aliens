import test from 'node:test';import assert from 'node:assert/strict';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {sampleAnimation,jointMatrices,skinVertices} from '../../src/model3d/ModelRig.js';
import {creatureIdleVariation,tickCreatureIdleVariation} from '../../src/creatures/CreatureIdleVariation.js';
const physical=Object.values(CREATURE_CATALOG).filter(d=>d.physical).map(d=>d.id);
for(const id of physical)test(id+' has a distinct idle gesture with matching endpoints and planted supports',()=>{
 const e=new Creature(id,0,0),m=e.inspectionModel;
 let changed=false;
 for(const time of [0,.5,1,1.5,2]){
  const a=sampleAnimation(m,'idle',time,{loop:false}),b=sampleAnimation(m,'alternate-idle',time,{loop:false}),ma=jointMatrices(m,a),mb=jointMatrices(m,b);
  for(const j of m.joints){
   const delta=Math.max(...ma.get(j.id).elements.map((v,i)=>Math.abs(v-mb.get(j.id).elements[i])));
   if(time===0||time===2)assert(delta<1e-6,id+' endpoint '+j.name);
   else if(delta>1e-4)changed=true;
   if(/^(wheel|sole|strut|leg|pad|socket|link)/.test(j.name))assert(delta<1e-6,id+' support '+j.name);
  }
  if(time===1){const min=p=>Math.min(...skinVertices(m,p).map(v=>v.position[1]));assert(min(b)>=min(a)-.005,id+' floor');}
 }
 assert(changed,id+' distinct');
});
test('runtime uses alternate idle after calm time and interrupts for attacks, movement and dormancy',()=>{
 const e=new Creature('employee',0,0),p={x:1000,y:0};
 for(let i=0;i<390;i++)e.update(1/60,p,{canSeePlayer:()=>false});
 assert.equal(e.getModelSceneVisual().model.clip,'alternate-idle');assert(Math.abs(e.getModelSceneVisual().time-.5)<1e-6);
 e.moving=true;tickCreatureIdleVariation(e,1/60);assert.equal(e.idleVariationTime,0);assert.equal(creatureIdleVariation(e,'locomotion'),null);
 for(const phase of ['dormant','anticipation','active','recovery','stagger']){e.moving=false;e.idleVariationTime=7;e.creatureState.phase=phase;assert.equal(creatureIdleVariation(e,'idle'),null);}
 e.creatureState.phase='idle';e.creatureState.attack='spin';assert.equal(creatureIdleVariation(e,'idle'),null);
});
test('manifestations and interrupted pivots do not acquire idle gestures',()=>{
 for(const id of ['residual','unfinished']){const e=new Creature(id,0,0);e.idleVariationTime=7;assert.equal(creatureIdleVariation(e,'idle'),null);}
 const e=new Creature('extinguisher',300,200);e.facing=1;e.idleVariationTime=7;e.update(1/60,{x:100,y:200},{canSeePlayer:()=>true,creaturePositionClear:()=>false});assert.equal(e.idleVariationTime,0);assert.equal(e.getModelSceneVisual().model.clip,'idle');
});
test('damaged, heated or recoiling creatures do not perform calm idle gestures',()=>{
 const e=new Creature('excavator',0,0);e.idleVariationTime=7;
 e.creatureState.components['digging-arm'].failed=true;assert.equal(creatureIdleVariation(e,'idle'),null);
 e.creatureState.components['digging-arm'].failed=false;e.creatureState.components['digging-arm'].heat=.2;assert.equal(creatureIdleVariation(e,'idle'),null);
 e.creatureState.components['digging-arm'].heat=0;e.hurtTimer=.1;assert.equal(creatureIdleVariation(e,'idle'),null);
 tickCreatureIdleVariation(e,1/60);assert.equal(e.idleVariationTime,0);
});
test('ceiling Watcher cannot follow an unseen silent player, but investigates the last heard position',()=>{
 const e=new Creature('watcher',300,200,{ceilingPath:{minX:200,maxX:500,y:100}}),p={x:450,y:200};
 const origin=e.x;for(let i=0;i<390;i++)e.update(1/60,p,{canSeePlayer:()=>false});assert.equal(e.x,origin);assert.equal(e.getModelSceneVisual().model.clip,'alternate-idle');
 p.revving=true;e.update(1/60,p,{canSeePlayer:()=>false});assert(e.x>origin);const heard=e.creatureState.noisePosition.x;
 p.revving=false;p.x=150;const previous=e.x;e.update(1/60,p,{canSeePlayer:()=>false});assert(e.x>previous);assert.equal(e.creatureState.noisePosition.x,heard);
});
