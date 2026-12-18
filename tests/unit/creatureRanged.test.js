import test from 'node:test';import assert from 'node:assert/strict';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import Projectile from '../../src/entities/Projectile.js';
import {stepCreatureScrap} from '../../src/creatures/CreatureRanged.js';
for(const [id,attack,anticipation]of [['assembler','launch-scrap',1],['compactor','eject',.8]])test(`${id}: telegraphs, releases one physical shot, and never applies instant strip damage`,()=>{
 const e=new CreatureEntity(id,0,0),shots=[],hits=[];e.facing=1;e.creatureState.phase='anticipation';e.creatureState.attack=attack;e.creatureState.phaseTime=anticipation-.15;
 const p={x:100,y:0,takeDamage:n=>hits.push(n)},context={spawnProjectile:(...args)=>shots.push(new Projectile(...args)),canSeePlayer:()=>true};
 e.update(.1,p,context);assert.equal(shots.length,0);e.update(.1,p,context);assert.equal(shots.length,1);assert(shots[0].creatureScrap);assert.equal(hits.length,0);
 for(let i=0;i<4;i++)e.update(.05,p,context);assert.equal(shots.length,1);assert.equal(hits.length,0);assert(shots[0].vx>0);
});
const clear={tileSize:32,isSolid:()=>false};
function scene(){const hits=[];return {hits,player:{takeDamage:n=>hits.push(n)},box:{x:80,y:-15,w:20,h:30}};}
test('fast scrap hits once while crossing Rob between frames',()=>{
 const {hits,player,box}=scene(),p=new Projectile(0,0,900,0,2,{creatureScrap:true});stepCreatureScrap(p,.2,clear,{},player,box);assert.deepEqual(hits,[2]);assert(p.dead);stepCreatureScrap(p,.2,clear,{},player,box);assert.equal(hits.length,1);
});
test('solid cover absorbs scrap before a player behind it',()=>{
 const {hits,player,box}=scene(),p=new Projectile(0,0,900,0,2,{creatureScrap:true});stepCreatureScrap(p,.2,{tileSize:32,isSolid:x=>x===1},{},player,box);assert(p.dead);assert(p.x<32);assert.equal(hits.length,0);
});
test('jumping away avoids a committed trajectory; projectile falls and expires',()=>{
 const {hits,player}=scene(),p=new Projectile(0,0,280,0,1,{creatureScrap:true,gravity:260,life:.8});
 for(let i=0;i<10;i++)stepCreatureScrap(p,.1,clear,{},player,{x:80,y:-100,w:20,h:30});assert.equal(hits.length,0);assert(p.y>20);assert(p.dead);
});
test('ballistic trajectory matches across 30, 60 and 144 FPS',()=>{
 const ends=[];for(const fps of [30,60,144]){const p=new Projectile(0,0,280,-100,1,{creatureScrap:true,gravity:260});for(let i=0;i<fps;i++)stepCreatureScrap(p,1/fps,clear,{}, {takeDamage:()=>assert.fail()}, {x:-1000,y:-1000,w:1,h:1});ends.push(p);}
 for(const p of ends){assert(Math.abs(p.x-280)<1e-6);assert(Math.abs(p.y-30)<1e-6);}
});
test('failed fabrication launcher cannot fire scrap',()=>{
 const e=new CreatureEntity('assembler',0,0);e.creatureState.phase='anticipation';e.creatureState.attack='launch-scrap';e.creatureState.phaseTime=.99;e.creatureState.components['arm-right'].failed=true;
 e.update(.02,{x:100,y:0},{spawnProjectile:()=>assert.fail('disabled launcher fired')});
});

test('Compactor scrap leaves the authored mouth outlet in both facings rather than spawning inside its core',async()=>{
 const {launchCreatureScrap}=await import('../../src/creatures/CreatureRanged.js'),{creatureSocketPoint}=await import('../../src/creatures/CreatureContacts.js');
 for(const facing of [-1,1]){
  const e=new CreatureEntity('compactor',100,100);e.facing=facing;e.creatureState.attack='eject';e.attackClock=.8;
  const point=creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.interactionSockets['scrap-outlet']),shots=[];
  launchCreatureScrap(e,{attack:'eject',range:180,damage:1},{x:100+facing*130,y:100},{spawnProjectile:(...args)=>shots.push(args)});
  assert.equal(shots.length,1);assert.equal(shots[0][0],point.x+facing*7);assert.equal(shots[0][1],point.y);assert.equal(Math.sign(shots[0][2]),facing);
 }
});
