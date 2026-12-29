import test from 'node:test';import assert from 'node:assert/strict';
import Effect from '../../src/entities/Effect.js';
import {spawnEnemyImpact} from '../../src/combat/EnemyImpactFX.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
import {robotShutdownBlend} from '../../src/creatures/RobotShutdownBlend.js';
test('robot death emits four delayed explosions once, follows movement and expires',()=>{
 const effects=[],sounds=[],e={type:'couchrobot',x:100,y:100,width:80,height:80},game={audio:{creatureCue:(...a)=>sounds.push(a)},spawnEffect:(type,x,y,options)=>effects.push(new Effect(x,y,type,options))};
 spawnEnemyImpact(game,e,{death:true});spawnEnemyImpact(game,e,{death:true});const seq=effects.find(f=>f.type==='robot-breakdown');assert(seq);assert.equal(seq.breakdown.bursts.length,1);
 e.x=200;seq.update(.3);assert.equal(seq.breakdown.bursts.length,2);assert(seq.breakdown.bursts[1].x>200);
 seq.update(1);assert.equal(seq.breakdown.bursts.length,4);seq.update(1);assert.equal(seq.breakdown.bursts.length,4);assert(!seq.alive);
 assert.equal(sounds.filter(s=>s[1]==='robot-burst').length,4);assert.equal(sounds.filter(s=>s[1]==='defeated').length,1);
});
test('organic or intangible deaths never explode and blasts never call damage',()=>{
 for(const e of [{x:0,y:0,type:'husk'},{x:0,y:0,creatureState:{physical:false}}]){
  const types=[];spawnEnemyImpact({spawnEffect:t=>types.push(t)},e,{death:true});assert(!types.includes('robot-breakdown'));
 }
 const e={x:0,y:0,damage(){assert.fail('cosmetic blast damage');}},f=new Effect(0,0,'robot-breakdown',{owner:e});f.update(2);assert.equal(f.breakdown.bursts.length,4);
});
test('robot shutdown blends continuously from the contact pose into the existing defeat',()=>{
 const joint={id:'arm',position:[0,1,0],rotation:[0,0,0,1]},start={arm:{position:[0,2,0],rotation:[0,0,0,1]}},end={arm:{position:[0,.5,0],rotation:[.4,0,0,Math.sqrt(.84)]}},e={dead:true,inspectionModel:{joints:[joint]},robotShutdownStart:start,animationClock:0};
 assert.deepEqual(robotShutdownBlend(e,end).arm.position,[0,2,0]);e.animationClock=.4;assert.equal(robotShutdownBlend(e,end).arm.position[1],1.25);e.animationClock=.8;assert.equal(robotShutdownBlend(e,end),end);
 e.dead=false;assert.equal(robotShutdownBlend(e,end),end);
});
test('blast audio has a finite short impact with silent edges',()=>{
 const a=creatureCueSamples('loader','robot-burst',8000);assert.equal(a.length,3040);assert(a.every(n=>Number.isFinite(n)&&Math.abs(n)<=1));assert.equal(Math.abs(a[0]),0);assert(Math.abs(a.at(-1))<.001);assert(a.some(n=>Math.abs(n)>.2));
});
