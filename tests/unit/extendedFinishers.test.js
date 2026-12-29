import test from 'node:test';import assert from 'node:assert/strict';
import {EXTENDED_FINISHERS} from '../../src/combat/ExtendedFinishers.js';
import {tryFinisher,tickFinisher,cancelFinisher} from '../../src/combat/CombatRuntime.js';
import {FINISHERS,sampleFinisher} from '../../src/combat/CombatChoreography.js';
import {builtinEnemyModel} from '../../src/characters/EnemyModels.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {finisherSawIntensity} from '../../src/combat/CombatAudio.js';
function fixture(){const enemy={x:60,y:100,width:64,height:64,health:1,currentState:{animation:{model:{ref:'rtg-enemy-husk'}}}};return {player:{x:0,y:100,facing:1,onGround:true},friendlyCompanion:{x:-65,y:100,health:3,onGround:true},enemies:[enemy],world:{data:{}},getActiveWeapon:()=>({id:'chainsaw'}),isPlayerPositionClear:()=>true,isEnemyPositionClear:()=>true};}
test('additional finishers preserve the established sixteen IDs and ordering',()=>{assert.equal(FINISHERS.length,35);assert.equal(FINISHERS[0].id,'rising-uppercut');assert.equal(FINISHERS[15].id,'roundhouse');assert.equal(new Set(FINISHERS.map(f=>f.id)).size,35);});
for(const clip of EXTENDED_FINISHERS.filter(f=>f.companion)){
 test(clip.id+' requires a living, grounded, free companion behind Rob and a clear path',()=>{
  for(const mutate of [g=>g.friendlyCompanion=null,g=>g.friendlyCompanion.dead=true,g=>g.friendlyCompanion.x=30,g=>g.friendlyCompanion.x=-300,g=>g.friendlyCompanion.onGround=false,g=>g.friendlyCompanion.finisherLocked=true,g=>g.isPlayerPositionClear=x=>x>=-20]){
   const g=fixture();mutate(g);tryFinisher(g,g.enemies[0],clip.id);assert.notEqual(g.combatFinisher?.id,clip.id);
  }
  const g=fixture();assert(tryFinisher(g,g.enemies[0],clip.id));assert.equal(g.combatFinisher.id,clip.id);assert(g.friendlyCompanion.finisherLocked);
  tickFinisher(g,.6);assert.equal(g.friendlyCompanion.combatAnimation.role,'companion');assert(g.friendlyCompanion.finisherUnarmed);
  cancelFinisher(g);assert.equal(g.friendlyCompanion.combatAnimation,null);assert.equal(g.friendlyCompanion.finisherLocked,false);assert.equal(g.friendlyCompanion.finisherUnarmed,false);
 });
 test(clip.id+' cancels safely if the companion disappears',()=>{const g=fixture(),c=g.friendlyCompanion;tryFinisher(g,g.enemies[0],clip.id);g.friendlyCompanion=null;tickFinisher(g,.2);assert.equal(g.combatFinisher,null);assert(!c.finisherLocked);assert(!g.enemies[0].dead);});
}
test('new humanoid finishers never select against the couch robot',()=>{for(const f of EXTENDED_FINISHERS){const g=fixture();g.enemies[0].currentState.animation.model.ref='rtg-enemy-couchrobot';tryFinisher(g,g.enemies[0],f.id);assert.notEqual(g.combatFinisher?.id,f.id);}});
test('upward split leaves every lower-body vertex attached to the same intact pelvis',()=>{
 const m=builtinEnemyModel('rtg-enemy-husk-death-upper-split');const lower=m.vertices.filter(v=>v.position[1]<=1);assert(lower.length>100);assert(lower.every(v=>v.weights.length===1&&v.weights[0].joint==='split-pelvis'));
 const upper=m.vertices.filter(v=>v.position[1]>1.5);assert(new Set(upper.flatMap(v=>v.weights.filter(w=>w.weight>.5).map(w=>w.joint))).size===2);
 for(const t of [0,.5,1.5]){const p=skinVertices(m,sampleAnimation(m,'combat-death',t));assert([...p.values()].every(v=>v.position.every(Number.isFinite)));}
});
test('severed arm uses real husk geometry and the attached arm disappears after the cut',()=>{
 const arm=builtinEnemyModel('rtg-enemy-husk-severed-arm');assert(arm.faces.length>100);assert(arm.vertices.length>100);
 const m=builtinEnemyModel('rtg-enemy-husk'),joint=m.joints.find(j=>j.name==='leftArm');assert(sampleAnimation(m,'combat-own-arm',.8)[joint.id].scale.every(x=>x<.01));
});
test('rock paper scissors parks the saw, reveals paper, and finishes pickup before release',()=>{
 const f=FINISHERS.find(f=>f.id==='rock-paper-scissors');assert.equal(finisherSawIntensity({id:f.id,time:2}),0);assert.equal(sampleFinisher(f.id,2).sawGround,1);assert.equal(sampleFinisher(f.id,3).gesture,1);assert.equal(sampleFinisher(f.id,f.releaseAt).sawGround,0);
});
