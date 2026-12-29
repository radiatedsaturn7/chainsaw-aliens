import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLevel,normalizeShooterActor,sampleLevel,resolveShooterAssets,SHIPS} from '../../src/shooter/shooterData.js';
import {ShooterSimulation,weakSpot} from '../../src/shooter/ShooterSimulation.js';
import {firePlayer} from '../../src/shooter/ShooterPowerups.js';
import {SURFACE_MOUNTS,placeSurfaceEnemy,surfaceRoll} from '../../src/shooter/SurfaceEnemies.js';
import {shotAppearance,shotRadiusAtDepth} from '../../src/shooter/ShotAppearance.js';
import {shooterSoundSamples} from '../../src/shooter/ShooterAudio.js';
const surfaceSim=surface=>new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Bastion Turret',surface,red:true}]}));
test('surface mounting survives actor/event serialization, inheritance and overrides',()=>{
 assert.equal(normalizeShooterActor({surface:'bad'}).surface,'air');
 for(const surface of SURFACE_MOUNTS){const s=surfaceSim(surface);s.update(.01);assert.equal(s.entities[0].surface,surface);assert.equal(normalizeLevel(JSON.parse(JSON.stringify(s.level))).events[0].surface,surface);assert.equal(normalizeShooterActor(JSON.parse(JSON.stringify({surface}))).surface,surface);}
 const s=surfaceSim(null);s.update(.01);assert.equal(s.entities[0].actor.surface,'ground');assert.ok(s.entities[0].y>5);
 assert.ok(SHIPS.find(s=>s.name==='Bastion Turret').model.vertices.length>40);
 const a=resolveShooterAssets(sampleLevel());assert.equal(sampleLevel().events.filter(e=>a.actors[e.actorRef]?.boss).length,1);
});
for(const surface of SURFACE_MOUNTS.slice(1))test(`${surface} turret remains mounted, fires after warning time, is shootable and drops reachable capsules`,()=>{
 const s=surfaceSim(surface);s.update(.01);const e=s.entities[0],start={x:e.x,y:e.y,z:e.z};
 for(let i=0;i<60;i++)s.update(1/60);
 assert.equal(e.x,start.x);assert.equal(e.y,start.y);assert.ok(Math.abs(e.z-(start.z-24))<1e-7);assert.equal(s.shots.length,0);
 for(let i=0;i<90;i++)s.update(1/60);assert.ok(s.shots.some(p=>p.enemy));
 e.z=30;s.shots=[];s.player.x=Math.max(-6,Math.min(6,e.x));s.player.y=Math.max(-4,Math.min(4,e.y));
 s.player.aimX=(e.x-s.player.x)/(e.z-1);s.player.aimY=(e.y-s.player.y)/(e.z-1);
 assert.ok(Math.abs(s.player.aimX)<=.075&&Math.abs(s.player.aimY)<=.06);
 firePlayer(s);for(const p of s.shots)p.aimLinked=false;s.update(.2);assert.ok(e.health<e.actor.health);
 s.hit(e,1000);assert.ok(s.effects.some(f=>f.type==='explosion'));assert.equal(s.wrecks.length,0);assert.equal(s.mounts.length,1);
 const capsule=s.entities.find(e=>e.type==='powerup');assert.ok(Math.abs(capsule.x)<=4.8&&Math.abs(capsule.y)<=2.8);
 s.update(.01);assert.equal(s.mounts.length,1);assert.ok(Number.isFinite(surfaceRoll(e)));
});
test('mounted enemies ignore authored flyby routes and aim pauses and never collide with player',()=>{
 const s=surfaceSim('left-wall');s.update(.01);const e=s.entities[0];e.route=[{time:0,x:0,y:0,z:-10},{time:5,x:0,y:0,z:60}];e.aimRemaining=8;e.z=1;s.update(.1);assert.ok(e.z<0);assert.ok(e.x< -6);assert.equal(s.player.health,100);assert.equal(e.rearEntry,false);
});
test('primary families have distinct silhouettes, orange pulses, expanding ripple hit volumes and distinct sounds',()=>{
 const kinds=['pulse','double','beam','ripple','energy','cyclone'];assert.equal(new Set(kinds.map(kind=>shotAppearance({kind}).shape)).size,6);
 const s=new ShooterSimulation(normalizeLevel({events:[]}));firePlayer(s);assert.equal(s.shots.length,2);assert.deepEqual(s.shots.map(s=>s.offsetX),[-.22,.22]);assert.equal(shotAppearance(s.shots[0]).color,0xff8b24);
 assert.ok(shotRadiusAtDepth({kind:'ripple'},70)>shotRadiusAtDepth({kind:'ripple'},10));assert.ok(shotRadiusAtDepth({kind:'ripple'},140)<=2.4);
 s.power.mode='double';s.power.double=2;s.shots=[];firePlayer(s);assert.equal(s.shots.length,4);assert.ok(s.shots.some(p=>p.spreadX<0)&&s.shots.some(p=>p.spreadX>0));
 assert.equal(new Set(['fire','double','laser','ripple','plasma','cyclone'].map(k=>JSON.stringify([...shooterSoundSamples(k,8000)].slice(0,80)))).size,6);
});

test('mounted boss holds its platform in the arena and rotates weak spots along the wall',()=>{
 const level=normalizeLevel({events:[{time:0,actorRef:'Obsidian Warden',surface:'left-wall'}]}),s=new ShooterSimulation(level);s.player.health=100000;
 for(let i=0;i<400;i++)s.update(1/60);
 const e=s.entities[0];assert.equal(e.z,36);assert.equal(s.mounts[0].z,36);
 for(const health of [650,400,150]){e.health=health;const spot=weakSpot(e);assert.ok(Math.abs(spot.x-e.x)<1e-8);assert.ok(Math.abs(spot.y)<=2.5);}
});
