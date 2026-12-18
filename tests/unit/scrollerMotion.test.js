import test from 'node:test';import assert from 'node:assert/strict';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,jointMatrices,skinVertices} from '../../src/model3d/ModelRig.js';
import {scrollerFootCycle} from '../../src/creatures/ScrollerMotion.js';
const m=creatureInspectionModel('scroller');
test('Scroller feet follow grounded backward stance and raised forward swing without knee reversal',()=>{
 for(const name of ['locomotion','damaged-locomotion'])for(let i=0;i<=90;i++){
  const phase=i/90,pose=sampleAnimation(m,name,phase*m.animations.find(c=>c.id===name).duration,{loop:false}),matrices=jointMatrices(m,pose);
  for(const side of ['L','R']){
   const cycle=scrollerFootCycle(phase+(side==='L'?0:.5)),foot=m.joints.find(j=>j.name==='leg'+side+'Foot'),matrix=matrices.get(foot.id).elements;
   assert(Math.abs(matrix[13]-(.08+cycle.lift))<.002,`${name} ${side} height ${i}: ${matrix[13]}`);assert(Math.abs(matrix[14]-cycle.z)<.002,`${side} stride ${i}`);
   assert(Math.abs(matrix[5]-1)<1e-8,'foot stays level');
   const knee=m.joints.find(j=>j.name==='leg'+side+'Tip');assert(pose[knee.id].rotation[0]>=0,'knee only bends backward');
  }
  assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0,'feet stay above the ground');
 }
});
test('Scroller locomotion closes its loop without a pose snap',()=>{
 for(const name of ['locomotion','damaged-locomotion']){
  const a=jointMatrices(m,sampleAnimation(m,name,0,{loop:false})),b=jointMatrices(m,sampleAnimation(m,name,m.animations.find(c=>c.id===name).duration,{loop:false}));
  for(const j of m.joints)a.get(j.id).elements.forEach((v,i)=>assert(Math.abs(v-b.get(j.id).elements[i])<1e-8));
 }
});

test('Scroller stance stays planted in world space and blocked movement does not advance gait',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js'),{moveCreature}=await import('../../src/creatures/RosterMotion.js');
 const e=new Creature('scroller',0,0);e.facing=1;e.moving=true;e.creatureState.phase='idle';
 const ys=m.vertices.map(v=>v.position[1]),fit=e.height/(Math.max(...ys)-Math.min(...ys)),foot=m.joints.find(j=>j.name==='legLFoot');
 const z=()=>e.x+jointMatrices(m,sampleAnimation(m,'locomotion',e.getModelSceneVisual().time)).get(foot.id).elements[14]*fit;
 const start=z();for(let i=0;i<10;i++){moveCreature(e,.5,{});assert(Math.abs(z()-start)<.02);}
 const time=e.getModelSceneVisual().time;moveCreature(e,10,{creaturePositionClear:()=>false});assert.equal(e.getModelSceneVisual().time,time);
});

test('Scroller attacks plant anticipation, reach during contact, and recover without floor penetration',()=>{
 for(const name of ['attack-lunge','attack-grab']){
  const clip=m.animations.find(c=>c.id===name),open=clip.events.find(e=>e.type==='attack-window-open').time,close=clip.events.find(e=>e.type==='attack-window-close').time;
  const arm=m.joints.find(j=>j.name==='armLTip'),position=t=>jointMatrices(m,sampleAnimation(m,name,t,{loop:false})).get(arm.id).elements;
  assert(position(open+(close-open)*.5)[14]>position(open*.8)[14]+.15,'arm reaches forward in active window');
  for(let t=0;t<clip.duration;t+=1/120){
   const pose=sampleAnimation(m,name,t,{loop:false}),matrices=jointMatrices(m,pose);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>-.002,`${name} above floor at ${t}`);
   for(const side of ['L','R']){const foot=m.joints.find(j=>j.name==='leg'+side+'Foot'),p=matrices.get(foot.id).elements;if(t<open)assert(Math.abs(p[13]-.08)<.002,'windup is grounded');assert(Math.abs(p[5]-1)<1e-8);}
  }
  const start=jointMatrices(m,sampleAnimation(m,name,0,{loop:false})),end=jointMatrices(m,sampleAnimation(m,name,clip.duration,{loop:false}));
  for(const j of m.joints)start.get(j.id).elements.forEach((v,i)=>assert(Math.abs(v-end.get(j.id).elements[i])<1e-8,'recovers to starting pose'));
 }
});

test('Scroller presents its screen during the pulse while keeping both feet planted',()=>{
 const clip=m.animations.find(c=>c.id==='attack-disorient'),head=m.joints.find(j=>j.name==='head');
 const start=sampleAnimation(m,clip.id,0,{loop:false}),active=sampleAnimation(m,clip.id,1.15,{loop:false});assert(active[head.id].rotation[0]<start[head.id].rotation[0]-.1);
 for(let t=0;t<clip.duration;t+=1/120){const pose=sampleAnimation(m,clip.id,t,{loop:false}),matrices=jointMatrices(m,pose);for(const side of ['L','R']){const foot=m.joints.find(j=>j.name==='leg'+side+'Foot');assert(Math.abs(matrices.get(foot.id).elements[13]-.08)<.002);}}
});

test('Scroller elbows and knees use connected surfaces with normalized blended skin weights',()=>{
 const vertices=new Map(m.vertices.map(v=>[v.id,v]));
 for(const name of ['armL','armR','legL','legR']){
  const bones=new Set(m.joints.filter(j=>j.name===name||j.name===name+'Tip').map(j=>j.id));
  const faces=m.faces.filter(f=>f.vertices.every(id=>vertices.get(id).weights.every(w=>bones.has(w.joint))));
  assert(faces.length>0);assert.equal(new Set(faces.map(f=>f.uvIsland)).size,1,`${name} is one continuous limb surface`);
  const ids=new Set(faces.flatMap(f=>f.vertices));assert([...ids].some(id=>vertices.get(id).weights.length===2),'joint rings blend both bones');
  for(const id of ids)assert(Math.abs(vertices.get(id).weights.reduce((sum,w)=>sum+w.weight,0)-1)<1e-8);
  const neighbors=new Map([...ids].map(id=>[id,new Set()]));for(const face of faces)for(const a of face.vertices)for(const b of face.vertices)neighbors.get(a).add(b);
  const visited=new Set(),queue=[...ids].slice(0,1);while(queue.length){const id=queue.pop();if(visited.has(id))continue;visited.add(id);queue.push(...[...neighbors.get(id)].filter(n=>!visited.has(n)));}assert.equal(visited.size,ids.size,'no detached upper/lower section');
 }
});

test('Scroller hands have four articulated fingers and a thumb per side, curling only into the palm',()=>{
 for(const side of ['L','R']){
  const hand=m.joints.find(j=>j.name==='arm'+side+'Hand');assert(hand);
  for(const digit of ['Finger0','Finger1','Finger2','Finger3','Thumb']){
   const j=m.joints.find(j=>j.name==='arm'+side+digit);assert(j);assert.equal(j.parent,hand.id);
   assert(m.vertices.some(v=>v.weights.some(w=>w.joint===j.id)));
   const open=sampleAnimation(m,'attack-grab',.7,{loop:false})[j.id],closed=sampleAnimation(m,'attack-grab',1,{loop:false})[j.id],released=sampleAnimation(m,'attack-grab',2.05,{loop:false})[j.id];
   assert(closed.rotation[0]>open.rotation[0]+.05);assert(Math.abs(released.rotation[0])<1e-8);
  }
 }
});
