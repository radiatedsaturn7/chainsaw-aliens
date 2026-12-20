import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel,normalizeShooterActor} from '../../src/shooter/shooterData.js';
import {enemyScale,enemyHitRadius} from '../../src/shooter/EnemyHandling.js';
const tick=(s,n)=>{for(let i=0;i<n;i++)s.update(1/60);};
const spawn=(actorRef='Vespid Scout',route=[])=>new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef,route}]}));
test('larger enemies have matching laser hit areas and slower approach',()=>{
 const s=spawn();s.update(1/60);const e=s.entities[0];e.actor.movement='straight';
 assert.equal(enemyScale(e.actor),1.05);assert.ok(enemyHitRadius(e.actor)>1.3);
 const z=e.z;tick(s,60);assert.ok(Math.abs(z-e.z-24*.65)<1e-8);
 e.x=e.baseX=1.2;e.z=25;s.update(.2,{shoot:true});assert.ok(e.health<e.actor.health);
});
test('front, rear and authored entries hold still and delay fire before resuming once',()=>{
 const route=[{time:0,x:0,y:0,z:-10},{time:2,x:2,y:1,z:60},{time:5,x:0,y:0,z:20}];
 for(const [actor,r] of [['Vespid Scout',[]],['Vespid Striker',[]],['Vespid Scout',route]]){
 const s=spawn(actor,r);s.player.health=10000;s.update(1/60);const e=s.entities[0];
 for(let i=0;i<1200&&!e.hasAimed;i++){assert.equal(s.shots.filter(p=>p.enemy).length,0);tick(s,1);}
 assert.equal(e.hasAimed,true);assert.ok(e.z>8&&e.z<=40);
 const pos=[e.x,e.y,e.z],age=e.flightAge;tick(s,90);
 assert.deepEqual([e.x,e.y,e.z],pos);assert.equal(e.flightAge,age);assert.equal(s.shots.length,0);
 tick(s,12);assert.ok(s.shots.some(p=>p.enemy));assert.deepEqual([e.x,e.y,e.z],pos);
 tick(s,50);assert.ok(e.flightAge>age);assert.equal(e.aimRemaining,0);
 tick(s,20);assert.equal(e.aimRemaining,0);
 }
});
test('handling settings preserve authored overrides including zero pause and delay',()=>{
 const actor=normalizeShooterActor({size:1.3,flightSpeed:1,aimPause:0,fireDelay:0});
 assert.deepEqual(normalizeShooterActor(JSON.parse(JSON.stringify(actor))),actor);
 const s=spawn();s.update(.01);const e=s.entities[0];Object.assign(e.actor,actor);e.z=39;s.update(1/60);
 assert.equal(e.aimRemaining,0);assert.ok(s.shots.some(p=>p.enemy));
 assert.equal(enemyScale({boss:true,size:1}),1.8);
});

test('rear flybys stay outside the flight box, cannot hurt or fire, then become reachable',()=>{
 const route=[{time:0,x:0,y:0,z:-12},{time:2,x:0,y:0,z:60},{time:5,x:0,y:0,z:20}];
 for(const [name,r] of [['Vespid Striker',[]],['Vespid Scout',route]])for(const px of [-6,0,6]){
 const s=spawn(name,r);s.player.x=px;s.update(1/60);const e=s.entities[0];let sawBehind=false,sawCombat=false;
 for(let i=0;i<900&&!e.hasAimed;i++){
 if(e.z<=20){sawBehind=true;assert.ok(Math.abs(e.x)>10);assert.ok(Math.abs(e.x)-enemyHitRadius(e.actor)>6);}
 if(e.entryComplete){sawCombat=true;assert.ok(Math.abs(e.x)<=4.8);}
 assert.equal(s.player.health,100);assert.equal(s.shots.length,0);tick(s,1);
 }
 assert.ok(sawBehind&&sawCombat&&e.hasAimed);assert.ok(e.fire>1.5);
 }
});
test('a nearer enemy receives a laser before a later intersection with an earlier spawned shield',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Vespid Sentinel'},{time:0,actorRef:'Vespid Scout'}]}));s.update(.01);
 const [far,near]=s.entities;for(const e of s.entities){e.actor.movement='straight';e.aimRemaining=10;e.x=e.y=0;}
 far.z=25;near.z=20;s.shots=[{x:0,y:0,z:18,vz:600,damage:12}];s.update(1/60);
 assert.equal(near.health,18);assert.equal(far.health,24);
});
test('laser catches an enemy that crosses its depth between frames',()=>{
 const s=spawn();s.update(.01);const e=s.entities[0];e.actor.movement='straight';e.actor.flightSpeed=2;e.z=20.2;e.x=e.baseX=e.y=e.baseY=0;e.hasAimed=true;
 s.shots=[{x:0,y:0,z:20,vz:240,damage:12}];s.update(1/60);assert.equal(e.health,18);
});
test('open pink weak spots accept aimed lasers, closed blue spots block them',()=>{
 for(const age of [.2,1.5]){
 const s=spawn('Vespid Sentinel');s.update(.01);const e=s.entities[0];e.age=age;e.z=30;e.x=e.baseX=0;e.y=e.baseY=0;e.aimRemaining=10;
 tick(s,20); // Fire from the player, not a direct damage call.
 for(let i=0;i<20;i++)s.update(1/60,{shoot:true});
 if(age<1)assert.equal(e.health,24);else assert.ok(e.dead||e.health<24);
 }
});
