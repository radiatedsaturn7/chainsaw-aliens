import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterSimulation,weakSpot} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel} from '../../src/shooter/shooterData.js';
import {computeGunSight} from '../../src/shooter/ShooterTargeting.js';
const setup=()=>new ShooterSimulation(normalizeLevel({events:[]}));
const enemy=(x=0,z=40)=>({type:'enemy',actor:{size:1.05},x,y:0,z,health:100,age:0,sightVelocity:{x:0,y:0,z:0}});
test('one ranged pipper lines up with stationary near and far targets without mutating weapons',()=>{
 for(const z of [12,40,110]){const s=setup();s.entities=[enemy(0,z)];const before=JSON.stringify(s);const a=computeGunSight(s,weakSpot);assert.equal(a.aligned,true);assert.equal(a.point.z,z);assert.equal(a.point.x,0);assert.equal(JSON.stringify(s),before);}
});
test('moving target pipper supplies lead and agrees with future projectile intersection',()=>{
 const s=setup(),e=enemy(0,70);e.sightVelocity={x:5,y:-2,z:-12};s.entities=[e];
 let a=computeGunSight(s,weakSpot);assert.ok(a.point.x<0&&a.point.y>0);
 s.player.aimX=5*a.time/(a.depth-1);s.player.aimY=-2*a.time/(a.depth-1);
 a=computeGunSight(s,weakSpot);assert.ok(Math.abs(a.point.x)<1e-9&&Math.abs(a.point.y)<1e-9);assert.equal(a.aligned,true);
});
test('tracking excludes rear arrivals, dead targets and targets outside gun range',()=>{
 const s=setup();for(const props of [{dead:true},{z:-5},{rearEntry:true,entryComplete:false},{z:160},{x:30},{sightVelocity:{x:0,y:0,z:300}}]){s.entities=[Object.assign(enemy(),props)];assert.equal(computeGunSight(s,weakSpot),null);}
 s.entities=[enemy()];s.gunSight=computeGunSight(s,weakSpot);s.entities=[];s.update(.01);assert.equal(s.gunSight,null);
});
test('boss pipper targets its active weak spot and never confirms closed armor',()=>{
 const s=setup(),e=enemy();e.actor={boss:true,weakSpot:true,health:300,weakCycle:4,weakOpen:2};e.health=300;e.age=0;s.player.x=-2.5;s.entities=[e];
 let a=computeGunSight(s,weakSpot);assert.equal(a.target.x,-2.5);assert.equal(a.aligned,false);
 e.age=3;a=computeGunSight(s,weakSpot);assert.equal(a.aligned,true);
 e.health=190;s.player.x=0;a=computeGunSight(s,weakSpot);assert.equal(a.target.x,2.5);assert.equal(a.aligned,false);
});
test('twin stream offsets are included in narrow weak spot hit cues',()=>{
 const s=setup();s.power.mode='double';s.power.double=1;s.ship.upgrades.double='double';s.entities=[enemy()];
 const spot=e=>({...e,radius:.2,open:true});assert.equal(computeGunSight(s,spot).aligned,false);
 s.player.x=.5;assert.equal(computeGunSight(s,spot).aligned,true);
});
test('nearer armor suppresses the predicted-hit cue for a tracked target behind it',()=>{
 const s=setup(),far=enemy(0,60),near=enemy(0,20);s.entities=[far,near];s.gunSight={entity:far};
 assert.equal(computeGunSight(s,weakSpot).entity,far);assert.equal(computeGunSight(s,weakSpot).aligned,false);
 s.power.mode='laser';s.power.laser=1;s.ship.upgrades.laser='thin';assert.equal(computeGunSight(s,weakSpot).aligned,true);
 near.actor={...near.actor,weakSpot:true,weakCycle:4,weakOpen:2};assert.equal(computeGunSight(s,weakSpot).aligned,false);
});
test('a confirmed stationary pulse solution produces actual damage',()=>{
 const s=setup(),e=enemy(0,35);Object.assign(e,{baseX:0,baseY:0,flightAge:0,hasAimed:true,aimRemaining:10,fire:10});s.entities=[e];
 assert.equal(computeGunSight(s,weakSpot).aligned,true);s.update(.2,{shoot:true});assert.ok(e.health<100);
});
