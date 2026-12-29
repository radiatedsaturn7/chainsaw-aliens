import test from 'node:test';
import assert from 'node:assert/strict';
import {updatePlayerFlight,aimPoint,AIM_DEPTHS} from '../../src/shooter/ShooterFlight.js';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel,resolveShooterAssets,normalizeShooterWeapon} from '../../src/shooter/shooterData.js';
const player=()=>({x:0,y:0});
const advance=(p,seconds,input,rate=60)=>{for(let i=0;i<Math.round(seconds*rate);i++)updatePlayerFlight(p,input,3,1/rate);};
test('flight accelerates quickly, coasts on release and reverses without snapping',()=>{
 const p=player();advance(p,.5,{x:1});assert.ok(p.x>3);assert.ok(p.vx>8);assert.ok(p.bank>.4);assert.ok(p.yaw<0);
 const x=p.x,v=p.vx;updatePlayerFlight(p,{},3,1/60);assert.ok(p.x>x);assert.ok(p.vx>0&&p.vx<v);
 updatePlayerFlight(p,{x:-1},3,1/60);assert.ok(p.vx>0);advance(p,.2,{x:-1});assert.ok(p.vx<0);
 advance(p,1,{});assert.ok(Math.abs(p.vx)<.05);assert.ok(Math.abs(p.bank)<.02);
});
test('diagonal movement has no speed boost, boundaries cancel velocity, and frame rates agree',()=>{
 const diagonal=player();advance(diagonal,.5,{x:1,y:1});assert.ok(Math.hypot(diagonal.vx,diagonal.vy)<=9.001);
 const edge=player();advance(edge,2,{x:1});assert.equal(edge.x,6);assert.equal(edge.vx,0);
 const states=[30,60,120].map(rate=>{const p=player();advance(p,.4,{x:1,y:-.4},rate);advance(p,.2,{},rate);return p;});
 for(const p of states)assert.ok(Math.abs(p.x-states[1].x)<.15);
});
test('twin pulses preserve their offsets from the firing ray, and the default laser is faster',()=>{
 const level=normalizeLevel({events:[]}),s=new ShooterSimulation(level);s.update(.2,{x:1,y:-1});s.update(1/60,{x:1,y:-1,shoot:true});const shot=s.shots[0];assert.equal(shot.vz,240);
 for(const z of AIM_DEPTHS){const point=aimPoint(s.player,z),travel=(z-shot.z)/shot.vz;assert.ok(Math.abs(point.x+(shot.offsetX||0)-(shot.x+shot.vx*travel))<1e-10);assert.ok(Math.abs(point.y-(shot.y+shot.vy*travel))<1e-10);}
 assert.equal(resolveShooterAssets(normalizeLevel({events:[{type:'enemy'}]})).weapons['Enemy Pulse'].speed,24);
 assert.equal(normalizeShooterWeapon({speed:120}).speed,120);
});
test('fast angled lasers use the swept intersection instead of missing between frames',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[],speed:5}));s.entities.push({type:'asteroid',x:1,y:0,z:5,age:0,health:40});s.shots.push({x:0,y:0,z:0,vx:120,vy:0,vz:600,damage:50,enemy:false});s.update(1/60);assert.equal(s.entities.length,0);assert.equal(s.shots.length,0);
});
