import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {sampleAnimation,skinVertices,jointMatrices} from '../../src/model3d/ModelRig.js';
import {scrollerCollapsePose} from '../../src/creatures/ScrollerCollapsePose.js';
const poseOf=e=>{const v=e.getModelSceneVisual();return v.pose||sampleAnimation(e.inspectionModel,v.model.clip,v.time);};
function victim(attack,time){
 const e=new Creature('scroller',100,100);e.creatureState.components.screen.failed=true;e.creatureState.components.screen.health=0;
 e.creatureState.phase=attack?'active':'idle';e.creatureState.attack=attack;e.attackClock=time;e.animationClock=time;return e;
}
test('lethal interruptions retain the exact current Scroller pose then settle without floor penetration',()=>{
 for(const [attack,time]of [[null,.4],['lunge',.2],['lunge',.6],['grab',.6],['disorient',.7]]){
  const e=victim(attack,time),m=e.inspectionModel,before=poseOf(e),origin=[e.x,e.y];
  e.contactComponents=e.componentRects().filter(r=>r.component==='body');e.damage(100,'chainsaw');assert(e.dead);assert.deepEqual(poseOf(e),before);
  let previous=skinVertices(m,before);
  for(let i=1;i<=60;i++){
   e.animationClock=i/60;const pose=poseOf(e),vertices=skinVertices(m,pose);let floor=Infinity,maxStep=0;
   for(let v=0;v<vertices.length;v++){const p=vertices[v].position;floor=Math.min(floor,p[1]);maxStep=Math.max(maxStep,Math.hypot(...p.map((n,k)=>n-previous[v].position[k])));}
   assert(floor>=-.002,`${attack} ${time} t=${e.animationClock}: floor ${floor}`);
   assert(maxStep<.12,`${attack} ${time} t=${e.animationClock}: discontinuity ${maxStep}`);previous=vertices;
  }
  assert.deepEqual([e.x,e.y],origin);e.animationClock=1.8;assert.deepEqual(jointMatrices(m,poseOf(e)),jointMatrices(m,sampleAnimation(m,'defeat',1.8)));
 }
});
test('nonlethal hits do not capture a collapse; repeated same-time sampling reuses the pose',()=>{
 const e=victim('grab',.5);e.contactComponents=e.componentRects().filter(r=>r.component==='body');e.damage(.1);assert(!e.scrollerCollapseStart);assert(!e.dead);
 e.contactComponents=e.componentRects().filter(r=>r.component==='body');e.damage(100);assert(e.scrollerCollapseStart);
 e.animationClock=.3;const first=poseOf(e);assert.strictEqual(poseOf(e),first);
 const snapshot=e.snapshot();assert.equal(snapshot.scrollerCollapseStart,undefined);
 const restored=new Creature('scroller',100,100,{saved:snapshot});assert.equal(restored.scrollerCollapseStart,undefined);assert.equal(restored.animationClock,1.8);
 assert.equal(scrollerCollapsePose({creatureId:'display'},null),null);
});
