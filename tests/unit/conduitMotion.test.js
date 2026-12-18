import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {moveCreature} from '../../src/creatures/RosterMotion.js';
const e=new Creature('conduit',0,0),m=e.inspectionModel;
test('Conduit rollers stay level throughout a closed segmented locomotion loop',()=>{
 for(const name of ['locomotion','damaged-locomotion']){
  for(let i=0;i<=120;i++){
   const pose=sampleAnimation(m,name,i/60,{loop:false}),matrices=jointMatrices(m,pose);
   for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-.12)<1e-8);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
  }
  const start=jointMatrices(m,sampleAnimation(m,name,0,{loop:false})),end=jointMatrices(m,sampleAnimation(m,name,2,{loop:false}));
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(start.get(j.id).elements[i]-end.get(j.id).elements[i])<1e-8);
 }
});
test('Every Conduit coupling blends its adjoining segments and damaged locomotion flexes less',()=>{
 for(let n=1;n<7;n++){
  const a=m.joints.find(j=>j.name==='segment'+(n-1)),b=m.joints.find(j=>j.name==='segment'+n);
  assert(m.vertices.some(v=>v.weights.some(w=>w.joint===a.id)&&v.weights.some(w=>w.joint===b.id)));
 }
 const j=m.joints.find(j=>j.name==='segment0'),normal=sampleAnimation(m,'locomotion',.5)[j.id],damaged=sampleAnimation(m,'damaged-locomotion',.5)[j.id];
 assert(Math.abs(damaged.rotation[1])<Math.abs(normal.rotation[1])*.5);
});
test('Conduit wave and rollers follow accepted travel and retain wheel orientation across attack changes',()=>{
 const e=new Creature('conduit',0,0);e.facing=1;e.moving=true;e.creatureState.phase='idle';
 moveCreature(e,19,{});const visual=e.getModelSceneVisual();assert.equal(visual.time,.5);assert(e.wheelAngle>0);
 const angle=e.wheelAngle;moveCreature(e,10,{creaturePositionClear:()=>false});assert.equal(e.wheelAngle,angle);assert.equal(e.getModelSceneVisual().time,.5);
 const wheel=m.joints.find(j=>j.name==='wheelL0');const rotation=visual.pose[wheel.id].rotation;
 e.creatureState.attack='lunge';assert.deepEqual(e.getModelSceneVisual().pose[wheel.id].rotation,rotation);
 moveCreature(e,-19,{});assert(Math.abs(e.wheelAngle)<1e-8);assert(Math.abs(e.conduitTravel)<1e-8);
});

test('Conduit attack curves stay grounded and restrict grabs and lunges to the front assembly',()=>{
 const front=m.joints.find(j=>j.name==='segment6');
 const curves=[];
 for(const attack of e.creatureDefinition.attacks){
  const name='attack-'+attack.id,clip=m.animations.find(c=>c.id===name);
  const activePose=sampleAnimation(m,name,attack.anticipation+attack.active*.7,{loop:false});curves.push([activePose[front.id].rotation,activePose[m.joints.find(j=>j.name==='tool').id].rotation]);
  assert.deepEqual(clip.events.map(event=>event.time),[attack.anticipation,attack.anticipation+attack.active]);
  for(let i=0;i<=100;i++){
   const pose=sampleAnimation(m,name,clip.duration*i/100,{loop:false}),matrices=jointMatrices(m,pose);
   for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-.12)<1e-8);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0);
  }
  const end=jointMatrices(m,sampleAnimation(m,name,clip.duration,{loop:false})),idle=jointMatrices(m,sampleAnimation(m,'idle',0));
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(end.get(j.id).elements[i]-idle.get(j.id).elements[i])<1e-8);
 }
 assert.equal(new Set(curves.map(q=>JSON.stringify(q))).size,4);
 for(const name of ['emerge','constrict','lunge'])assert(m.attackCollision[name].every(s=>s.component==='front-link'&&!m.joints.find(j=>j.id===s.joint).name.startsWith('wheel')));
});

test('Disabling the Conduit front assembly removes its grab, emergence and lunge choices',async()=>{
 const {createCreatureState,applyCreatureHit,drainCreatureEvents}=await import('../../src/creatures/CreatureCombat.js');
 const {tickCreatureBehavior}=await import('../../src/creatures/CreatureBehavior.js');
 const state=createCreatureState('conduit');applyCreatureHit(state,{weapon:'chainsaw',componentId:'front-link',power:100});assert(state.components['front-link'].failed);
 state.phase='idle';const selected=[];
 for(let i=0;i<900;i++){
  tickCreatureBehavior(state,1/60,{distance:30,visible:true,direction:1});
  for(const event of drainCreatureEvents(state))if(event.type==='telegraph')selected.push(state.attack);
 }
 assert(selected.length>=3);assert(selected.every(id=>id==='body-sweep'));
});

test('Conduit constriction requires front contact; touching its rear cannot grab Rob',async()=>{
 const {creatureComponentRects}=await import('../../src/creatures/CreatureContacts.js');
 for(const touching of [false,true]){
  const owner=new Creature('conduit',100,100);owner.facing=1;owner.creatureState.phase='active';owner.creatureState.attack='constrict';owner.attackClock=1.3;
  owner.window={attack:'constrict',remaining:.2,damage:1,range:85,hit:false};
  const shapes=touching?owner.inspectionModel.attackCollision.constrict:owner.inspectionModel.collision.shapes.filter(s=>s.component==='rear-link');
  const box=creatureComponentRects(owner.inspectionModel,owner.getModelSceneVisual(),shapes)[0],rect={x:box.x+box.w*.5,y:box.y+box.h*.5,w:1,h:1};
  let hits=0;const player={x:rect.x,y:rect.y,rect,takeDamage:()=>hits++};owner.update(0,player,{canSeePlayer:()=>true});
  assert.equal(hits,touching?1:0);assert.equal(!!player.creatureRestraint,touching);
 }
});

test('Conduit shutdown settles without floor penetration and has a stationary post-defeat pose',()=>{
 for(const name of ['defeat','post-defeat','stagger','light-hit','heavy-hit','chainsaw-contact','flame-contact','component-failure']){
  const clip=m.animations.find(c=>c.id===name);
  for(let i=0;i<=100;i++){
   const pose=sampleAnimation(m,name,clip.duration*i/100,{loop:false}),matrices=jointMatrices(m,pose);
   assert(Math.min(...skinVertices(m,pose).map(v=>v.position[1]))>=0,name);
   for(const j of m.joints.filter(j=>j.name.startsWith('wheel')))assert(Math.abs(matrices.get(j.id).elements[13]-.12)<1e-8);
  }
 }
 const end=jointMatrices(m,sampleAnimation(m,'defeat',1.8,{loop:false}));
 for(const time of [0,.5,1.5,2]){
  const held=jointMatrices(m,sampleAnimation(m,'post-defeat',time,{loop:false}));
  for(const j of m.joints)for(let i=0;i<16;i++)assert(Math.abs(end.get(j.id).elements[i]-held.get(j.id).elements[i])<1e-8);
 }
});

test('Live Conduit damage adds a temporary segment reaction without changing attack timing',()=>{
 const owner=new Creature('conduit',0,0);owner.creatureState.phase='active';owner.creatureState.attack='body-sweep';owner.attackClock=1.1;
 owner.contactComponents=[owner.componentRects().find(r=>r.component==='front-link')];owner.damage(.2,'chainsaw');assert.equal(owner.conduitContact.clip,'chainsaw-contact');owner.conduitContact.time=.1;
 const reacted=owner.getModelSceneVisual(),base=sampleAnimation(m,'attack-body-sweep',1.1),front=m.joints.find(j=>j.name==='segment6');
 assert.notDeepEqual(reacted.pose[front.id].rotation,base[front.id].rotation);assert.equal(reacted.time,1.1);assert.equal(owner.creatureState.attack,'body-sweep');
 owner.conduitContact.time=.5;const settled=owner.getModelSceneVisual();assert.deepEqual(settled.pose[front.id].rotation,base[front.id].rotation);
});
