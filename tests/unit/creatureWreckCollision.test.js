import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {hasCreatureWreckCollision,creatureWreckCollisionRects,maintainCreatureWreckSupport} from '../../src/creatures/CreatureWreckCollision.js';
const wreck=()=>{const e=new Creature('excavator',200,200);for(const id of ['digging-arm','drive','core']){e.creatureState.phase='recovery';e.contactComponents=e.componentRects().filter(r=>r.component===id);e.damage(100);}return e;};
test('Excavator wreck solidity follows the collapsed core, not the old boom-sized actor bounds',()=>{
 const e=wreck();assert(e.isDeadCollidable());const start=e.getCollisionZoneRects(['solid']);assert(start.length>0);assert(start.every(r=>r.component==='core'&&r.type==='solid'&&r.w<e.width));
 e.animationClock=1.8;const settled=e.getCollisionZoneRects(['solid']);assert(settled[0].y>start[0].y+3,'core collider follows chassis descent');assert.deepEqual(e.getCollisionZoneRects(['hurtbox','damage-player','solid-damage-player']),[]);
 assert.deepEqual(e.getCollisionZoneRects(),settled);const restored=new Creature('excavator',0,0,{saved:e.snapshot()});assert(restored.isDeadCollidable());assert.deepEqual(restored.getCollisionZoneRects(['solid']),settled);
});
test('live creatures, unsupported wrecks and intangible states never acquire corpse solids',()=>{
 for(const e of [{creatureId:'excavator',dead:false,creatureState:{neutralized:false,physical:true}},{creatureId:'scroller',dead:true,creatureState:{neutralized:true,physical:true}},{creatureId:'excavator',dead:true,creatureState:{neutralized:true,physical:false}}]){
  assert(!hasCreatureWreckCollision(e));assert.deepEqual(creatureWreckCollisionRects(e,['solid']),[]);
 }
 const e=new Creature('excavator',0,0);assert(!e.isDeadCollidable());assert.deepEqual(e.getCollisionZoneRects(['solid']),[]);
});

test('resting support bridges solver padding but never catches jumps or distant feet',()=>{
 const e={creatureId:'excavator',dead:true,creatureState:{neutralized:true,physical:true},getCollisionZoneRects:()=>[{x:100,y:200,w:80,h:30}]};
 for(const gap of [0,.25,.75,1.25,1.5]){const p={x:140,y:200-17-gap,width:24,height:34,vy:5,onGround:false};assert(maintainCreatureWreckSupport(e,p));assert(p.onGround);assert.equal(p.vy,0);}
 for(const p of [{x:140,y:181,width:24,height:34,vy:5},{x:80,y:182,width:24,height:34,vy:5},{x:140,y:182,width:24,height:34,vy:-100}])assert(!maintainCreatureWreckSupport(e,p));
});

test('Conduit wreck preserves seven articulated hull solids, excluding tool and rollers',()=>{
 const e=new Creature('conduit',300,300);
 for(const id of ['front-link','rear-link','control']){e.contactComponents=e.componentRects().filter(r=>r.component===id);e.damage(100);}
 assert(e.dead);assert(e.isDeadCollidable());e.animationClock=2;
 const rects=e.getCollisionZoneRects(['solid']),hulls=new Set(e.inspectionModel.joints.filter(j=>/^segment[0-6]$/.test(j.name)).map(j=>j.id));
 assert.equal(rects.length,7);assert(rects.every(r=>hulls.has(r.joint)&&r.type==='solid'&&r.w<e.width/3));
 assert.deepEqual(e.getCollisionZoneRects(['hurtbox']),[]);
 const restored=new Creature('conduit',0,0,{saved:e.snapshot()});restored.animationClock=2;
 assert.deepEqual(restored.getCollisionZoneRects(['solid']),rects);
});
