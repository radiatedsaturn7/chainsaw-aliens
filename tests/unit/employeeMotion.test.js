import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {sampleAnimation,skinVertices,jointMatrices} from '../../src/model3d/ModelRig.js';
import {creatureComponentRects} from '../../src/creatures/CreatureContacts.js';
const e=new Creature('employee',100,100),m=e.inspectionModel,cables=new Set(m.faces.filter(f=>f.component==='cables').flatMap(f=>f.vertices));
const points=t=>skinVertices(m,sampleAnimation(m,'attack-cable-lash',t)).filter(p=>cables.has(p.id)).map(p=>p.position);
test('Employee cable lash coils behind, reaches forward, and recovers without penetrating the floor',()=>{
 assert.equal(m.joints.filter(j=>j.name.startsWith('cable')).length,9);
 assert(Math.max(...points(.65).map(p=>p[2]))<0);assert(Math.max(...points(.84).map(p=>p[2]))>.65);
 for(let t=0;t<=1.7;t+=1/120)assert(Math.min(...points(t).map(p=>p[1]))>.02,`floor at ${t}`);
 const start=points(0),end=points(1.7);for(let i=0;i<start.length;i++)for(let axis=0;axis<3;axis++)assert(Math.abs(start[i][axis]-end[i][axis])<1e-8);
});
test('cable lash leaves wheel centers and workstation fixed',()=>{
 const bind=jointMatrices(m,{});for(let t=0;t<=1.7;t+=1/60){const pose=jointMatrices(m,sampleAnimation(m,'attack-cable-lash',t));for(const j of m.joints.filter(j=>j.name==='body'||j.name.startsWith('wheel')))assert.deepEqual(pose.get(j.id).elements,bind.get(j.id).elements);}
});
test('live lash damage follows articulated cables and stops after cable failure',()=>{
 for(const failed of [false,true]){
  const e=new Creature('employee',100,100);e.creatureState.phase='active';e.creatureState.attack='cable-lash';e.creatureState.phaseTime=.19;e.attackClock=.84;e.window={attack:'cable-lash',damage:1,remaining:.06,hit:false};
  assert(e.inspectionModel.attackCollision['cable-lash'].every(s=>s.component==='cables'));
  const boxes=creatureComponentRects(m,e.getModelSceneVisual(),m.attackCollision['cable-lash']),r=boxes.reduce((a,b)=>a.x+a.w>b.x+b.w?a:b),rect={x:r.x+r.w/2-.1,y:r.y+r.h/2-.1,w:.2,h:.2};let damage=0;
  e.creatureState.components.cables.failed=failed;const player={x:rect.x,y:rect.y,rect,takeDamage:n=>damage+=n};e.update(0,player,{canSeePlayer:()=>true,playerCreatureHurtbox:()=>rect});e.update(0,player,{canSeePlayer:()=>true,playerCreatureHurtbox:()=>rect});assert.equal(damage,failed?0:1);
 }
});

test('Employee spin completes a continuous turn with grounded wheels and a held recovery',async()=>{
 const {employeeSpinYaw}=await import('../../src/creatures/EmployeeMotion.js'),{creatureDefinition}=await import('../../src/creatures/CreatureCatalog.js'),T=await import('../../src/vendorBridge/three.js');
 const attack=creatureDefinition('employee').attacks.find(a=>a.id==='spin'),body=m.joints.find(j=>j.name==='body'),wheelJoints=m.joints.filter(j=>j.name.startsWith('wheel')),bind=jointMatrices(m,{});
 let previous=null;
 for(let t=0;t<=2.7;t+=1/240){
  const pose=sampleAnimation(m,'attack-spin',t),actual=new T.Quaternion().fromArray(pose[body.id].rotation),expected=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),employeeSpinYaw(attack,t));
  assert(Math.abs(actual.dot(expected))>.99999,`yaw at ${t}`);if(previous)assert(Math.abs(previous.dot(actual))>.999,`jump at ${t}`);previous=actual;
  const matrices=jointMatrices(m,pose);for(const j of wheelJoints)assert(Math.abs(matrices.get(j.id).elements[13]-bind.get(j.id).elements[13])<1e-8);
 }
 for(let t=0;t<=2.7;t+=1/60)assert(Math.min(...skinVertices(m,sampleAnimation(m,'attack-spin',t)).filter(p=>cables.has(p.id)).map(p=>p.position[1]))>.02);
});
test('mechanical yaw allowance still clamps pitch and roll',async()=>{
 const {clampJointRotation}=await import('../../src/model3d/ModelRig.js'),T=await import('../../src/vendorBridge/three.js'),limits=m.joints.find(j=>j.name==='body').rotationLimits;
 const q=new T.Quaternion().setFromEuler(new T.Euler(1,2,.8,'YXZ')),clamped=clampJointRotation(q.toArray(),limits),angles=new T.Euler().setFromQuaternion(new T.Quaternion().fromArray(clamped),'YXZ');
 assert(Math.abs(angles.x-.65)<1e-8);assert(Math.abs(angles.y-2)<1e-8);assert(Math.abs(angles.z-.4)<1e-8);
});

test('spin hits at its rotated workstation instead of the initial pose or empty space',()=>{
 const fixture=time=>{const e=new Creature('employee',100,100);e.facing=1;e.creatureState.phase='active';e.creatureState.attack='spin';e.creatureState.phaseTime=time-.9;e.attackClock=time;e.window={attack:'spin',damage:1,remaining:.2,hit:false};return e;};
 const start=fixture(.9),turned=fixture(1.2),boxes=e=>creatureComponentRects(m,e.getModelSceneVisual(),m.attackCollision.spin),initial=boxes(start);
 const contains=(r,p)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
 const target=boxes(turned).filter(r=>r.component==='power').flatMap(r=>[.1,.5,.9].flatMap(x=>[.1,.5,.9].map(y=>({x:r.x+r.w*x,y:r.y+r.h*y})))).find(p=>!initial.some(r=>contains(r,p)));assert(target,'rotated workstation exposes a distinct contact point');
 const rect={x:target.x-.01,y:target.y-.01,w:.02,h:.02};
 for(const [e,expected]of [[start,0],[turned,1]]){let hits=0;const player={...target,rect,takeDamage:n=>hits+=n},context={canSeePlayer:()=>true,playerCreatureHurtbox:()=>rect};e.update(0,player,context);e.update(0,player,context);assert.equal(hits,expected);}
});

test('chair charge braces while keeping every wheel center grounded and rolls only for accepted movement',()=>{
 const e=new Creature('employee',100,100),m=e.inspectionModel,bind=jointMatrices(m,{}),wheelJoints=m.joints.filter(j=>j.name.startsWith('wheel'));
 for(let time=0;time<=2.4;time+=1/120){const matrices=jointMatrices(m,sampleAnimation(m,'attack-chair-charge',time));for(const j of wheelJoints)assert(Math.abs(matrices.get(j.id).elements[13]-bind.get(j.id).elements[13])<1e-8);}
 e.facing=1;e.creatureState.phase='active';e.creatureState.attack='chair-charge';e.creatureState.phaseTime=.2;e.attackClock=.95;e.window={attack:'chair-charge',damage:1,remaining:.35};
 const player={x:-400,y:100};e.update(.05,player,{});assert(Math.abs(e.x-110.5)<1e-8);assert.equal(e.facing,1);assert(e.wheelAngle>0);
 const angle=e.wheelAngle;e.update(.05,player,{creaturePositionClear:()=>false});assert.equal(e.wheelAngle,angle);assert.equal(e.x,110.5);assert.equal(e.creatureState.phase,'recovery');assert.equal(e.window,null);
 const pose=e.getModelSceneVisual().pose;e.creatureState.attack=null;e.animationClock=9;const idle=e.getModelSceneVisual().pose;for(const j of wheelJoints)assert.deepEqual(pose[j.id].rotation,idle[j.id].rotation);
});

test('Employee power failure keeps the chair planted and holds an exact stationary final pose',()=>{
 const bind=jointMatrices(m,{}),wheels=m.joints.filter(j=>j.name.startsWith('wheel'));
 for(let t=0;t<=1.8;t+=1/120){const matrices=jointMatrices(m,sampleAnimation(m,'defeat',t));for(const j of wheels)assert.deepEqual(matrices.get(j.id).elements,bind.get(j.id).elements);}
 const last=jointMatrices(m,sampleAnimation(m,'defeat',1.8)),held=jointMatrices(m,sampleAnimation(m,'post-defeat',1));for(const j of m.joints)assert.deepEqual(last.get(j.id).elements,held.get(j.id).elements);
 const head=m.joints.find(j=>j.name==='head');assert.notDeepEqual(last.get(head.id).elements,bind.get(head.id).elements);
});
test('cutting the disabled Employee power assembly ends attacks and preserves defeat on reload',async()=>{
 const e=new Creature('employee',100,100);
 for(const component of ['wheels','power']){e.contactComponents=[e.componentRects().find(r=>r.component===component)];e.lastContact=null;e.damage(100,'chainsaw');}
 assert(e.dead);assert.equal(e.window,null);assert.equal(e.creatureState.attack,null);e.updateDeath(2);assert.equal(e.getModelSceneVisual().model.clip,'defeat');
 const restored=new Creature('employee',100,100,{saved:e.snapshot()});assert(restored.dead);assert.equal(restored.creatureState.components.power.failed,true);assert.equal(restored.getModelSceneVisual().time,1.8);
});

test('Employee office chair has five supported caster pivots and grounded tires throughout a revolution',async()=>{
 const {creatureWheelPose}=await import('../../src/creatures/CreatureWheels.js');
 const e=new Creature('employee',0,0),m=e.inspectionModel,wheels=m.joints.filter(j=>j.name.startsWith('wheel'));assert.equal(wheels.length,5);
 const matrices=jointMatrices(m,{});for(const wheel of wheels){const p=matrices.get(wheel.id).elements;assert(Math.abs(Math.hypot(p[12],p[14])-.43)<1e-8);assert(Math.abs(p[13]-.12)<1e-8);}
 const tireIds=new Set(m.faces.filter(f=>f.material==='rubber'&&f.component==='wheels').flatMap(f=>f.vertices));
 for(let i=0;i<40;i++){e.wheelAngle=i/40*Math.PI*2;const vertices=skinVertices(m,creatureWheelPose(e,'idle',0));assert(Math.min(...vertices.filter(v=>tireIds.has(v.id)).map(v=>v.position[1]))>=-1e-8);}
});

test('Employee monitor remains mounted to desk while the connected neck follows head motion',()=>{
 const head=m.joints.find(j=>j.name==='head'),body=m.joints.find(j=>j.name==='body');
 const screen=new Set(m.faces.filter(f=>f.material==='optic'&&f.component==='power').flatMap(f=>f.vertices));
 const monitor=m.vertices.filter(v=>screen.has(v.id)&&v.position[1]>1.3);assert(monitor.length>0);assert(monitor.every(v=>v.weights.every(w=>w.joint===body.id)));
 const neck=m.vertices.filter(v=>v.position[1]>1.43&&v.position[1]<1.55&&v.weights.some(w=>w.joint===head.id)&&v.weights.some(w=>w.joint===body.id));assert(neck.length>0);
 const end=new Map(skinVertices(m,sampleAnimation(m,'defeat',1.5)).map(v=>[v.id,v]));for(const vertex of monitor)for(let i=0;i<3;i++)assert(Math.abs(end.get(vertex.id).position[i]-vertex.position[i])<1e-8);
});

test('Employee typing uses independent fingers with stationary wrists and a seamless idle loop',()=>{
 const fingers=m.joints.filter(j=>j.name.startsWith('employeeFinger')),wrists=m.joints.filter(j=>j.name.startsWith('typing'));assert.equal(fingers.length,8);
 const clip=m.animations.find(c=>c.id==='idle'),start=jointMatrices(m,sampleAnimation(m,'idle',0)),end=jointMatrices(m,sampleAnimation(m,'idle',clip.duration,{loop:false}));
 for(const joint of [...fingers,...wrists])for(let k=0;k<16;k++)assert(Math.abs(start.get(joint.id).elements[k]-end.get(joint.id).elements[k])<1e-8);
 const fingerIds=new Set(fingers.map(j=>j.id)),fingerVertices=new Set(m.vertices.filter(v=>v.weights.some(w=>fingerIds.has(w.joint))).map(v=>v.id));
 const at=sampleAnimation(m,'idle',clip.duration*.01);assert.notDeepEqual(at[fingers[0].id].rotation,at[fingers[1].id].rotation);
 for(let i=0;i<=40;i++){
  const pose=sampleAnimation(m,'idle',i/40*clip.duration),matrices=jointMatrices(m,pose);
  for(const joint of wrists)for(let k=0;k<16;k++)assert(Math.abs(matrices.get(joint.id).elements[k]-start.get(joint.id).elements[k])<1e-8);
  const tips=skinVertices(m,pose).filter(v=>fingerVertices.has(v.id));assert(Math.min(...tips.map(v=>v.position[1]))>=1.13);
 }
});

test('Employee hands clear the keyboard in every exported clip and discharge keeps the chair grounded',async()=>{
 const T=await import('../../src/vendorBridge/three.js'),body=m.joints.find(j=>j.name==='body'),hands=new Set(m.joints.filter(j=>j.name.startsWith('employeeHand')||j.name.startsWith('employeeFinger')).map(j=>j.id)),ids=new Set(m.vertices.filter(v=>v.weights.some(w=>hands.has(w.joint))).map(v=>v.id));
 for(const clip of m.animations)for(let i=0;i<=24;i++){
  const pose=sampleAnimation(m,clip.id,clip.duration*i/24,{loop:false}),matrices=jointMatrices(m,pose),inv=matrices.get(body.id).clone().invert();
  for(const vertex of skinVertices(m,pose))if(ids.has(vertex.id))assert(new T.Vector3(...vertex.position).applyMatrix4(inv).y+.75>=1.13-1e-8,clip.id+' hand penetrates keys');
  if(clip.id==='attack-discharge')for(const joint of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(joint.id).elements[13]-.12)<1e-8);
 }
});
