import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel,normalizeShip} from '../../src/shooter/shooterData.js';
import {aimPoint,AIM_DEPTHS} from '../../src/shooter/ShooterFlight.js';
import {flightAnchors,playerAttachment,cameraFlightOffset} from '../../src/shooter/ShooterFlightFX.js';
import {shipModel} from '../../src/shooter/ShipGeometry.js';
import {ShooterAudio} from '../../src/shooter/ShooterAudio.js';
test('engine exhaust anchors follow engine geometry and banked ship transforms',()=>{
 const ship=normalizeShip({engines:2});let a=flightAnchors(ship);assert.equal(a.engines.length,2);assert.ok(a.engines.every(p=>p[2]===-1.3));
 ship.model=structuredClone(shipModel(ship));const ids=new Set(ship.model.faces.filter(f=>f.material==='engine').flatMap(f=>f.vertices));for(const v of ship.model.vertices)if(ids.has(v.id))v.position[0]+=2;
 a=flightAnchors(ship);assert.ok(a.engines.every(p=>p[0]>1.5));
 const p=playerAttachment({x:1,y:2,bank:Math.PI/2},[1,0,-1]);assert.ok(Math.abs(p.x-1)<1e-9);assert.ok(Math.abs(p.y-1.35)<1e-9);assert.equal(p.z,-.65);
});
test('steering keeps twin pulses parallel to the sight line',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[]}));s.update(.1,{shoot:true});s.update(.2,{x:1,y:-.5});
 for(const shot of s.shots)for(const z of AIM_DEPTHS){const aim=aimPoint(s.player,z),t=(z-shot.z)/shot.vz;assert.ok(Math.abs(shot.x+shot.vx*t-aim.x-(shot.offsetX||0))<1e-9);assert.ok(Math.abs(shot.y+shot.vy*t-aim.y)<1e-9);}
 s.update(.2,{x:1});assert.ok(s.player.bank>.65);const offset=cameraFlightOffset(s);assert.ok(Math.abs(offset.x)<.3&&Math.abs(offset.y)<.2);
});
test('flight trails persist, damaged engines burn, and all FX remain bounded and reset',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[]}));s.update(.1);assert.ok(s.effects.some(f=>f.type==='contrail'));assert.ok(!s.effects.some(f=>f.type==='player-flame'));
 s.damagePlayer(30);for(let i=0;i<180;i++)s.update(1/60,{x:Math.sin(i/15)});
 assert.ok(s.effects.some(f=>f.type==='player-flame'&&f.z< -1));assert.ok(s.effects.length<=240);assert.ok(s.sounds.some(f=>f.kind==='burn'));
 assert.equal(new ShooterSimulation(s.level).effects.length,0);
});
test('engine loop uses shared SFX bus, responds to flight and stops on pause/retry',()=>{
 const nodes=[],bus={},node=()=>({connect(){},disconnect(){},gain:{value:1},pan:{value:0},playbackRate:{value:1}});
 const ctx={state:'running',currentTime:1,sampleRate:24000,createGain:node,createStereoPanner:node,createBuffer:()=>({copyToChannel(){}}),createBufferSource:()=>{const n={...node(),start(){},stop(){this.stopped=true;}};nodes.push(n);return n;}};
 const audio=new ShooterAudio({ctx,effectsBus:bus}),sim={sounds:[],status:'playing',player:{vx:0}};audio.flush(sim);assert.equal(nodes.length,1);assert.equal(nodes[0].loop,true);const initial=audio.engine.gain.gain.value;
 sim.player.vx=9;audio.flush(sim);assert.equal(nodes.length,1);assert.ok(audio.engine.gain.gain.value>initial);audio.stop();assert.equal(nodes[0].stopped,true);assert.equal(audio.engine,null);assert.equal(audio.voices.size,0);
 ctx.currentTime+=1;audio.flush(sim);assert.equal(nodes.length,2);sim.status='won';audio.flush(sim);assert.equal(nodes[1].stopped,true);
});
