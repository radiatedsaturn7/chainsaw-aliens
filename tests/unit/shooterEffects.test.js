import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel} from '../../src/shooter/shooterData.js';
import {emitEffect,updateEffects} from '../../src/shooter/ShooterEffects.js';
const simulation=(actorRef='Vespid Scout')=>{const s=new ShooterSimulation(normalizeLevel({events:[{id:'one',time:0,actorRef,x:-2},{id:'two',time:0,actorRef,x:2}]}));s.update(.01);return s;};
test('firing produces a short muzzle flash; hits show real damage while shields report blocks',()=>{
 const s=simulation();s.update(.01,{shoot:true});assert.ok(s.muzzleFlash>0);const e=s.entities[0];assert.equal(s.hit(e,12),true);assert.equal(e.health,18);assert.ok(e.hitFlash>0);assert.ok(e.damageVisible>0);assert.equal(s.effects.at(-1).damage,12);assert.ok(s.hitConfirm>0);
 const boss=simulation('Obsidian Warden'),b=boss.entities[0],health=b.health;assert.equal(boss.hit(b,1000),false);assert.equal(b.health,health);assert.equal(boss.effects.at(-1).type,'shield');assert.equal(boss.hitConfirm,0);
 updateEffects(s,.3);assert.equal(s.muzzleFlash,0);assert.equal(e.hitFlash,0);assert.equal(s.hitConfirm,0);
});
test('each destroyed ship falls and spins independently, stops combat and awards score once',()=>{
 const s=simulation(),[a,b]=s.entities;s.hit(a,100);s.hit(b,100);assert.equal(s.wrecks.length,2);assert.equal(s.score,200);assert.notEqual(s.wrecks[0].spin,s.wrecks[1].spin);assert.equal(s.hit(a,100),false);assert.equal(s.score,200);
 const y=s.wrecks[0].y,z=s.wrecks[0].z;s.update(.2);assert.equal(s.entities.length,0);assert.ok(s.wrecks[0].y>y);assert.ok(s.wrecks[0].z<z);assert.ok(s.wrecks[0].deathAge>0);assert.equal(s.shots.length,0);assert.ok(s.effects.some(f=>f.type==='smoke'));
 for(let i=0;i<90;i++)s.update(1/60);assert.equal(s.wrecks.length,0);assert.ok(s.effects.some(f=>f.type==='explosion'));for(let i=0;i<90;i++)s.update(1/60);assert.equal(s.effects.filter(f=>!['contrail','player-flame'].includes(f.type)).length,0);
});
test('visual effect storage is bounded and retry starts clean',()=>{
 const s=simulation();for(let i=0;i<500;i++)emitEffect(s,'hit',{x:0,y:0,z:20});assert.equal(s.effects.length,240);const retry=new ShooterSimulation(s.level,s.assets);assert.deepEqual(retry.effects,[]);assert.deepEqual(retry.wrecks,[]);assert.equal(retry.muzzleFlash,0);
});
