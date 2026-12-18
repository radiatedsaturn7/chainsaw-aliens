import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {sampleAnimation,jointMatrices} from '../../src/model3d/ModelRig.js';
import {creatureComponentRects} from '../../src/creatures/CreatureContacts.js';
const e=new Creature('loader',100,100),m=e.inspectionModel;
test('Loader forks stay level, rise only after anticipation, and lower fully with grounded wheels',()=>{
 const carriage=m.joints.find(j=>j.name==='carriage'),wheels=m.joints.filter(j=>j.name.startsWith('wheel')),bind=jointMatrices(m,{});
 for(let t=0;t<=2.3;t+=1/120){const matrices=jointMatrices(m,sampleAnimation(m,'attack-lift',t)),c=matrices.get(carriage.id).elements;assert(Math.abs(c[1])+Math.abs(c[2])+Math.abs(c[4])+Math.abs(c[6])<1e-8);if(t<=.8)assert(Math.abs(c[13]-bind.get(carriage.id).elements[13])<1e-8);for(const j of wheels)assert.deepEqual(matrices.get(j.id).elements,bind.get(j.id).elements);}
 const top=jointMatrices(m,sampleAnimation(m,'attack-lift',1.1)).get(carriage.id).elements[13];assert(Math.abs(top-bind.get(carriage.id).elements[13]-.85)<1e-8);assert.deepEqual(jointMatrices(m,sampleAnimation(m,'attack-lift',2.3)).get(carriage.id).elements,bind.get(carriage.id).elements);
});
test('only fork-tine contact lifts Rob; upright carriage, empty space and failed lift do not',()=>{
 for(const mode of ['tines','backplate','empty','failed']){
  const e=new Creature('loader',100,100);e.facing=1;e.creatureState.phase='active';e.creatureState.attack='lift';e.creatureState.phaseTime=.2;e.attackClock=1;e.window={attack:'lift',damage:2,remaining:.2,hit:false};
  assert.equal(m.attackCollision.lift.length,2);
  const shapes=mode==='backplate'?[{component:'lift',joint:m.joints.find(j=>j.name==='carriage').id,center:[0,0,0],size:[.01,.01,.01]}]:m.attackCollision.lift;
  const r=creatureComponentRects(m,e.getModelSceneVisual(),shapes)[0],rect={x:r.x+r.w*.85,y:r.y+r.h/2,w:.1,h:.1};if(mode==='empty')rect.y-=100;
  if(mode==='failed')e.creatureState.components.lift.failed=true;
  let hits=0;const player={x:rect.x,y:rect.y,rect,vy:0,onGround:true,takeDamage:n=>hits+=n};const context={canSeePlayer:()=>true,playerCreatureHurtbox:()=>rect,playerPositionClear:()=>true};e.update(0,player,context);e.update(0,player,context);
  assert.equal(hits,mode==='tines'?2:0,mode);assert.equal(player.vy,mode==='tines'?-320:0,mode);
 }
});

test('Loader crush raises before contact, presses down during active frames and keeps its chassis grounded',()=>{
 const bind=jointMatrices(m,{}),carriage=m.joints.find(j=>j.name==='carriage'),wheels=m.joints.filter(j=>j.name.startsWith('wheel'));
 const h=t=>jointMatrices(m,sampleAnimation(m,'attack-crush',t)).get(carriage.id).elements[13]-bind.get(carriage.id).elements[13];
 assert(h(1.1)>.94);assert(h(1.31)<.03);assert(h(2.8)<1e-8);
 for(const clip of ['attack-crush','attack-push','attack-charge','locomotion','damaged-locomotion'])for(let t=0;t<=m.animations.find(c=>c.id===clip).duration;t+=1/120){const matrices=jointMatrices(m,sampleAnimation(m,clip,t));for(const wheel of wheels)assert(Math.abs(matrices.get(wheel.id).elements[13]-bind.get(wheel.id).elements[13])<1e-8);}
 assert(m.attackCollision.crush.every(s=>s.size[1]===.1&&s.component==='lift'));
});
test('Loader wheel movement follows actual drive and stops on cargo or terrain obstruction',async()=>{
 const {moveCreature}=await import('../../src/creatures/RosterMotion.js');const e=new Creature('loader',0,0);e.facing=1;
 moveCreature(e,12,{});assert(e.wheelAngle>0);const angle=e.wheelAngle,x=e.x;moveCreature(e,12,{moveCreatureCargo:()=>false});assert.equal(e.x,x);assert.equal(e.wheelAngle,angle);
 moveCreature(e,-12,{});assert(Math.abs(e.wheelAngle)<1e-8);e.creatureState.attack='charge';e.attackClock=1.3;assert.equal(e.wheelAngle,0);
});

test('Loader hydraulic shutdown holds wheels on the floor and settles forks above it',async()=>{
 const {skinVertices}=await import('../../src/model3d/ModelRig.js');
 const bind=jointMatrices(m,{}),wheels=m.joints.filter(j=>j.name.startsWith('wheel'));
 let lastHeight=Infinity;
 for(let t=0;t<=1.8;t+=1/120){
  const pose=sampleAnimation(m,'defeat',t),matrices=jointMatrices(m,pose);
  for(const wheel of wheels)assert.deepEqual(matrices.get(wheel.id).elements,bind.get(wheel.id).elements);
  const carriage=m.joints.find(j=>j.name==='carriage'),height=matrices.get(carriage.id).elements[13];assert(height<=lastHeight+1e-9);lastHeight=height;
  assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=-1e-8);
 }
 const final=sampleAnimation(m,'defeat',1.8);
 for(const t of [0,.25,.9,1.9])assert.deepEqual(sampleAnimation(m,'post-defeat',t),final);
 const dead=new Creature('loader',100,100);dead.wheelAngle=1.2;dead.dead=true;dead.animationClock=1.8;
 const a=dead.getModelSceneVisual().pose;dead.updateDeath(1,null);assert.deepEqual(dead.getModelSceneVisual().pose,a,'dead wheels and forks remain still');
});

test('breaking a raised Loader lift lowers continuously, stays disabled and restores lowered',()=>{
 const e=new Creature('loader',100,100),joint=e.inspectionModel.joints.find(j=>j.name==='carriage');
 e.creatureState.phase='recovery';e.creatureState.attack='lift';e.attackClock=1.21;
 const height=()=>e.getModelSceneVisual().pose[joint.id].position[1],raised=height();assert(raised>joint.position[1]+.8);
 e.contactComponents=e.componentRects().filter(r=>r.component==='lift');e.damage(100,'chainsaw');
 assert(e.creatureState.components.lift.failed);assert.equal(height(),raised,'no snap at component failure');assert.equal(e.creatureState.attack,null);
 let last=height();for(let i=0;i<90;i++){e.update(1/60,{x:2000,y:100},{canSeePlayer:()=>false});assert(height()<=last+1e-9);last=height();}
 assert(Math.abs(height()-joint.position[1]+.1)<1e-8);
 const restored=new Creature('loader',100,100,{saved:e.snapshot()});assert.equal(restored.getModelSceneVisual().pose[joint.id].position[1],height());
 // An incompatible stale clip must not reanimate the broken hydraulic assembly.
 e.creatureState.attack='lift';e.attackClock=1.1;assert.equal(height(),last);
});

test('Loader power loss preserves a raised fork pose before settling and does not restart a prior failure',()=>{
 const e=new Creature('loader',100,100),joint=e.inspectionModel.joints.find(j=>j.name==='carriage');
 e.creatureState.components['rear-drive'].failed=true;e.creatureState.phase='recovery';e.creatureState.attack='crush';e.attackClock=1.1;
 const height=e.getModelSceneVisual().pose[joint.id].position[1];e.contactComponents=e.componentRects().filter(r=>r.component==='power');e.damage(100,'chainsaw');
 assert(e.dead);assert.equal(e.getModelSceneVisual().pose[joint.id].position[1],height);
 e.updateDeath(.6,null);const midway=e.getModelSceneVisual().pose[joint.id].position[1];assert(midway<height&&midway>joint.position[1]-.1);
 e.updateDeath(.6,null);assert(Math.abs(e.getModelSceneVisual().pose[joint.id].position[1]-joint.position[1]+.1)<1e-8);
});

test('destroying Loader power during hydraulic settling does not rewind the failure',()=>{
 const e=new Creature('loader',100,100);e.creatureState.phase='recovery';e.creatureState.attack='lift';e.attackClock=1.21;
 e.contactComponents=e.componentRects().filter(r=>r.component==='lift');e.damage(100,'chainsaw');e.update(.4,{x:2000,y:100},{canSeePlayer:()=>false});
 const joint=e.inspectionModel.joints.find(j=>j.name==='carriage'),before=e.getModelSceneVisual().pose[joint.id].position[1],elapsed=e.loaderHydraulicFailure.time;
 e.creatureState.components['rear-drive'].failed=true;e.contactComponents=e.componentRects().filter(r=>r.component==='power');e.damage(100,'chainsaw');
 assert(e.dead);assert.equal(e.loaderHydraulicFailure.time,elapsed);assert.equal(e.getModelSceneVisual().pose[joint.id].position[1],before);
});

test('disabled Loader drive cannot pivot the chassis to face a player behind it',()=>{
 const e=new Creature('loader',100,100);e.facing=1;e.creatureState.components['rear-drive'].failed=true;e.creatureState.posture='grounded';e.creatureState.phase='idle';
 for(let i=0;i<120;i++)e.update(1/60,{x:0,y:100,rect:{x:-10,y:80,w:20,h:40},takeDamage(){}},{canSeePlayer:()=>true});
 assert.equal(e.facing,1);assert.equal(e.x,100);
});
