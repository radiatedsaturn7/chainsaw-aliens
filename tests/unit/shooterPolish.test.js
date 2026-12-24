import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterSimulation,weakSpot} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel,ACTORS} from '../../src/shooter/shooterData.js';
import {ShooterAudio,shooterSoundSamples} from '../../src/shooter/ShooterAudio.js';
import {drawShooterEffects} from '../../src/shooter/ShooterEffectsRenderer.js';

test('enemy flybys stay alive past player depth and only despawn behind the camera',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[{time:0,x:4,actorRef:'Vespid Scout'}]}));s.update(.01);const e=s.entities[0];e.z=1.1;e.actor.movement='straight';s.update(.02);assert.equal(s.entities[0],e);assert.ok(e.z<1);assert.equal(s.wrecks.length,0);e.z=-23.9;s.update(.02);assert.equal(s.entities.length,0);
});
test('collision destroys the passing ship visibly rather than deleting it',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Vespid Scout'}]}));s.update(.01);const e=s.entities[0];e.actor.movement='straight';e.z=1.1;s.update(.02);assert.equal(s.entities.length,0);assert.equal(s.wrecks.length,1);assert.equal(s.score,0);assert.equal(s.player.health,75);
});
test('all flight patterns, route offsets and boss weak spots stay reachable',()=>{
 for(const actor of ACTORS.filter(a=>a.shooter.surface==='air'))for(const route of [[],[{time:0,x:12,y:7,z:110},{time:5,x:-12,y:-7,z:20}]]){const s=new ShooterSimulation(normalizeLevel({events:[{time:0,x:6,y:4,actorRef:actor.name,route}]}));
 for(let i=0;i<200;i++){s.update(1/60);for(const e of s.entities){if(e.rearEntry&&!e.entryComplete)continue;assert.ok(Math.abs(e.x)<=4.8);assert.ok(Math.abs(e.y)<=2.8);const spot=weakSpot(e);if(spot){assert.ok(Math.abs(spot.x)<=6);assert.ok(Math.abs(spot.y)<=4);}}}
 }
});
test('completion waits for the last visible flyby',()=>{
 const s=new ShooterSimulation(normalizeLevel({duration:10,events:[{time:0,x:4}]}));s.update(.01);s.timeline=10;s.update(.01);assert.equal(s.status,'playing');s.entities[0].z=-25;s.update(.01);assert.equal(s.status,'won');
});
test('projected laser traces never invent a vertical tail',()=>{
 const lines=[],ctx={save(){},restore(){},closePath(){},fill(){},beginPath(){},moveTo(x,y){lines.push(['from',x,y]);},lineTo(x,y){lines.push(['to',x,y]);},stroke(){}};
 const sim={shots:[{x:1,y:2,z:20,vx:0,vy:0,vz:240,enemy:false}],effects:[],entities:[],muzzleFlash:0};drawShooterEffects(ctx,sim,p=>({x:p.x,y:p.y,visible:true,scale:1}));assert.deepEqual(lines.slice(0,2),[['from',1,2],['to',1,2]]);
});
test('synthesized sounds contain finite audible samples with bounded peaks',()=>{
 for(const kind of ['fire','hit','shield','explosion','bomb','hurt','flyby','burn','capsule','upgrade','laser','double','ripple','plasma','cyclone']){const samples=shooterSoundSamples(kind,24000);assert.ok(samples.every(Number.isFinite));assert.ok(samples.some(v=>Math.abs(v)>.05));assert.ok(samples.every(v=>Math.abs(v)<=1));assert.equal(samples[0],0);assert.ok(Math.abs(samples.at(-1))<.001);}
});
test('sound playback uses SFX bus, drains events, limits repeats and stops voices',()=>{
 const sources=[],connections=[],node=()=>({connect(target){connections.push(target);},disconnect(){},gain:{value:1},pan:{value:0}}),bus={};
 const ctx={state:'running',sampleRate:24000,currentTime:1,createBuffer:()=>({copyToChannel(){}}),createBufferSource:()=>{const n={...node(),start(){this.started=true;},stop(){this.stopped=true;}};sources.push(n);return n;},createGain:node,createStereoPanner:node};
 const audio=new ShooterAudio({ctx,effectsBus:bus});const sim={sounds:[{kind:'fire'},{kind:'fire'},{kind:'explosion',x:3}]};audio.flush(sim);assert.equal(sim.sounds.length,0);assert.equal(sources.length,2);assert.ok(sources.every(s=>s.started));assert.ok(connections.includes(bus));audio.stop();assert.ok(sources.every(s=>s.stopped));assert.equal(audio.voices.size,0);
});
