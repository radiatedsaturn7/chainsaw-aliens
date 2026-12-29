import test from 'node:test';import assert from 'node:assert/strict';
import {enemyImpactKind,spawnEnemyImpact} from '../../src/combat/EnemyImpactFX.js';
import Effect from '../../src/entities/Effect.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
test('blood and sparks follow anatomy, including old husks/couch and artificial Display',()=>{
 assert.equal(enemyImpactKind({currentState:{animation:{model:{ref:'rtg-enemy-husk-fast'}}}}),'green-blood');
 assert.equal(enemyImpactKind({currentState:{animation:{model:{ref:'rtg-enemy-couchrobot'}}}}),'metal-sparks');
 assert.equal(enemyImpactKind({creatureId:'scroller',creatureDefinition:{anatomy:'humanoid'}}),'green-blood');
 assert.equal(enemyImpactKind({creatureId:'display',creatureDefinition:{anatomy:'humanoid'}}),'metal-sparks');
 assert.equal(enemyImpactKind({creatureDefinition:{anatomy:'machine'}}),'metal-sparks');
 assert.equal(enemyImpactKind({creatureState:{physical:false}}),null);
});
test('zero damage has no particles; impacts use contact point and deaths emit once',()=>{
 const fx=[],sounds=[],g={player:{x:0},spawnEffect:(...a)=>fx.push(a),audio:{creatureCue:(...a)=>sounds.push(a)}},e={x:100,y:90,type:'couchrobot',lastDamagePoint:{x:80,y:85}};
 assert(!spawnEnemyImpact(g,e,{damage:0}));assert.equal(fx.length,0);
 assert(spawnEnemyImpact(g,e));assert.deepEqual(fx[0].slice(0,3),['metal-sparks',80,85]);
 assert(spawnEnemyImpact(g,e,{death:true}));assert(!spawnEnemyImpact(g,e,{death:true}));assert.equal(sounds.length,1);
});
test('blood and metal particles travel outward, fall, fade and expire without permanent objects',()=>{
 for(const type of ['green-blood','metal-sparks']){
  const e=new Effect(0,0,type);assert(e.fragments.length>0&&e.fragments.length<=10);
  const initial=e.fragments[0].vy;e.update(.1);assert(e.fragments[0].vy>initial);assert(e.fragments.some(p=>p.x!==0));
  for(let i=0;i<60;i++)e.update(1/60);assert(e.age>e.life);assert(e.fragments.every(p=>[p.x,p.y,p.vx,p.vy].every(Number.isFinite)));
 }
});
test('robot death mix has an audible impact, bounded output and a decaying end',()=>{
 for(const id of ['demolisher','watcher','caretaker','employee','loader','compactor','display','conduit','broadcaster','extinguisher','assembler','couchrobot']){
  const rate=8000,a=creatureCueSamples(id,'defeated',rate);assert(a.every(n=>Number.isFinite(n)&&Math.abs(n)<=1),id);
  const energy=x=>x.reduce((s,n)=>s+n*n,0)/x.length;
  assert(energy(a.slice(0,rate*.1))>.003,id);assert(energy(a.slice(-rate*.03))<energy(a.slice(0,rate*.1))*.03,id);
 }
});
