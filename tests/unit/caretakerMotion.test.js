import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {sampleAnimation,jointMatrices} from '../../src/model3d/ModelRig.js';
import {sampleCaretakerAttack} from '../../src/creatures/CaretakerMotion.js';
const m=creatureInspectionModel('caretaker'),d=creatureDefinition('caretaker');
test('Caretaker activates only the appropriate arm with complete recovery',()=>{
 for(const a of d.attacks){const grab=['restrain','drag'].includes(a.id),inactive=grab?'treatment':'restraint';
  for(let t=0;t<a.anticipation+a.active+a.recovery;t+=1/60){const pose=sampleCaretakerAttack(a,t);assert.deepEqual(pose[inactive],[0,0,0]);assert.deepEqual(pose[inactive+'Tip'],[0,0,0]);for(const angles of Object.values(pose))angles.forEach(v=>assert(Math.abs(v)<=.65));}
  for(const angles of Object.values(sampleCaretakerAttack(a,100)))assert(angles.every(v=>Math.abs(v)<1e-8));
 }
});
test('injection holds its wind-up, thrusts quickly and uses only the visible needle',()=>{
 const a=d.attacks.find(a=>a.id==='injection');assert.deepEqual(sampleCaretakerAttack(a,a.anticipation*.8),sampleCaretakerAttack(a,a.anticipation));
 assert(sampleCaretakerAttack(a,a.anticipation+a.active*.3).treatmentTip[0]<-.45);
 const boxes=m.attackCollision.injection;assert.equal(boxes.length,1);assert.equal(boxes[0].size[2],.27);assert.equal(boxes[0].size[0],.05);
});
test('sweep changes lateral direction while the chassis and unused arm remain planted',()=>{
 const a=d.attacks.find(a=>a.id==='arm-sweep');assert(sampleCaretakerAttack(a,a.anticipation).treatment[1]<0);assert(sampleCaretakerAttack(a,a.anticipation+a.active).treatment[1]>0);
 const bind=jointMatrices(m,{}),joint=m.joints.find(j=>j.name==='body');
 for(const clip of m.animations.filter(c=>c.id.startsWith('attack-')))for(const t of [0,clip.duration*.5,clip.duration])assert.deepEqual(jointMatrices(m,sampleAnimation(m,clip.id,t,{loop:false})).get(joint.id).elements,bind.get(joint.id).elements);
});

test('live injection contact hits at the posed needle, misses the upper arm, and stops after arm failure',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');const {creatureComponentRects}=await import('../../src/creatures/CreatureContacts.js');
 for(const mode of ['needle','upper-arm','disabled']){
  const e=new Creature('caretaker',100,100);e.creatureState.phase='active';e.creatureState.attack='injection';e.creatureState.phaseTime=.1;e.attackClock=1.3;e.window={attack:'injection',damage:2,remaining:.1,hit:false};
  const shapes=mode==='upper-arm'?e.inspectionModel.collision.shapes.filter(s=>s.component==='treatment-arm').slice(0,1):e.inspectionModel.attackCollision.injection;
  const r=creatureComponentRects(e.inspectionModel,e.getModelSceneVisual(),shapes)[0],rect={x:r.x+r.w/2-1,y:r.y+r.h/2-1,w:2,h:2};let damage=0;
  if(mode==='disabled')e.creatureState.components['treatment-arm'].failed=true;
  e.update(0,{x:rect.x,y:rect.y,rect,takeDamage:n=>damage+=n},{canSeePlayer:()=>true,playerCreatureHurtbox:()=>rect});assert.equal(damage,mode==='needle'?2:0,mode);
 }
});

test('injection needle thrusts forward at chest height rather than swinging overhead',()=>{
 const needle=m.joints.find(j=>j.name==='needle'),a=d.attacks.find(a=>a.id==='injection');
 const point=t=>jointMatrices(m,sampleAnimation(m,'attack-injection',t,{loop:false})).get(needle.id).elements.slice(12,15);
 const windup=point(a.anticipation),contact=point(a.anticipation+a.active*.3);assert(contact[2]>windup[2]+.25);
 for(let t=0;t<2.7;t+=1/120)assert(Math.abs(point(t)[1]-1.3)<.025,`needle height ${point(t)[1]} at ${t}`);
});

test('restraint cuff reaches forward without lifting above the patient chest',()=>{
 const cuff=m.joints.find(j=>j.name==='cuffContact');
 for(const id of ['restrain','drag']){const a=d.attacks.find(a=>a.id===id),point=t=>jointMatrices(m,sampleAnimation(m,'attack-'+id,t,{loop:false})).get(cuff.id).elements.slice(12,15),start=point(a.anticipation),end=point(a.anticipation+a.active*.5);assert(end[2]>start[2]+.25);assert(end[1]<1.15);}
});

test('Caretaker shutdown plants every wheel and holds its final patient and arm pose',()=>{
 const bind=jointMatrices(m,{}),wheels=m.joints.filter(j=>j.name.startsWith('wheel'));
 for(let t=0;t<=1.8;t+=1/120){const matrices=jointMatrices(m,sampleAnimation(m,'defeat',t));
  for(const wheel of wheels)assert.deepEqual(matrices.get(wheel.id).elements,bind.get(wheel.id).elements);
 }
 const end=jointMatrices(m,sampleAnimation(m,'defeat',1.8)),held=jointMatrices(m,sampleAnimation(m,'post-defeat',1));
 for(const j of m.joints)assert.deepEqual(end.get(j.id).elements,held.get(j.id).elements);
 const patient=m.joints.find(j=>j.name==='patient');assert.notDeepEqual(end.get(patient.id).elements,bind.get(patient.id).elements);
 for(const name of ['needle','cuffContact']){const j=m.joints.find(j=>j.name===name);assert(end.get(j.id).elements[13]<bind.get(j.id).elements[13]-.1);}
});

test('Caretaker attack initiation distances allow real contact with grounded Rob in both directions',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const {creatureComponentRects,rectsOverlap}=await import('../../src/creatures/CreatureContacts.js');
 for(const facing of [-1,1])for(const a of d.attacks){
  const e=new Creature('caretaker',0,0);e.facing=facing;e.creatureState.phase='active';e.creatureState.attack=a.id;
  // Native Rob's 85px visual height, with the same narrow body column used by GameCore.
  const body={x:facing*a.range-13.75,y:e.height/2-76.5,w:27.5,h:76.5};let connects=false;
  for(let i=0;i<=30;i++){e.attackClock=a.anticipation+a.active*i/30;connects ||= creatureComponentRects(e.inspectionModel,e.getModelSceneVisual(),e.inspectionModel.attackCollision[a.id]).some(r=>rectsOverlap(body,r));}
  assert(connects,`${a.id} must reach at its AI initiation distance, facing ${facing}`);
 }
});
