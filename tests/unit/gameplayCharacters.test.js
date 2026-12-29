import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../../src/vendorBridge/three.js';
import {createGameplayRig,applyGameplayPose,chainsawCutAngle,gameplayWalkCycleTime,gameplaySprintTime,reachGameplayFoot,alignHeadKickFoot,sampleSprintFoot,gameplayGroundPeriod,landingCompression,groundTurnWeight} from '../../src/characters/GameplayCharacterAnimation.js';
import {gameplayLocomotion,gameplayVisualState,GAMEPLAY_CLIPS,GAMEPLAY_CHARACTERS} from '../../src/characters/GameplayCharacterCatalog.js';
import {sampleFinisher} from '../../src/combat/CombatChoreography.js';
import {normalizeActorEquipment,DEFAULT_ACTOR_EQUIPMENT} from '../../src/characters/ActorEquipment.js';
import {defaultJointRotationLimits,clampJointRotation} from '../../src/model3d/ModelRig.js';
import {ensureActorDefinition} from '../../src/content/actorEditorData.js';
import {createBuiltInActorDefinition,mergeBuiltInActorOverride} from '../../src/content/builtinActorOverrides.js';
import {normalizeItemDocument} from '../../src/items/ItemDocument.js';
function rigFromGLB(url){
 const bytes=fs.readFileSync(url),doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12))),joints=new Set(doc.skins.flatMap(s=>s.joints));
 const nodes=doc.nodes.map((n,i)=>{const b=joints.has(i)?new T.Bone():new T.Group();b.name=n.name||'';if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(b.position,b.quaternion,b.scale);else{if(n.translation)b.position.fromArray(n.translation);if(n.rotation)b.quaternion.fromArray(n.rotation);if(n.scale)b.scale.fromArray(n.scale);}return b;});
 doc.nodes.forEach((n,i)=>(n.children||[]).forEach(j=>nodes[i].add(nodes[j])));const root=new T.Group();doc.scenes[doc.scene||0].nodes.forEach(i=>root.add(nodes[i]));return createGameplayRig(root);
}
test('attack overlays preserve movement and hurt/death interrupt weapons',()=>{
 const e={state:'jump',onGround:false,vy:-2,flamethrowerFiring:true};
 assert.equal(gameplayVisualState(e),'flamethrower');assert.equal(gameplayLocomotion(e),'jump');
 assert.equal(gameplayVisualState({...e,hurtTimer:1}),'hurt');assert.equal(gameplayVisualState({...e,dead:true}),'dead');
 assert.equal(gameplayVisualState({ignitirFiring:true,revving:true}),'ignitir');
});
test('built-in actors preserve sockets, item references and all gameplay clips through save roundtrip',()=>{
 for(const id of ['player','companion']){const actor=ensureActorDefinition(JSON.parse(JSON.stringify(createBuiltInActorDefinition(id))));assert.deepEqual(actor.equipment,id==='companion'?[]:normalizeActorEquipment(DEFAULT_ACTOR_EQUIPMENT));for(const state of actor.states)assert.ok(state.animation.model?.ref);}
});
for(const [name,asset] of Object.entries(GAMEPLAY_CHARACTERS))test(name+' crouches with planted feet, jumps and continuously changes idle pose',()=>{
 const rig=rigFromGLB(asset.url),position=name=>rig.bones.get(name).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{time:0});const foot=position('foot_L'),hip=position('root'),head=rig.bones.get('head').quaternion.clone();
 applyGameplayPose(rig,{state:'idle',time:1});assert.ok(head.angleTo(rig.bones.get('head').quaternion)>.005);
 applyGameplayPose(rig,{state:'crouch',time:.35});assert.ok(Math.abs(position('foot_L').y-foot.y)<.025);assert.ok(position('root').y<hip.y-.2);
 applyGameplayPose(rig,{state:'jump',time:.35});assert.ok(position('foot_L').y>foot.y+.18);
 applyGameplayPose(rig,{state:'dead',time:1});assert.ok(rig.bones.get('root').quaternion.angleTo(new T.Quaternion())>1);
 for(const bone of rig.bones.values())assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
});

test('native rigs buckle over supported feet, drop, and hold the death pose independent of unrelated clocks',()=>{
 assert.deepEqual(GAMEPLAY_CLIPS.dead,{duration:1,loop:false});
 for(const [label,{url}] of Object.entries(GAMEPLAY_CHARACTERS))for(const facing of [-1,1]){
  const rig=rigFromGLB(url),point=n=>rig.root.worldToLocal(rig.bones.get(n).getWorldPosition(new T.Vector3()));
  const sample=(time,gaitTime=time)=>applyGameplayPose(rig,{state:'dead',locomotion:'dead',time,gaitTime,facing});
  const keys=['root','spine02','spine03','head','lowerleg01_L','lowerleg01_R','foot_L','foot_R','wrist_L','wrist_R'];
  const snapshot=()=>[...rig.bones.values()].map(b=>[...b.position.toArray(),...b.quaternion.toArray()]);
  sample(0);const pelvis=point('root'),feet=['foot_L','foot_R'].map(point),knee=point('lowerleg01_L');
  sample(.15);
  assert.ok(point('root').y<pelvis.y-.07,label+' first buckles instead of standing rigidly');
  assert.ok(point('lowerleg01_L').distanceTo(knee)>.04,label+' knees yield visibly');
  assert.ok(feet.every((x,i)=>x.distanceTo(point(i?'foot_R':'foot_L'))<.045),label+' plants both feet during early collapse');
  sample(.9);
  assert.ok(point('root').y<pelvis.y-.55,label+' ends on the ground, not a standing tilt');
  assert.ok(point('head').z<point('root').z-.32,label+' falls backward');
  let prev=keys.map(point);
  for(let i=55;i<=60;i++){
   sample(i/60);const current=keys.map(point);
   assert.ok(current.every((x,j)=>x.distanceTo(prev[j])<.14),label+' contact and settle should not snap');
   prev=current;
  }
  const terminal=snapshot();
  for(const name of ['foot_L','foot_R','wrist_L','wrist_R'])assert.ok(point(name).y<.16,label+' settles '+name+' rather than leaving it raised');
  sample(2,5.05);assert.deepEqual(snapshot(),terminal);
  sample(9,17.07);assert.deepEqual(snapshot(),terminal);
 }
});

test('runtime death inherits the displayed pose, uses elapsed death time and holds; direct preview scrubs exactly',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const asset=GAMEPLAY_CHARACTERS['Cait Winter'];
 const build=()=>new NativeGameplayCharacter({descriptor:{actor:'companion'},gltf:{scene:rigFromGLB(asset.url).root,animations:[new T.AnimationClip('secondary-motion-purple',1,[]),new T.AnimationClip('secondary-rest-purple',1,[])]}});
 const c=build(),p=build(),q=build();
 const draw=(entry,time,state,extra={})=>entry.update({time,animationState:state,locomotion:state,velocityX:state==='run'?180:0,...extra},()=>null);
 const pose=entry=>[...entry.rig.bones.values()].map(b=>[...b.position.toArray(),...b.quaternion.toArray()]);
 draw(c,4,'run');draw(c,4.2,'run');const before=pose(c);assert.ok(c.secondaryActiveAction);
 draw(c,4.25,'dead',{mechanicalCutWeight:1});
 for(const [i,value] of pose(c).entries())assert.ok(value.every((x,j)=>Math.abs(x-before[i][j])<1e-8));
 assert.equal(c.secondaryActiveAction,null);
 draw(c,4.70,'dead',{mechanicalCutWeight:1});const moving=pose(c);
 draw(c,5.25,'dead',{mechanicalCutWeight:1});const terminal=pose(c);
 assert.notDeepEqual(moving,terminal);
 draw(c,50,'dead',{mechanicalCutWeight:1});assert.deepEqual(pose(c),terminal);
 draw(p,1,'dead',{preview:true});assert.deepEqual(pose(p),terminal);
 draw(p,.34,'dead',{preview:true});draw(q,.34,'dead',{preview:true});assert.deepEqual(pose(p),pose(q));
 [c,p,q].forEach(e=>e.dispose());
});

test('item definitions share the flame-saw model and persist grip/muzzle data',()=>{
 const items=JSON.parse(fs.readFileSync(new URL('../../src/content/items.json',import.meta.url),'utf8'));
 const list=Array.isArray(items)?items:items.items;
 const saw=normalizeItemDocument(list.find(i=>i.id==='flame-saw')),flame=normalizeItemDocument(list.find(i=>i.id==='flamethrower'));
 assert.equal(saw.model.ref,flame.model.ref);assert.deepEqual(saw.held.modes,['chainsaw','flamethrower']);
 assert.deepEqual(normalizeItemDocument(JSON.parse(JSON.stringify(saw))).held,saw.held);
});

test('chainsaw makes one 45-degree cut then loops between zero and 15 degrees',()=>{
 assert.ok(Math.abs(chainsawCutAngle(0)-Math.PI/4)<1e-9);
 assert.ok(Math.abs(chainsawCutAngle(.55))<1e-9);
 let previous=chainsawCutAngle(0);
 for(let t=.01;t<=.55;t+=.01){const next=chainsawCutAngle(t);assert.ok(next<=previous);previous=next;}
 assert.ok(Math.abs(chainsawCutAngle(.85)-Math.PI/12)<1e-9);
 for(let t=.55;t<8;t+=.01){assert.ok(chainsawCutAngle(t)>=0&&chainsawCutAngle(t)<=Math.PI/12+1e-9);}
 assert.ok(Math.abs(chainsawCutAngle(1.15))<1e-9);
});
for(const [name,asset] of Object.entries(GAMEPLAY_CHARACTERS))test(name+' uses a lower heavy grip and running legs during a cut',()=>{
 const rig=rigFromGLB(asset.url),position=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{weaponMode:'ignitir'});const pistol=position('wrist_R');
 applyGameplayPose(rig,{weaponMode:'chainsaw'});const heavy=position('wrist_R');
 assert.ok(heavy.y<pistol.y-.08);assert.ok(heavy.z<pistol.z-.12);
 applyGameplayPose(rig,{state:'chainsaw',locomotion:'run',time:0,gaitTime:GAMEPLAY_CLIPS.run.duration/4});const knee=position('lowerleg01_L'),foot=position('foot_L');
 const pose=applyGameplayPose(rig,{state:'chainsaw',locomotion:'run',time:.55,gaitTime:GAMEPLAY_CLIPS.run.duration*3/4});
 assert.ok(Math.abs(pose.pitch)<1e-9);
 assert.ok(position('lowerleg01_L').distanceTo(knee)>.1);
 assert.ok(position('foot_L').distanceTo(foot)>.2);
 for(const bone of rig.bones.values())assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
});

test('dash has a deeper forward lean and lower center than running',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 applyGameplayPose(rig,{state:'run',time:0});const run=rig.bones.get('root').quaternion.clone(),height=rig.bones.get('root').position.y;
 applyGameplayPose(rig,{state:'dash',time:0});assert.ok(rig.bones.get('root').quaternion.angleTo(run)>.15);assert.ok(rig.bones.get('root').position.y<height-.08);
});

test('sprinting twists shoulders and braces arms while maintaining the shared support grip',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle'});const idleArm=rig.bones.get('lowerarm01_R').quaternion.clone();
 applyGameplayPose(rig,{state:'flamethrower',locomotion:'run',time:0,gaitTime:.09/.7});const shoulders=rig.bones.get('spine02').quaternion.clone();
 assert.ok(rig.bones.get('lowerarm01_R').quaternion.angleTo(idleArm)>.2);
 const offset=pos('wrist_L').sub(pos('wrist_R'));
 assert.ok(offset.distanceTo(new T.Vector3(.10,.20,.13))<.01);
 applyGameplayPose(rig,{state:'flamethrower',locomotion:'run',time:0,gaitTime:.27/.7});
 assert.ok(rig.bones.get('spine02').quaternion.angleTo(shoulders)>.2);
});

for(const [name,asset] of Object.entries(GAMEPLAY_CHARACTERS))test(name+' swings both hands with the heavy weapon throughout the dash',()=>{
 const rig=rigFromGLB(asset.url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 const a=applyGameplayPose(rig,{state:'dash',time:0}),right=pos('wrist_R'),left=pos('wrist_L');
 const b=applyGameplayPose(rig,{state:'dash',time:.2});
 assert.ok(right.z-pos('wrist_R').z>.25,'trigger hand swings clearly while retaining the saw grip');
 assert.ok(left.z-pos('wrist_L').z>.2);
 for(let time=0;time<.4;time+=.02){
  const pose=applyGameplayPose(rig,{state:'dash',time});
  const grip=new T.Vector3(.10,.20,.13).applyEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
  assert.ok(pos('wrist_L').sub(pos('wrist_R')).distanceTo(grip)<.01);
 }
 const direction=pose=>new T.Vector3(0,0,1).applyEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
 const start=direction(a),end=direction(b);
 assert.ok(start.distanceTo(new T.Vector3(Math.sin(5*Math.PI/180),0,Math.cos(5*Math.PI/180)))<1e-9);
 assert.ok(end.distanceTo(new T.Vector3(Math.cos(20*Math.PI/180),-Math.sin(20*Math.PI/180),0))<1e-9);
 for(const facing of [-1,1])for(const gaitTime of [0,.1,.2,.3,.4]){
  const pose=applyGameplayPose(rig,{state:'dash',time:0,gaitTime,facing});
  const forward=direction(pose),stride=(1-Math.cos(gameplaySprintTime(gaitTime)*Math.PI*2/.28))/2;
  assert.ok(Math.abs(Math.atan2(forward.x,forward.z)-(5+85*stride)*Math.PI/180)<1e-9);
  assert.ok(Math.abs(Math.asin(-forward.y)-20*stride*Math.PI/180)<1e-9);
 }
 applyGameplayPose(rig,{state:'dash',time:.1});const side=pos('wrist_R');
 applyGameplayPose(rig,{state:'dash',time:.3});assert.ok(side.x-pos('wrist_R').x>.18);
 applyGameplayPose(rig,{state:'dash',time:0});const high=pos('wrist_R');
 applyGameplayPose(rig,{state:'dash',time:.2});assert.ok(high.y-pos('wrist_R').y>.28);
 const cut=applyGameplayPose(rig,{state:'chainsaw',locomotion:'dash',time:0,gaitTime:.2});
 assert.ok(direction(cut).distanceTo(end)<1e-9);
 assert.ok(pos('wrist_L').sub(pos('wrist_R')).distanceTo(new T.Vector3(.10,.20,.13).applyEuler(new T.Euler(cut.pitch,cut.yaw,cut.roll)))<.01);
});

for(const [name,asset] of Object.entries(GAMEPLAY_CHARACTERS))test(name+' matches the reference waist-height weapon hold and raises it to attack',()=>{
 const rig=rigFromGLB(asset.url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 const idle=applyGameplayPose(rig,{state:'idle'}),heading=new T.Euler(idle.pitch,idle.yaw,idle.roll);
 const blade=new T.Vector3(0,0,1).applyEuler(heading);
 assert.ok(blade.y>0&&blade.y<.15);assert.ok(blade.z>.98);
 const grip=new T.Vector3(.12,-.025,.38).applyEuler(heading);
 assert.ok(pos('wrist_L').sub(pos('wrist_R')).distanceTo(grip)<.01);
 const attack=applyGameplayPose(rig,{state:'chainsaw',time:0});
 assert.equal(attack.yaw,0);assert.ok(attack.pitch<0);
 const pistol=applyGameplayPose(rig,{state:'idle',weaponMode:'ignitir'});
 assert.equal(pistol.pitch,0);assert.equal(pistol.yaw,0);
});

for(const [name,asset] of Object.entries(GAMEPLAY_CHARACTERS))test(name+' raises both arms and releases the support grip while falling',()=>{
 const rig=rigFromGLB(asset.url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'fall',time:.2});
 const right=pos('wrist_R'),left=pos('wrist_L'),head=pos('head');
 assert.ok(right.y>head.y+.1);assert.ok(left.y>head.y+.1);
 assert.ok(left.distanceTo(right)>.45);
 const pose=applyGameplayPose(rig,{state:'fall',time:.5});
 assert.ok(pose.pitch<0);assert.ok(pose.yaw<0);
 applyGameplayPose(rig,{state:'land',time:.1});
 assert.ok(pos('wrist_R').y<right.y-.5);assert.ok(pos('wrist_L').y<left.y-.4);
});

test('crouch movement is slower immediately and restores speed on release',async()=>{
 const {default:Player}=await import('../../src/entities/Player.js');
 const player=new Player(0,0);player.onGround=true;player.moveAndCollide=()=>{};
 const held=new Set(['right','down']),input={isDown:k=>held.has(k),isGamepadDown:()=>false,wasPressed:()=>false};
 const world={tileSize:32,getTile:()=>'.',isOneWay:()=>false,isHazard:()=>false};
 player.update(1/60,input,world);assert.equal(player.vx,player.speed*.4);assert.equal(gameplayLocomotion(player),'crouchWalk');assert.equal(gameplayVisualState(player),'crouch');
 held.delete('right');player.update(1/60,input,world);assert.equal(player.vx,0);assert.equal(gameplayLocomotion(player),'crouch');
 held.delete('down');held.add('right');player.update(1/60,input,world);assert.equal(player.vx,player.speed);
});
test('crouch walk stays low while stepping and supports firing',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle'});const standing=pos('root');
 applyGameplayPose(rig,{state:'crouch',locomotion:'crouchWalk',time:.225});const foot=pos('foot_L');
 assert.ok(pos('root').y<standing.y-.2);
 applyGameplayPose(rig,{state:'flamethrower',locomotion:'crouchWalk',time:.675});
 assert.ok(pos('foot_L').distanceTo(foot)>.06);assert.ok(pos('root').y<standing.y-.2);
});
test('Flame Saw has a broadsword-length blade and a pilot at the nozzle',async()=>{
 const {builtinWeaponModel}=await import('../../src/characters/WeaponModels.js');const model=builtinWeaponModel('Flame Saw');
 assert.ok(Math.max(...model.vertices.map(v=>v.position[2]))>1.19);
 const pilot=model.materials.find(m=>m.name==='Pilot flame');assert.ok(pilot);
 assert.ok(model.faces.some(f=>f.material===pilot.id));
 for(const id of ['tank','brass','chain','body','pilot-core'])assert.ok(model.faces.some(f=>f.material===id));
 assert.ok(model.vertices.every(v=>v.position.every(Number.isFinite)));
});

for(const [name,asset] of Object.entries(GAMEPLAY_CHARACTERS))test(name+' idles with separated bent legs and breathes without sliding feet',()=>{
 const rig=rigFromGLB(asset.url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle',time:0});const l=pos('foot_L'),r=pos('foot_R'),chest=rig.bones.get('spine02').quaternion.clone(),hip=pos('root');
 assert.ok(l.x-r.x>.19&&l.x-r.x<.23);assert.ok(l.z-r.z>.5);
 const knee=pos('lowerleg01_L');
 assert.ok(Math.PI-pos('upperleg01_L').sub(knee).angleTo(l.clone().sub(knee))>.2);
 applyGameplayPose(rig,{state:'idle',time:1});
 assert.ok(pos('foot_L').distanceTo(l)<.01);assert.ok(pos('foot_R').distanceTo(r)<.01);
 assert.ok(chest.angleTo(rig.bones.get('spine02').quaternion)>.02);assert.ok(pos('root').y-hip.y>.005);
});

test('chest faces the camera in both travel directions without reversing the weapon',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const facing of [-1,1]){
  rig.root.rotation.y=facing*Math.PI/2;
  const pose=applyGameplayPose(rig,{state:'idle',facing});
  const chest=new T.Vector3(0,0,1).applyQuaternion(rig.bones.get('spine01').getWorldQuaternion(new T.Quaternion()));
  assert.ok(Math.abs(Math.atan2(chest.z,chest.x*facing)-Math.PI/4)<.04);
  const hips=new T.Vector3(0,0,1).applyQuaternion(rig.bones.get('root').getWorldQuaternion(new T.Quaternion()));
  assert.ok(Math.abs(Math.atan2(hips.z,hips.x*facing)-Math.atan2(chest.z,chest.x*facing))<.02,'hips are square with shoulders');
  const rear=facing<0?'L':'R',position=n=>rig.root.worldToLocal(rig.bones.get(n).getWorldPosition(new T.Vector3()));
  const hip=position('upperleg01_'+rear),knee=position('lowerleg01_'+rear),ankle=position('foot_'+rear);
  const bend=Math.PI-hip.clone().sub(knee).angleTo(ankle.clone().sub(knee));
  assert.ok(ankle.z<-.35&&ankle.z>-.40&&bend>.1&&bend<.4,'rear leg reaches back with a slight knee bend');
  const gaze=new T.Vector3(0,0,1).applyQuaternion(rig.bones.get('head').getWorldQuaternion(new T.Quaternion()));
  assert.ok(gaze.x*facing>.98);
  const wrist=rig.root.worldToLocal(rig.bones.get('wrist_R').getWorldPosition(new T.Vector3()));
  assert.ok(wrist.x<-.18&&Math.abs(wrist.z)<.08,'trigger grip is beside the hip');
  const weapon=new T.Vector3(0,0,1).applyEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll)).applyQuaternion(rig.root.quaternion);
  assert.ok(weapon.x*facing>.95);
 }
});

test('landing brace reaches the ground and running landing stays upright',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle'});const ground=pos('foot_L').y;
 applyGameplayPose(rig,{state:'landBrace',time:.28});
 assert.ok(pos('wrist_L').y<ground+.16,'free hand reaches the landing surface');
 assert.ok(pos('wrist_R').y<pos('upperarm01_R').y+.05,'saw arm bends down beside the torso instead of floating above it');
  assert.ok(pos('wrist_R').y>pos('foot_L').y+.35,'saw hand remains clear of the landing surface');
  assert.ok(applyGameplayPose(rig,{state:'landBrace',time:.28}).pitch>.75,'chainsaw angles down into the impact brace');
 for(let t=0;t<=.42;t+=.03){
  applyGameplayPose(rig,{state:'landRun',time:t});
  assert.ok(pos('head').y>pos('root').y,'stagger stays upright');
  for(const bone of rig.bones.values())assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
 }
});

test('stationary heavy attacks retain idle footing and hips with an underside support grip',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 for(const facing of [-1,1]){
  applyGameplayPose(rig,{state:'idle',facing,gaitTime:0});
  const feet=['L','R'].map(s=>pos('foot_'+s)),hip=pos('root'),hips=rig.bones.get('root').quaternion.clone();
  for(const state of ['chainsaw','flamethrower'])for(const time of [0,.275,.55]){
   const pose=applyGameplayPose(rig,{state,locomotion:'idle',weaponMode:state,facing,time,gaitTime:0});
   assert.ok(pos('root').distanceTo(hip)<.001);
   assert.ok(rig.bones.get('root').quaternion.angleTo(hips)<.001);
   ['L','R'].forEach((s,i)=>assert.ok(pos('foot_'+s).distanceTo(feet[i])<.001));
   const support=new T.Vector3(.12,-.025,.38).applyEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
   assert.ok(pos('wrist_L').sub(pos('wrist_R')).distanceTo(support)<.01,JSON.stringify({facing,state,time,error:pos('wrist_L').sub(pos('wrist_R')).distanceTo(support)}));
  }
 }
});


test('jump blends continuously through the apex using actual vertical velocity',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 let previous=null,first=null;
 for(let vy=-250;vy<=300;vy+=5){
  const state=vy<0?'jump':'fall';
  const pose=applyGameplayPose(rig,{state,velocityY:vy,time:0,gaitTime:.5});
  const hand=pos('wrist_R');
  if(previous){assert.ok(hand.distanceTo(previous.hand)<.04);assert.ok(Math.abs(pose.pitch-previous.pitch)<.04);}
  first??=hand;previous={hand,pitch:pose.pitch};
 }
 assert.ok(previous.hand.y>first.y+.7);
 applyGameplayPose(rig,{state:'chainsaw',locomotion:'fall',velocityY:300,time:.55,gaitTime:.5});
 assert.ok(pos('wrist_R').y<1.5,'airborne attacks retain their weapon pose');
});

 test('gameplay dash attacks use the sideways carry through action and locomotion selection',()=>{
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
  for(const timers of [{dashTimer:.2},{attackLungeTimer:.2}])for(const action of [{attackTimer:.25},{chainsawHeld:true},{revving:true}]){
   const entity={state:'run',onGround:true,...timers,...action};
   const state=gameplayVisualState(entity),locomotion=gameplayLocomotion(entity);
   assert.equal(state,'chainsaw');assert.equal(locomotion,'dash');
   for(const gaitTime of [0,.07,.14,.21]){
    const actual=applyGameplayPose(rig,{state,locomotion,gaitTime,time:.1});
    const expected=applyGameplayPose(rig,{state:'dash',gaitTime,time:.1});
    assert.deepEqual([actual.pitch,actual.yaw,actual.roll],[expected.pitch,expected.yaw,expected.roll]);
   }
  }
  assert.equal(gameplayLocomotion({attackLungeTimer:.2,onGround:false,vy:-100}),'jump');
 });

test('ordinary left/right running uses the full sideways chainsaw sweep',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const facing of [-1,1])for(const gaitTime of [0,.09,.18,.27,.36]){
  const entity={state:'run',onGround:true,vx:200*facing};
  const pose=applyGameplayPose(rig,{state:gameplayVisualState(entity),locomotion:gameplayLocomotion(entity),facing,gaitTime});
  const direction=new T.Vector3(0,0,1).applyEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
  const stride=(1-Math.cos(gameplaySprintTime(gaitTime)*Math.PI*2/.36))/2;
  assert.ok(Math.abs(Math.atan2(direction.x,direction.z)-(5+85*stride)*Math.PI/180)<1e-9);
  assert.ok(Math.abs(Math.asin(-direction.y)-20*stride*Math.PI/180)<1e-9);
 }
});
test('runtime stopping stays in brake until idle and repeated render times do not snap poses',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const scene=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url).root;
 const character=new NativeGameplayCharacter({gltf:{scene,animations:[]}});
 const update=(time,speed)=>character.update({time,animationState:speed>10?'run':'idle',locomotion:speed>10?'run':'idle',velocityX:speed},()=>null);
 update(0,200);update(.02,180);assert.equal(character.state,'brake');
 for(let frame=2;frame<=25;frame++){
  update(frame*.02,180-frame*5);assert.equal(character.state,'brake');
 }
 update(.52,0);assert.equal(character.state,'idle');
 const before=[...character.rig.bones.values()].map(b=>b.quaternion.clone());
 update(.52,0);
 [...character.rig.bones.values()].forEach((b,i)=>assert.ok(b.quaternion.angleTo(before[i])<1e-6));
 update(.54,0);assert.equal(character.state,'idle');
 update(.56,200);assert.equal(character.state,'run');
 character.dispose();
});

test('a steady slower grounded speed releases the native brake and restarts both characters’ stride',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 for(const [ref,actor] of [['Rob Lab Coat','player'],['Cait Winter','companion']]){
  for(const next of ['walk','run']){
   const scene=rigFromGLB(GAMEPLAY_CHARACTERS[ref].url).root;
   const character=new NativeGameplayCharacter({descriptor:{actor},gltf:{scene,animations:[]}});
   const draw=(time,motion,speed)=>character.update({time,animationState:motion,locomotion:motion,velocityX:speed,facing:1},()=>null);
   draw(0,'run',200);draw(.02,next,80);
   assert.equal(character.state,'brake');
   draw(.2,next,80);assert.equal(character.state,'brake','do not skip the planted beat');
   draw(.32,next,80);draw(.7,next,80);
   assert.equal(character.state,next,'a moving actor must not be stuck in the brake pose');
   if(next==='run'){
    const feet=()=>['L','R'].map(side=>character.rig.root.worldToLocal(character.rig.bones.get('foot_'+side).getWorldPosition(new T.Vector3())));
    const before=feet();draw(.79,next,80);
    assert.ok(feet().some((p,i)=>p.distanceTo(before[i])>.02),'moving feet recover a real stride');
   }
   character.dispose();
  }
 }
});

test('secondary character clips settle at rest and follow locomotion state',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const scene=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url).root,geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));
 geometry.morphAttributes.position=[new T.Float32BufferAttribute([0,0,-.01,1,0,0,0,1,0],3),new T.Float32BufferAttribute([0,0,.01,1,0,0,0,1,0],3)];
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial());mesh.name='SecondaryTest';mesh.updateMorphTargets();scene.add(mesh);
 const rest=new T.AnimationClip('secondary-rest',1,[new T.NumberKeyframeTrack('SecondaryTest.morphTargetInfluences',[0,1],[1,0,1,0])]);
 const movement=new T.AnimationClip('secondary-motion',.5,[new T.NumberKeyframeTrack('SecondaryTest.morphTargetInfluences',[0,.5],[0,1,0,1])]);
 const character=new NativeGameplayCharacter({gltf:{scene,animations:[rest,movement]}}),sample=(time,locomotion)=>character.update({time,preview:true,animationState:locomotion,locomotion},()=>null),part=()=>{let found;character.root.traverse(o=>{if(o.name==='SecondaryTest')found=o;});return found;};
 sample(0,'idle');sample(.1,'idle');sample(.2,'idle');assert.ok(part().morphTargetInfluences[0]>.99,'idle should select the settled shape');
 sample(.2,'walk');sample(.3,'walk');sample(.4,'walk');assert.ok(part().morphTargetInfluences[1]>.99,'walking should select the movement-driven shape');
 sample(.4,'idle');sample(.5,'idle');sample(.6,'idle');assert.ok(part().morphTargetInfluences[0]>.99,'stopping should return hair and cloth to rest');
 character.dispose();
});

test('Cait Winter plays her named hair motion clips, including on a dash',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const asset=GAMEPLAY_CHARACTERS['Cait Winter'],bytes=fs.readFileSync(asset.url),doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 const [restName,motionName]=['secondary-rest-purple','secondary-motion-purple'];
 for(const name of [restName,motionName])assert.ok(doc.animations.some(a=>a.name===name&&a.channels.some(c=>c.target.path==='weights')));
 const scene=rigFromGLB(asset.url).root;
 const animation=(name)=>new T.AnimationClip(name,1,[]);
 const character=new NativeGameplayCharacter({gltf:{scene,animations:[animation(restName),animation(motionName)]}});
 const draw=(time,locomotion)=>character.update({time,preview:true,animationState:locomotion,locomotion,weaponMode:'unarmed'},()=>null);
 draw(0,'idle');
 assert.equal(character.secondaryActiveAction?.getClip().name,restName);
 draw(.15,'dash');draw(.23,'dash');
 assert.equal(character.secondaryActiveAction?.getClip().name,motionName);
 assert.equal(character.secondaryActiveAction.getEffectiveTimeScale(),1.55);
 draw(.4,'idle');
 assert.equal(character.secondaryActiveAction?.getClip().name,restName);
 character.dispose();
});

test('sprint contact preserves pole-to-pole reach and glides evenly through planted stance',()=>{
 const f=phase=>sampleSprintFoot(Math.PI*phase,.42,1.08,.30);
 assert.ok(Math.abs(f(0).z-.42)<1e-10);assert.ok(Math.abs(f(1).z+1.08)<1e-10);
 for(const p of [.1,.2,.3,.4,.5,.6,.7,.8,.9])assert.equal(f(p).y,0);
 const distances=[.2,.3,.4,.5,.6,.7].map(p=>f(p).z-f(p+.1).z);
 assert.ok(Math.max(...distances)-Math.min(...distances)<1e-9);
 assert.ok(f(1.5).y>.29&&f(1.75).z>f(1.25).z);
 const h=1e-5;
 for(const p of [0,1,2])for(const k of ['y','z'])assert.ok(Math.abs(f(p+h)[k]-f(p-h)[k])/(2*h)<.02);
});

test('unarmed grounded loop preserves stride phase across gait changes and settles into the current pose',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url);
 const ref=rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url);
 const character=new NativeGameplayCharacter({descriptor:{actor:'companion'},gltf:{scene:rig.root,animations:[]}});
 const draw=(time,state,opts={})=>character.update({time,animationState:state,locomotion:state,velocityX:state==='idle'?0:200,...opts},()=>null);
 const p=(r,n)=>r.root.worldToLocal(r.bones.get(n).getWorldPosition(new T.Vector3()));
 const foot='foot_L';
 const start=4.2,switchTime=start+.34,settled=switchTime+.21;
 draw(start,'run');draw(switchTime-1/60,'run');
 const from=p(character.rig,foot);
 draw(switchTime,'dash');
 assert.ok(from.distanceTo(p(character.rig,foot))<1e-6,'first dash sample should not reset the displayed foot');
 const period=gameplayGroundPeriod('dash'),expectedPhase=.34/gameplayGroundPeriod('run');
 assert.ok(Math.abs(character.groundStride.phase-expectedPhase)<1e-10,'change gait without swapping the planted leg');
 for(let i=1;i<=8;i++)draw(switchTime+.025*i,'dash');
 draw(settled,'dash');
 applyGameplayPose(ref,{state:'dash',gaitTime:settled,groundCycleTime:(expectedPhase*period+settled-switchTime)%period,time:settled-switchTime,held:false,weaponMode:'unarmed',velocityX:200});
 assert.ok(p(character.rig,foot).distanceTo(p(ref,foot))<1e-7,'steady gait is not continually blurred behind the target');
 draw(settled,'jump',{velocityY:-140});
 assert.equal(character.groundStride,null,'takeoff must leave the grounded phase controller');
 draw(start,'run');
 assert.equal(character.groundStride.phase,0,'a backward time seek must not carry stale phase');
 character.dispose();
});

test('ordinary gait loop is independent of frame sampling and seeking keeps preview scrubbing absolute',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 function create(){
  const scene=rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url).root;
  return new NativeGameplayCharacter({descriptor:{actor:'companion'},gltf:{scene,animations:[]}});
 }
 const a=create(),b=create(),other=create(),draw=(c,t,s,preview=false)=>c.update({time:t,animationState:s,locomotion:s,velocityX:200,preview},()=>null);
 for(const [c,n] of [[a,16],[b,40]]){
  for(let i=0;i<n;i++)draw(c,i*.24/n,'walk');
  for(let i=0;i<=n;i++)draw(c,.24+i*.20/n,'run');
 }
 const p=(c)=>c.rig.root.worldToLocal(c.rig.bones.get('foot_L').getWorldPosition(new T.Vector3()));
 assert.ok(p(a).distanceTo(p(b))<1e-8,'same transition clocks at alternate update rates reach identical gait');
 draw(a,1.23,'run',true);draw(other,1.23,'run',true);
 assert.ok(p(a).distanceTo(p(other))<1e-8,'preview seeking bypasses playback history');
 [a,b,other].forEach(c=>c.dispose());
});

test('unarmed stride wraps without jumping and braking eases out of a dash',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const scene=rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url).root;
 const character=new NativeGameplayCharacter({descriptor:{actor:'companion'},gltf:{scene,animations:[]}});
 const draw=(time,state,velocityX)=>character.update({time,animationState:state,locomotion:state,velocityX},()=>null);
 const feet=()=>['L','R'].map(side=>character.rig.root.worldToLocal(character.rig.bones.get('foot_'+side).getWorldPosition(new T.Vector3())));
 const period=gameplayGroundPeriod('run');
 draw(0,'run',200);draw(period-1e-4,'run',200);
 const before=feet();draw(period+1e-4,'run',200);
 assert.ok(feet().every((x,i)=>x.distanceTo(before[i])<.002),'absolute phase wrap keeps both feet continuous');
 draw(.7,'dash',315);draw(.95,'dash',315);const dash=feet();
 draw(.98,'idle',0);
 assert.equal(character.state,'brake');
 assert.ok(feet().every((x,i)=>x.distanceTo(dash[i])<1e-7),'brake inherits the displayed foot pose on the first frame');
 draw(1.20,'idle',0);assert.equal(character.state,'brake');
 draw(1.25,'idle',0);assert.equal(character.state,'idle');
 character.dispose();
});

test('roundhouse chainsaw heading follows the torso through the full body turn',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const time of [.5,.72,.95,1.12,1.3,1.68,2.2]){
  const sample=applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'roundhouse',time}});
  const pose=sample;
  const expected=sampleFinisher('roundhouse',time);
  assert.ok(Math.abs(pose.yaw-expected.twist)<1e-6,`weapon yaw must follow torso twist at ${time}s`);
 }
});

test('walk clip reverses its old backward gait timing and run/dash lift the forward-swing foot',()=>{
 assert.ok(Math.abs(gameplayWalkCycleTime(.1)-1.5)<1e-9);
 assert.ok(Math.abs(gameplayWalkCycleTime(1.6))<1e-9);
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),foot=(state,time)=>{applyGameplayPose(rig,{state,gaitTime:time});return rig.root.worldToLocal(rig.bones.get('foot_L').getWorldPosition(new T.Vector3()));};
 for(const [state,lifted,planted,forwardStart,forwardEnd] of [['run',.225/.7,.09/.7,.18/.7,.27/.7],['dash',.435/.7,.145/.7,.29/.7,.435/.7]]){assert.ok(foot(state,lifted).y>foot(state,planted).y+.2,`${state} forward swing should lift while the backward-moving foot stays planted`);assert.ok(foot(state,forwardEnd).z>foot(state,forwardStart).z+.3,`${state} raised foot should travel toward +Z during its forward swing`);}
});

test('running and dashing gait is slowed to 70 percent',()=>{assert.equal(gameplaySprintTime(.5),.35);assert.equal(gameplaySprintTime(1),.7);});

test('character editor lower-leg limits prevent backward knee flexion',()=>{const limits=defaultJointRotationLimits('lowerleg01_R');assert.equal(limits.min[0],0);const rotation=clampJointRotation([Math.sin(-.3/2),0,0,Math.cos(-.3/2)],null,'lowerleg01_R');assert.ok(new T.Quaternion().fromArray(rotation).angleTo(new T.Quaternion())<1e-9);});

test('impale and carry alternates the legs while advancing',()=>{const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),foot=n=>rig.root.worldToLocal(rig.bones.get(n).getWorldPosition(new T.Vector3()));applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'carry',time:1.1}});const l0=foot('foot_L'),r0=foot('foot_R');applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'carry',time:1.3}});const l1=foot('foot_L'),r1=foot('foot_R');assert.ok(l0.distanceTo(l1)>.04||r0.distanceTo(r1)>.04,'feet should visibly step during the carry');});

test('lethal boot constrains the kick knee to forward flexion',()=>{const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'boot',time:.38}});const delta=rig.rest.get('lowerleg01_R').quaternion.clone().invert().multiply(rig.bones.get('lowerleg01_R').quaternion),e=new T.Euler().setFromQuaternion(delta,'XYZ');assert.ok(e.x>=-1e-6,'kick knee must not bend backward');});
test('lethal boot makes one contact and plants the foot before .59 seconds',()=>{const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),foot=()=>rig.root.worldToLocal(rig.bones.get('foot_R').getWorldPosition(new T.Vector3()));applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'boot',time:.23}});const contact=foot().clone();assert(sampleFinisher('boot',.23).kick>1);applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'boot',time:.42}});const recovery=foot().clone();applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'boot',time:.59}});const planted=foot();assert.ok(contact.z>recovery.z+.4,'contact extension should retract quickly instead of sweeping through');assert.ok(Math.abs(planted.y-recovery.y)<.12,'the foot should stay down once the kick has retracted');assert.equal(sampleFinisher('boot',.59).kick,0);});

test('running DDT is already tucked into an airborne sit by .44 seconds',()=>{const pose=sampleFinisher('ddt',.44);assert.ok(pose.hip>=.35);assert.ok(pose.sit>.9);});
test('horizontal lift-and-split holds a 45-degree clockwise screen rotation at .78 seconds',()=>{const pose=sampleFinisher('lift-split',.78);assert.equal(pose.enemy[2],-45);});

test('stuck-saw release extends the boot through the final zombie contact',()=>{const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),foot=()=>rig.root.worldToLocal(rig.bones.get('foot_R').getWorldPosition(new T.Vector3()));applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'stuck-boot',time:2.48}});const struggle=foot().clone();const release=applyGameplayPose(rig,{state:'chainsaw',combatAnimation:{id:'stuck-boot',time:2.9}}),contact=foot();assert.equal(release.pitch,0,'keep the stuck saw level through the release kick');assert.ok(contact.z>struggle.z+.6,'the last kick should visibly extend into the enemy before release');});

test('roundhouse keeps thigh and shin capsules separate throughout spin and kick',async()=>{
 const {legClearance}=await import('../../src/model3d/LegCollision.js');
 for(const name of ['Rob Lab Coat','Cait Classic']){
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS[name].url);
  const points=side=>['upperleg01_','lowerleg01_','foot_'].map(n=>rig.root.worldToLocal(rig.bones.get(n+side).getWorldPosition(new T.Vector3())));
  const times=Array.from({length:441},(_,i)=>i*.005);
  for(const mirrored of [false,true]){
   rig.root.scale.x=mirrored?-1:1;
   for(const time of times){
    applyGameplayPose(rig,{combatAnimation:{id:'roundhouse',time}});
    assert.ok(legClearance(points('L'),points('R'),rig.legRadii)>=-1e-8,`${name} at ${time}, mirrored ${mirrored}`);
   }
  }
  applyGameplayPose(rig,{combatAnimation:{id:'roundhouse',time:.65}});const first=points('L');
  applyGameplayPose(rig,{combatAnimation:{id:'roundhouse',time:1.8}});
  applyGameplayPose(rig,{combatAnimation:{id:'roundhouse',time:.65}});
  points('L').forEach((p,i)=>assert.ok(p.distanceTo(first[i])<1e-8));
 }
});

test('DDT neck follows the animated shoulder through the airborne grab in both directions',async()=>{
 const {alignDDTHead}=await import('../../src/combat/PairedFinisherPose.js');
 const {builtinEnemyModel}=await import('../../src/characters/EnemyModels.js');
 const {jointMatrices,sampleAnimation}=await import('../../src/model3d/ModelRig.js');
 const model=builtinEnemyModel('rtg-enemy-husk'),head=model.joints.find(j=>j.name==='head');
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),actorGroup=new T.Group();actorGroup.add(rig.root);actorGroup.scale.setScalar(120);
 const group=new T.Group(),turn=new T.Group(),root=new T.Group();group.add(turn);turn.add(root);group.scale.setScalar(126);root.position.y=-.95;
 const victim={group,root,model,clip:model.animations.find(c=>c.id==='combat-ddt')},attacker={native:{rig},group:actorGroup};
 for(const facing of [-1,1])for(const time of [.32,.42,.44,.56,.86,1.08,1.37]){
  const pose=sampleFinisher('ddt',time);applyGameplayPose(rig,{combatAnimation:{id:'ddt',time}});
  actorGroup.rotation.y=facing*Math.PI/2;turn.rotation.y=-facing*Math.PI/2;
  group.rotation.z=pose.enemy[2]*facing*Math.PI/180;group.position.set(pose.enemy[0]*240,-120+pose.enemy[1]*228,0);
  assert.equal(alignDDTHead(victim,attacker,{time}),true);
  const neck=new T.Vector3(0,.07,0).applyMatrix4(jointMatrices(model,sampleAnimation(model,'combat-ddt',time,{loop:false})).get(head.id)).applyMatrix4(root.matrixWorld);
  const shoulder=rig.bones.get('upperarm01_L').getWorldPosition(new T.Vector3());shoulder.y+=.02*120;
  assert.ok(neck.distanceTo(shoulder)<1e-6,`head under shoulder at ${time}, facing ${facing}`);
  if(time>=1.08){
   const robAxis=rig.bones.get('head').getWorldPosition(new T.Vector3()).sub(rig.bones.get('root').getWorldPosition(new T.Vector3())).normalize();
   const matrices=jointMatrices(model,sampleAnimation(model,'combat-ddt',time,{loop:false}));
   const body=model.joints.find(j=>j.name==='body');
   const zombieAxis=new T.Vector3().setFromMatrixPosition(matrices.get(head.id)).sub(new T.Vector3().setFromMatrixPosition(matrices.get(body.id))).transformDirection(root.matrixWorld);
   assert.ok(Math.abs(robAxis.y)<.2,'Rob is horizontal during the drop');
   assert.ok(Math.abs(zombieAxis.y)<.2,'zombie falls horizontally with him');
  }

 }
});

test('lethal boot holds one knee lift then extends without a sideways foot swing',()=>{
 for(const name of ['Rob Lab Coat','Cait Classic']){
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS[name].url);
  const foot=time=>{applyGameplayPose(rig,{combatAnimation:{id:'boot',time}});return rig.root.worldToLocal(rig.bones.get('foot_R').getWorldPosition(new T.Vector3()));};
  const raised=foot(.12);let previous=raised;
  for(let i=121;i<=250;i++){
   const time=i/1000,current=foot(time);
   assert.ok(Math.abs(current.x-raised.x)<.06,`${name}: foot stays in its kick lane at ${time}`);
   if(time<=.2)assert.ok(current.distanceTo(raised)<.005,'hold the knee without a second lift');
   if(time>.2&&time<=.23)assert.ok(current.z>=previous.z-1e-4,`${name}: extend forward without reversing at ${time}: ${previous.z} -> ${current.z}`);
   assert.ok(current.distanceTo(previous)<.09,'no foot-position snap');
   previous=current;
  }
  assert.ok(foot(.23).z>raised.z+.6,'retain full contact extension');
 }
});

test('quick chin kick freezes both feet after 1.49 seconds while the saw keeps moving',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const sample=time=>{const saw=applyGameplayPose(rig,{combatAnimation:{id:'chin-stomp',time}});return {saw,feet:['L','R'].map(side=>rig.root.worldToLocal(rig.bones.get('foot_'+side).getWorldPosition(new T.Vector3())))};};
 const stopped=sample(1.49);
 for(const time of [1.5,1.65,1.85,2.2,2.35]){const current=sample(time);current.feet.forEach((p,i)=>assert.ok(p.distanceTo(stopped.feet[i])<1e-6,'no more stepping'));}
 assert.notEqual(stopped.saw.pitch,sample(2.2).saw.pitch);
});

test('eye poke returns the support hand to the saw during the chase and final cut',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const time of [.95,1.2,1.6,2.2,2.55,2.85]){
  const pose=sampleFinisher('eye-poke',time),aim=new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
  const grip=new T.Vector3(.12,.12,.27).applyQuaternion(aim).add(new T.Vector3(...pose.hand));
  applyGameplayPose(rig,{combatAnimation:{id:'eye-poke',time}});
  const wrist=rig.root.worldToLocal(rig.bones.get('wrist_L').getWorldPosition(new T.Vector3()));
  const actualRight=rig.root.worldToLocal(rig.bones.get('wrist_R').getWorldPosition(new T.Vector3()));
  grip.copy(actualRight).add(new T.Vector3(.12,.12,.27).applyQuaternion(aim));
  assert.ok(wrist.distanceTo(grip)<.06,`support grip at ${time}, error ${wrist.distanceTo(grip)}`);
 }
});

test('roundhouse bends both knees in the airborne spin and extends the striking leg',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const angle=side=>{const p=['upperleg01_','lowerleg01_','foot_'].map(n=>rig.bones.get(n+side).getWorldPosition(new T.Vector3()));return p[0].sub(p[1]).angleTo(p[2].sub(p[1]));};
 let tucked;
 for(const time of [.16,.20,.24,.28,.30]){
  applyGameplayPose(rig,{combatAnimation:{id:'roundhouse',time}});
  for(const side of ['L','R'])assert.ok(angle(side)<2.6,`${side} knee bends during the jump at ${time}: ${angle(side)}`);
  tucked=angle('L');
 }
 applyGameplayPose(rig,{combatAnimation:{id:'roundhouse',time:.46}});
 assert.ok(angle('L')>tucked+.3,'striking leg extends out of the tuck');
 assert.ok(angle('L')>2.8,'kicking knee is nearly straight by .46 seconds');
});

test('heavy sword drag run loops with a trailing ground-level blade and a free counter-swinging arm',async()=>{
 const {builtinWeaponModel}=await import('../../src/characters/WeaponModels.js');
 const weapon=builtinWeaponModel('Flame Saw');
 assert.equal(GAMEPLAY_CLIPS.dragRun.loop,true);
 assert.equal(gameplayLocomotion({state:'dragRun',onGround:true}),'dragRun');
 for(const name of ['Rob Lab Coat','Cait Classic']){
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS[name].url),period=GAMEPLAY_CLIPS.dragRun.duration;
  const position=n=>rig.root.worldToLocal(rig.bones.get(n).getWorldPosition(new T.Vector3()));
  const sample=time=>applyGameplayPose(rig,{state:'dragRun',locomotion:'dragRun',time,gaitTime:time});
  sample(0);const start=new Map([...rig.bones].map(([n,b])=>[n,b.quaternion.clone()]));
  sample(period);for(const [n,q]of start)assert.ok(q.angleTo(rig.bones.get(n).quaternion)<1e-6,'seamless loop');
  let minLeft=Infinity,maxLeft=-Infinity;
  for(let i=0;i<24;i++){
   const pose=sample(i/24*period),hand=position('wrist_R'),free=position('wrist_L');
   const heading=new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
   const tip=new T.Vector3(0,.075,1.24).applyQuaternion(heading).add(hand);
   assert.ok(tip.z<hand.z-.5,'blade trails behind');
   assert.ok(Math.abs(tip.y-.015)<.025,'tip drags at ground level');
   const bottom=Math.min(...weapon.vertices.map(v=>new T.Vector3(...v.position).applyQuaternion(heading).add(hand).y));
   assert.ok(bottom>-.06&&bottom<.06,`blade stays near the ground: ${bottom}`);
   assert.ok(free.z>hand.z+.2,'free hand swings ahead of the trailing grip');
   minLeft=Math.min(minLeft,free.z);maxLeft=Math.max(maxLeft,free.z);
  }
  assert.ok(maxLeft-minLeft>.2,'free arm visibly counter-swings');
 }
});

test('crouch walk moves both arms with the steps while retaining a coordinated heavy grip',()=>{
 for(const name of ['Rob Lab Coat','Cait Classic']){
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS[name].url);
  const sample=time=>{const pose=applyGameplayPose(rig,{state:'crouch',locomotion:'crouchWalk',time,gaitTime:time});return {pose,hands:['L','R'].map(side=>rig.root.worldToLocal(rig.bones.get('wrist_'+side).getWorldPosition(new T.Vector3())))};};
  const a=sample(.225),b=sample(.675);
  a.hands.forEach((p,i)=>assert.ok(p.distanceTo(b.hands[i])>.08,`${name}: arm ${i} moves with the gait`));
  for(const {pose,hands}of [a,b]){
   const expected=new T.Vector3(.10,.20,.13).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll)));
   assert.ok(hands[0].clone().sub(hands[1]).distanceTo(expected)<.08,'hands stay together on the saw');
  }
 }
});

test('somersault selection happens once every third takeoff and never restarts at the apex',async()=>{
 const {updateJumpVariant}=await import('../../src/characters/GameplayCharacterCatalog.js');const tracker={};
 for(let jump=0;jump<3;jump++){
  const start=jump*2;updateJumpVariant(tracker,{locomotion:'idle',time:start});
  assert.equal(updateJumpVariant(tracker,{locomotion:'jump',time:start+.1}),jump===2?0:null);
  const falling=updateJumpVariant(tracker,{locomotion:'fall',time:start+.4});
  if(jump===2)assert.ok(Math.abs(falling-.3)<1e-8);else assert.equal(falling,null);
  assert.equal(updateJumpVariant(tracker,{locomotion:'fall',time:start+.9}),null);
 }
 updateJumpVariant(tracker,{locomotion:'idle',time:7});tracker.count=2;
 assert.equal(updateJumpVariant(tracker,{locomotion:'jump',time:7.1}),0);
 assert.equal(updateJumpVariant(tracker,{locomotion:'jump',time:7.2,interrupted:true}),null);
 assert.equal(updateJumpVariant(tracker,{locomotion:'fall',time:7.3}),null);
});

test('somersault tucks, rotates forward once and returns upright without changing bone lengths',()=>{
 for(const name of ['Rob Lab Coat','Cait Classic']){
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS[name].url);
  const sample=time=>applyGameplayPose(rig,{state:'somersault',locomotion:'somersault',time,gaitTime:time});
  sample(0);const start=rig.bones.get('root').quaternion.clone();
  sample(.3);const middle=rig.bones.get('root').quaternion.clone();assert.ok(start.angleTo(middle)>3,'inverted halfway through');
  for(const side of ['L','R']){
   const p=['upperleg01_','lowerleg01_','foot_'].map(n=>rig.bones.get(n+side).getWorldPosition(new T.Vector3()));
   assert.ok(p[0].sub(p[1]).angleTo(p[2].sub(p[1]))<2.6,'knees visibly tuck');
  }
  sample(.6);assert.ok(start.angleTo(rig.bones.get('root').quaternion)<.05,'upright at the end');
  for(let i=0;i<=60;i++){
   const pose=sample(i/100);assert.ok([pose.pitch,pose.yaw,pose.roll].every(Number.isFinite));
   for(const [n,b]of rig.bones){assert.ok(b.quaternion.toArray().every(Number.isFinite));assert.ok(b.position.distanceTo(rig.rest.get(n).position)<.02,'local bone lengths stay intact');}
  }
 }
});

test('thrown saw leaves the wrist, follows the falling chest and returns for retrieval',async()=>{
 const {alignThrownSaw,alignThrowKickLanding}=await import('../../src/combat/PairedFinisherPose.js');
 const {throwKickSawState}=await import('../../src/combat/CombatChoreography.js');
 const {builtinEnemyModel}=await import('../../src/characters/EnemyModels.js');
 const {jointMatrices,sampleAnimation}=await import('../../src/model3d/ModelRig.js');
 const model=builtinEnemyModel('rtg-enemy-husk'),chest=model.joints.find(j=>j.name==='chest');
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),actorGroup=new T.Group();actorGroup.add(rig.root);actorGroup.scale.setScalar(120);
 const mount=new T.Group();rig.root.add(mount);
 const native={rig,root:rig.root,attachments:new Map([['flame-saw',{mount}]])},attacker={native,group:actorGroup};
 const group=new T.Group(),turn=new T.Group(),root=new T.Group();group.add(turn);turn.add(root);group.scale.setScalar(126);root.position.y=-.95;
 const victim={group,root,model,clip:model.animations.find(c=>c.id==='combat-throw-kick')};
 for(const facing of [-1,1])for(const time of [.38,.68,1.18,1.55,2.05,2.64]){
  const pose=sampleFinisher('throw-kick-retrieve',time),angles=applyGameplayPose(rig,{combatAnimation:{id:'throw-kick-retrieve',time}});
  actorGroup.rotation.y=facing*Math.PI/2;turn.rotation.y=-facing*Math.PI/2;group.rotation.z=pose.enemy[2]*facing*Math.PI/180;group.position.set(facing*pose.enemy[0]*240,-120+pose.enemy[1]*228,0);
  mount.position.set(0,0,0);mount.quaternion.setFromEuler(new T.Euler(angles.pitch,angles.yaw,angles.roll));
  actorGroup.position.set(0,0,0);actorGroup.updateWorldMatrix(true,true);
  victim.poseTime=time;
  alignThrowKickLanding(victim,attacker,{time},0);
  if(time===1.18||time===1.55){
   const surface=new T.Vector3(0,.1,.16).applyMatrix4(jointMatrices(model,sampleAnimation(model,'combat-throw-kick',time,{loop:false})).get(chest.id)).applyMatrix4(root.matrixWorld);
   const contact=rig.bones.get('foot_R').getWorldPosition(new T.Vector3());
   if(time===1.55)contact.y-=.07*120;else contact.add(new T.Vector3(0,0,1).transformDirection(actorGroup.matrixWorld).multiplyScalar(.10*120));
   assert.ok(contact.distanceTo(surface)<1e-6,'flying kick and landing connect with the torso');
  }
  const hand=rig.bones.get('wrist_R').getWorldPosition(new T.Vector3());
  victim.poseTime=time;
  assert.equal(alignThrownSaw(victim,attacker,{time},0),true);
  if(time===.38)assert.ok(mount.getWorldPosition(new T.Vector3()).distanceTo(hand)<1e-6,'release begins at the wrist');
  if(time>=.68&&time<=2.05){
   const surface=new T.Vector3(0,.1,.16).applyMatrix4(jointMatrices(model,sampleAnimation(model,'combat-throw-kick',time,{loop:false})).get(chest.id)).applyMatrix4(root.matrixWorld);
   assert.ok(mount.localToWorld(new T.Vector3(0,0,.55)).distanceTo(surface)<1e-6,'blade stays embedded while the body falls');
  }
  if(time===2.64)assert.ok(mount.getWorldPosition(new T.Vector3()).distanceTo(hand)<.5,`saw returns smoothly to the retrieval hand: ${mount.getWorldPosition(new T.Vector3()).distanceTo(hand)}`);
 }
 assert.equal(throwKickSawState(.37).detached,false);assert.equal(throwKickSawState(2.65).detached,false);
});

test('DDT has both feet forward by .42 seconds',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const sample=time=>{applyGameplayPose(rig,{combatAnimation:{id:'ddt',time}});return ['L','R'].map(side=>rig.root.worldToLocal(rig.bones.get('foot_'+side).getWorldPosition(new T.Vector3())));};
 const before=sample(.14),seated=sample(.42);
 seated.forEach((p,i)=>assert.ok(p.z>before[i].z+.35,`foot ${i} extends forward before the drop`));
 assert.ok(sampleFinisher('ddt',.42).sit>.9);
});

test('horizontal lift places the animated chest on the blade using resolved scene clips',async()=>{
 const {alignLiftChest}=await import('../../src/combat/PairedFinisherPose.js');
 const {builtinEnemyModel}=await import('../../src/characters/EnemyModels.js');
 const {jointMatrices,sampleAnimation}=await import('../../src/model3d/ModelRig.js');
 const model=builtinEnemyModel('rtg-enemy-husk'),chest=model.joints.find(j=>j.name==='chest');
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),actorGroup=new T.Group();actorGroup.add(rig.root);actorGroup.scale.setScalar(120);
 const mount=new T.Group();rig.root.add(mount);
 const attacker={group:actorGroup,native:{attachments:new Map([['flame-saw',{mount}]])}};
 const group=new T.Group(),turn=new T.Group(),root=new T.Group();group.add(turn);turn.add(root);group.scale.setScalar(126);root.position.y=-.95;
 const victim={group,root,model,clip:model.animations.find(c=>c.id==='combat-lift-split')};
 for(const facing of [-1,1])for(const time of [.78,1,1.8,2.79]){
  const pose=sampleFinisher('lift-split',time),angles=applyGameplayPose(rig,{combatAnimation:{id:'lift-split',time}});
  actorGroup.rotation.y=facing*Math.PI/2;turn.rotation.y=-facing*Math.PI/2;group.rotation.z=pose.enemy[2]*facing*Math.PI/180;
  group.position.set(facing*pose.enemy[0]*240,-120+pose.enemy[1]*228,0);
  mount.position.copy(rig.root.worldToLocal(rig.bones.get('wrist_R').getWorldPosition(new T.Vector3())));mount.quaternion.setFromEuler(new T.Euler(angles.pitch,angles.yaw,angles.roll));
  assert.equal(alignLiftChest(victim,attacker,{time}),true);
  const contact=new T.Vector3(0,.1,.16).applyMatrix4(jointMatrices(model,sampleAnimation(model,'combat-lift-split',time)).get(chest.id)).applyMatrix4(root.matrixWorld);
  assert.ok(contact.distanceTo(mount.localToWorld(new T.Vector3(0,.075,.65)))<1e-6,'chest touches blade throughout the hold');
 }
});

test('saw throw runs with alternating feet before launching the flying kick',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const sample=time=>{applyGameplayPose(rig,{combatAnimation:{id:'throw-kick-retrieve',time}});return ['L','R'].map(side=>rig.root.worldToLocal(rig.bones.get('foot_'+side).getWorldPosition(new T.Vector3())));};
 const a=sample(.48),b=sample(.66);
 a.forEach((p,i)=>assert.ok(p.distanceTo(b[i])>.15,'both feet step during the approach'));
 assert.ok((a[0].z-a[1].z)*(b[0].z-b[1].z)<0,'feet alternate before takeoff');
});

test('restraint brace changes the torso while preserving feet and finite weapon grips',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle',time:.4});const foot=position('foot_L'),chest=rig.bones.get('spine03').quaternion.clone();
 const held=applyGameplayPose(rig,{state:'idle',time:.4,restraintWeight:1});assert(chest.angleTo(rig.bones.get('spine03').quaternion)>.08);assert(position('foot_L').distanceTo(foot)<.01);assert(Number.isFinite(held.pitch));
 applyGameplayPose(rig,{state:'chainsaw',time:.6,restraintWeight:1});for(const b of rig.bones.values())assert(b.matrixWorld.elements.every(Number.isFinite));
 applyGameplayPose(rig,{state:'idle',time:.4,restraintWeight:0});assert(chest.angleTo(rig.bones.get('spine03').quaternion)<1e-6);
});

test('mechanical impact poses use the actual rig and blend back without changing finisher poses',async()=>{
 const {legClearance}=await import('../../src/model3d/LegCollision.js');
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const [id,duration] of [['lifted',.55],['impact',.42]]){
  const state=id==='lifted'?'jump':'hurt',options={state,locomotion:state==='jump'?'jump':'idle',time:.1,gaitTime:.1,velocityY:-160,held:true};
  applyGameplayPose(rig,options);const baseline=rig.bones.get('spine03').quaternion.clone();
  applyGameplayPose(rig,{...options,creatureReaction:{id,time:.1}});assert(baseline.angleTo(rig.bones.get('spine03').quaternion)>.1);
  for(let time=0;time<=duration;time+=.01)for(const facing of [-1,1]){const pose=applyGameplayPose(rig,{...options,facing,creatureReaction:{id,time}});assert(Number.isFinite(pose.pitch));for(const bone of rig.bones.values())assert(bone.matrixWorld.elements.every(Number.isFinite));const points=side=>['upperleg01','lowerleg01','foot'].map(name=>rig.bones.get(name+'_'+side).getWorldPosition(new T.Vector3()));assert(legClearance(points('L'),points('R'),rig.legRadii)>=-1e-8);}
  applyGameplayPose(rig,{...options,creatureReaction:{id,time:duration}});assert(baseline.angleTo(rig.bones.get('spine03').quaternion)<1e-6);
 }
 const options={combatAnimation:{id:'lethal-boot',time:.23}};
 applyGameplayPose(rig,options);const before=rig.bones.get('spine03').quaternion.clone();
 applyGameplayPose(rig,{...options,creatureReaction:{id:'lifted',time:.1}});assert(before.angleTo(rig.bones.get('spine03').quaternion)<1e-6);
});

test('saw recoil withdraws both hands and releases instantly on weapon switch',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),options={state:'chainsaw',locomotion:'idle',time:.1,gaitTime:.1,weaponMode:'chainsaw',held:true};
 const wrists=()=>['L','R'].map(side=>rig.bones.get('wrist_'+side).getWorldPosition(new T.Vector3()));
 applyGameplayPose(rig,options);const base=wrists();
 applyGameplayPose(rig,{...options,creatureReaction:{id:'saw-recoil',time:.08}});const recoiled=wrists();
 recoiled.forEach((p,i)=>assert(p.z<base[i].z-.03,'both hands pull back from contact'));
 const flame={...options,state:'flamethrower',weaponMode:'flamethrower'};applyGameplayPose(rig,flame);const normal=wrists();
 applyGameplayPose(rig,{...flame,creatureReaction:{id:'saw-recoil',time:.08}});wrists().forEach((p,i)=>assert(p.distanceTo(normal[i])<1e-8));
 applyGameplayPose(rig,{...options,creatureReaction:{id:'saw-recoil',time:.28}});wrists().forEach((p,i)=>assert(p.distanceTo(base[i])<1e-8));
});

test('low mechanical cutting lowers both grips while preserving foot plants',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),options={state:'chainsaw',locomotion:'crouch',time:.4,gaitTime:.4,held:true,weaponMode:'chainsaw'};
 const pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,options);const wrists=['L','R'].map(s=>pos('wrist_'+s)),feet=['L','R'].map(s=>pos('foot_'+s));
 for(const facing of [-1,1]){const pose=applyGameplayPose(rig,{...options,facing,mechanicalCutWeight:1});assert(Math.abs(pose.pitch)<.1);for(const [i,s] of ['L','R'].entries()){assert(pos('wrist_'+s).y<wrists[i].y-.12);assert(Math.abs(pos('foot_'+s).y-feet[i].y)<.02);}for(const b of rig.bones.values())assert(b.matrixWorld.elements.every(Number.isFinite));}
});

test('sustained and overhead mechanical cuts keep feet planted and blend continuously',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),options={state:'chainsaw',locomotion:'idle',time:.1,gaitTime:.1,held:true,weaponMode:'chainsaw'};
 for(const facing of [-1,1]){
  applyGameplayPose(rig,{...options,facing,mechanicalSustainedWeight:1});const feet=['L','R'].map(s=>rig.bones.get('foot_'+s).getWorldPosition(new T.Vector3()));
  let previous=null;
  for(let i=0;i<=20;i++){const w=i/20,pose=applyGameplayPose(rig,{...options,facing,mechanicalSustainedWeight:1-w,mechanicalOverheadWeight:w});
   const wrist=rig.bones.get('wrist_R').getWorldPosition(new T.Vector3());if(previous)assert(wrist.distanceTo(previous)<.08);previous=wrist;
   ['L','R'].forEach((s,j)=>assert(rig.bones.get('foot_'+s).getWorldPosition(new T.Vector3()).distanceTo(feet[j])<.001));
   assert(Number.isFinite(pose.pitch));if(i===20)assert(pose.pitch<-.9);
  }
 }
});

test('restraint struggle frees the support hand, pulses, and yields to weapon attacks',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 const options={state:'idle',locomotion:'idle',time:.3};applyGameplayPose(rig,options);const idle=position('wrist_L');
 applyGameplayPose(rig,{...options,restraintWeight:1});const brace=position('wrist_L');assert(brace.distanceTo(idle)>.12);
 applyGameplayPose(rig,{...options,time:.5,restraintWeight:1});assert(position('wrist_L').distanceTo(brace)>.015);
 for(const state of ['chainsaw','flamethrower']){
  applyGameplayPose(rig,{...options,state,weaponMode:state});const attack=position('wrist_L');
  applyGameplayPose(rig,{...options,state,weaponMode:state,restraintWeight:1});assert(position('wrist_L').distanceTo(attack)<.12,'weapon grip takes priority over struggle');
 }
 applyGameplayPose(rig,{...options,restraintWeight:0});assert(position('wrist_L').distanceTo(idle)<1e-8);
});

test('dragged motion follows real pulling and preserves jump, hurt and escape priorities',()=>{
 const held={creatureRestraint:{},creatureDragVelocity:-18,onGround:true,state:'idle'};assert.equal(gameplayLocomotion(held),'dragged');
 assert.equal(gameplayLocomotion({...held,creatureDragVelocity:0}),'idle');assert.equal(gameplayLocomotion({...held,creatureRestraint:null}),'idle');
 assert.equal(gameplayLocomotion({...held,onGround:false,vy:-20}),'jump');assert.equal(gameplayLocomotion({...held,hurtTimer:1}),'hurt');
});
test('dragged feet alternate near the floor and produce finite mirrored poses',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 for(const facing of [-1,1]){
  const samples=[];for(const t of [0,.275,.55,.825,1.1]){
   applyGameplayPose(rig,{state:'idle',locomotion:'dragged',time:t,facing,velocityX:-18*facing,restraintWeight:1});samples.push(['L','R'].map(s=>pos('foot_'+s)));
   for(const b of rig.bones.values())assert(b.matrixWorld.elements.every(Number.isFinite));
  }
  for(let side=0;side<2;side++){const heights=samples.map(s=>s[side].y);assert(Math.max(...heights)-Math.min(...heights)<.06);assert(samples[0][side].distanceTo(samples[2][side])>.1);}
 }
});

test('intangible follow-through reaches forward with both hands and clears on weapon switch',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),options={state:'chainsaw',locomotion:'idle',weaponMode:'chainsaw',time:.5};
 const wrists=()=>['L','R'].map(s=>rig.root.worldToLocal(rig.bones.get('wrist_'+s).getWorldPosition(new T.Vector3())));
 applyGameplayPose(rig,options);const base=wrists();applyGameplayPose(rig,{...options,creatureReaction:{id:'intangible-miss',time:.08}});wrists().forEach((p,i)=>assert(p.z>base[i].z+.025));
 const flame={...options,state:'flamethrower',weaponMode:'flamethrower'};applyGameplayPose(rig,flame);const expected=wrists();applyGameplayPose(rig,{...flame,creatureReaction:{id:'intangible-miss',time:.08}});wrists().forEach((p,i)=>assert(p.distanceTo(expected[i])<1e-8));
});

test('startled pose raises the free hand and attack input immediately restores normal grips',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=()=>rig.bones.get('wrist_L').getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle',time:.1});const idle=pos();applyGameplayPose(rig,{state:'idle',time:.1,creatureReaction:{id:'startled',time:.08}});assert(pos().y>idle.y+.12);
 for(const state of ['chainsaw','flamethrower']){const options={state,weaponMode:state,time:.2};applyGameplayPose(rig,options);const normal=pos();applyGameplayPose(rig,{...options,creatureReaction:{id:'startled',time:.08}});assert(pos().distanceTo(normal)<1e-8);}
});

test('downward mechanical cutting blends the saw downward while both feet stay planted',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),options={state:'chainsaw',locomotion:'idle',time:.1,gaitTime:.1,held:true,weaponMode:'chainsaw',mechanicalCutWeight:1};
 for(const facing of [-1,1]){
  applyGameplayPose(rig,{...options,facing});const feet=['L','R'].map(s=>rig.bones.get('foot_'+s).getWorldPosition(new T.Vector3()));let previous=null;
  for(let i=0;i<=20;i++){
   const pose=applyGameplayPose(rig,{...options,facing,mechanicalDownwardWeight:i/20}),wrist=rig.bones.get('wrist_R').getWorldPosition(new T.Vector3());
   if(previous)assert(wrist.distanceTo(previous)<.08);previous=wrist;
   ['L','R'].forEach((s,j)=>assert(rig.bones.get('foot_'+s).getWorldPosition(new T.Vector3()).distanceTo(feet[j])<.001));
   if(i===20)assert(pose.pitch>1.2);
  }
 }
});

test('raised sustained cutting lifts both actual grips without moving feet or tilting the blade',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),options={state:'chainsaw',locomotion:'idle',time:.1,gaitTime:.1,held:true,weaponMode:'chainsaw',mechanicalSustainedWeight:1};
 for(const facing of [-1,1]){
  const base=applyGameplayPose(rig,{...options,facing}),pos=name=>rig.bones.get(name).getWorldPosition(new T.Vector3()),wrists=['L','R'].map(s=>pos('wrist_'+s)),feet=['L','R'].map(s=>pos('foot_'+s));
  const raised=applyGameplayPose(rig,{...options,facing,mechanicalSustainedHeight:1.3});assert.equal(raised.pitch,base.pitch);
  for(const [i,s]of ['L','R'].entries()){assert(pos('wrist_'+s).y>wrists[i].y+.1);assert(pos('foot_'+s).distanceTo(feet[i])<.001);}
  for(const bone of rig.bones.values())assert(bone.matrixWorld.elements.every(Number.isFinite));
 }
});

test('active flamethrower keeps directional aim during jumps and landings',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const locomotion of ['idle','jump','fall','landBrace','landRun','crouchWalk','run','dash','dragRun'])for(const [aimX,aimY] of [[1,-1],[1,0],[1,1],[0,-1],[0,1]]){
  const pose=applyGameplayPose(rig,{state:'flamethrower',weaponMode:'flamethrower',locomotion,aimX,aimY,time:.15,gaitTime:.15,velocityY:locomotion==='jump'?-100:100});
  assert(Math.abs(pose.pitch-Math.atan2(aimY,aimX))<1e-8,`${locomotion} aim ${aimY}: ${pose.pitch}`);assert.equal(pose.yaw,0);assert.equal(pose.roll,0);
 }
});

test('embedded-saw lift keeps the two-hand cutting grip while the legs hang',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=name=>rig.bones.get(name).getWorldPosition(new T.Vector3());
 const settings={state:'chainsaw',locomotion:'idle',time:.25,gaitTime:.25,held:true,weaponMode:'chainsaw',mechanicalSustainedWeight:1};
 applyGameplayPose(rig,{...settings,creatureReaction:{id:'saw-struggle',time:.25}});
 const hands=['wrist_L','wrist_R'].map(position),feet=['foot_L','foot_R'].map(position);
 applyGameplayPose(rig,{...settings,state:'fall',locomotion:'fall',velocityY:200,creatureReaction:{id:'saw-lifted',time:.25}});
 for(const [i,name]of ['wrist_L','wrist_R'].entries())assert(position(name).distanceTo(hands[i])<.04,'Lift retains the cutting grip instead of the free fall arms');
 assert(['foot_L','foot_R'].some((name,i)=>position(name).y>feet[i].y+.08),'Hanging knees clear the ground stance');
 for(const bone of rig.bones.values())assert(bone.matrixWorld.elements.every(Number.isFinite));
});

test('mechanical thrust extends both grips forward and recovers without moving the root',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=name=>rig.bones.get(name).getWorldPosition(new T.Vector3());
 for(const facing of [-1,1]){
  const settings={state:'chainsaw',locomotion:'idle',time:.2,gaitTime:.2,held:true,weaponMode:'chainsaw',facing};
  applyGameplayPose(rig,{...settings,mechanicalSustainedWeight:1});const rest=['wrist_L','wrist_R'].map(position),root=position('root');
  applyGameplayPose(rig,{...settings,mechanicalThrustWeight:1});
  for(const [i,name]of ['wrist_L','wrist_R'].entries())assert(position(name).z>rest[i].z+.08,`${facing} ${name}: rest ${rest[i].toArray()} thrust ${position(name).toArray()}`);
  assert(position('root').distanceTo(root)<.001);
  applyGameplayPose(rig,{...settings,mechanicalSustainedWeight:1});for(const [i,name]of ['wrist_L','wrist_R'].entries())assert(position(name).distanceTo(rest[i])<.001);
 }
});

test('flame backpedal lifts the rearward step and returns the planted foot forward',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const sample=t=>{applyGameplayPose(rig,{state:'flamethrower',weaponMode:'flamethrower',locomotion:'backpedal',held:true,gaitTime:t,time:t,velocityX:-100,facing:1});return rig.bones.get('foot_L').getWorldPosition(new T.Vector3());};
 const a=sample(.1),b=sample(.2),c=sample(.5),d=sample(.6);
 assert(b.z<a.z,'Airborne foot steps backward');assert(d.z>c.z,'Planted foot travels forward relative to the body');assert(b.y>d.y+.06);
 assert(sample(0).distanceTo(sample(.8))<.015,'Backpedal loops without a foot pop');
});

test('heavy-hit recovery lowers Rob to the ground and rises back to standing',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=name=>rig.bones.get(name).getWorldPosition(new T.Vector3());
 const settings={state:'idle',locomotion:'idle',held:true,weaponMode:'chainsaw',time:0,gaitTime:0};
 applyGameplayPose(rig,settings);const hip=position('root'),feet=['foot_L','foot_R'].map(position);
 applyGameplayPose(rig,{...settings,creatureReaction:{id:'ground-recovery',time:.325}});assert(position('root').y<hip.y-.2);
 for(const [i,name]of ['foot_L','foot_R'].entries())assert(Math.abs(position(name).y-feet[i].y)<.08,'Brace keeps feet near the ground');
 applyGameplayPose(rig,{...settings,creatureReaction:{id:'ground-recovery',time:1.1}});assert(Math.abs(position('root').y-hip.y)<.02);
});

test('heavy-hit brace cannot stack a second low-cut crouch onto the recovery',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=()=>rig.bones.get('root').getWorldPosition(new T.Vector3());
 const settings={state:'chainsaw',locomotion:'idle',held:true,weaponMode:'chainsaw',time:0,gaitTime:0,creatureReaction:{id:'ground-recovery',time:.325}};
 applyGameplayPose(rig,settings);const recovery=position();applyGameplayPose(rig,{...settings,mechanicalCutWeight:1});assert(position().distanceTo(recovery)<.001);
});

test('heavy-hit get-up reaches the ground, supports with a hand, and returns without a pose pop',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),position=name=>rig.root.worldToLocal(rig.bones.get(name).getWorldPosition(new T.Vector3()));
 const options={state:'idle',locomotion:'idle',held:true,weaponMode:'chainsaw',time:0,gaitTime:0};
 applyGameplayPose(rig,options);const floor=Math.min(position('foot_L').y,position('foot_R').y),rest=position('root'),head=position('head');
 applyGameplayPose(rig,{...options,creatureReaction:{id:'ground-recovery',time:.20}});assert(position('root').y<floor+.35);assert(position('head').y<head.y-.6);
 applyGameplayPose(rig,{...options,creatureReaction:{id:'ground-recovery',time:.44}});assert(position('wrist_L').y<floor+.22,JSON.stringify({floor,wrist:position('wrist_L').toArray(),shoulder:position('upperarm01_L').toArray()}));
 for(let time=0;time<=1.1;time+=.02){
  applyGameplayPose(rig,{...options,creatureReaction:{id:'ground-recovery',time}});
  for(const name of ['foot_L','foot_R','head','root'])assert(position(name).y>=floor-.06,`${name} crossed floor at ${time}`);
  for(const side of ['L','R']){const name='lowerleg01_'+side,delta=rig.rest.get(name).quaternion.clone().invert().multiply(rig.bones.get(name).quaternion),angle=new T.Euler().setFromQuaternion(delta).x;assert(angle>=-1e-6&&angle<=150*Math.PI/180+1e-6);}
 }
 applyGameplayPose(rig,{...options,creatureReaction:{id:'ground-recovery',time:1.1}});assert(position('root').distanceTo(rest)<1e-6);
});

test('mechanical cutting render follows the current contact pose throughout stance changes',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const scene=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url).root,character=new NativeGameplayCharacter({gltf:{scene,animations:[]}}),contact=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 const fields=['mechanicalCutWeight','mechanicalOverheadWeight','mechanicalSustainedWeight','mechanicalThrustWeight'];
 let time=0;character.update({time,animationState:'chainsaw',locomotion:'idle',weaponMode:'chainsaw'},()=>null);
 for(const field of fields)for(let frame=1;frame<=8;frame++){
  time+=1/60;const weights=Object.fromEntries(fields.map(f=>[f,f===field?Math.min(1,frame/7.2):0]));
  const options={state:'chainsaw',weaponMode:'chainsaw',locomotion:'idle',gaitTime:time,time,held:true,...weights};
  const expected=applyGameplayPose(contact,options);
  character.update({time,animationState:'chainsaw',locomotion:'idle',weaponMode:'chainsaw',...weights},()=>null);
  for(const side of ['L','R']){
   const wanted=contact.bones.get('wrist_'+side).getWorldPosition(new T.Vector3()),actual=character.rig.bones.get('wrist_'+side).getWorldPosition(new T.Vector3());
   assert(actual.distanceTo(wanted)<.002,`${field} frame ${frame}: ${side} hand differs by ${actual.distanceTo(wanted)}`);
  }
  assert(Math.abs(character.previousPitch-expected.pitch)<.001,'Rendered blade angle matches the contact angle');
 }
 character.dispose();
});

test('firing flamethrower hands and angle follow contact aim while retreating',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 for(const facing of [-1,1]){
  const scene=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url).root,character=new NativeGameplayCharacter({gltf:{scene,animations:[]}}),contact=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
  character.update({time:0,animationState:'idle',locomotion:'idle',weaponMode:'flamethrower',facing},()=>null);
  let time=0;
  for(const aimY of [0,-1,1,0]){
   time+=1/60;const options={state:'flamethrower',weaponMode:'flamethrower',locomotion:'backpedal',gaitTime:time,time,held:true,facing,aimX:facing,aimY,velocityX:-facing*160};
   const expected=applyGameplayPose(contact,options);
   character.update({...options,animationState:'flamethrower'},()=>null);
   for(const side of ['L','R']){
    const wanted=contact.bones.get('wrist_'+side).getWorldPosition(new T.Vector3()),actual=character.rig.bones.get('wrist_'+side).getWorldPosition(new T.Vector3());
    assert(actual.distanceTo(wanted)<.002,`Facing ${facing}, aim ${aimY}: ${side} hand differs by ${actual.distanceTo(wanted)}`);
   }
   assert(Math.abs(character.previousPitch-expected.pitch)<.001,'Firing angle matches the contact angle');
  }
  character.dispose();
 }
});

test('vertical flame poses retain both hands on the weapon grips',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url);
 for(const facing of [-1,1])for(const aimY of [-1,1])for(const time of [0,.15,.4]){
  const pose=applyGameplayPose(rig,{state:'flamethrower',weaponMode:'flamethrower',locomotion:'idle',aimX:0,aimY,facing,time,gaitTime:time});
  const aim=new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll));
  const right=rig.root.worldToLocal(rig.bones.get('wrist_R').getWorldPosition(new T.Vector3())),left=rig.root.worldToLocal(rig.bones.get('wrist_L').getWorldPosition(new T.Vector3()));
  const target=new T.Vector3(.12,-.025,.38).applyQuaternion(aim).add(right);
  assert(left.distanceTo(target)<.06,`${facing} aim ${aimY}: support grip misses by ${left.distanceTo(target)}: right ${right.toArray()} left ${left.toArray()} target ${target.toArray()}`);
 }
});

test('moving low cuts keep a compact bent-knee stance instead of a running split',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url),pos=name=>rig.root.worldToLocal(rig.bones.get(name).getWorldPosition(new T.Vector3()));
 for(const facing of [-1,1])for(let step=0;step<36;step++){
  applyGameplayPose(rig,{state:'chainsaw',locomotion:'run',time:step/60,gaitTime:step/60,facing,velocityX:120*facing,held:true,weaponMode:'chainsaw',mechanicalCutWeight:1,mechanicalDownwardWeight:1});
  const left=pos('foot_L'),right=pos('foot_R');
  assert(Math.abs(left.z-right.z)<.7,'low cutting stride must fit beneath the crouched body');
  for(const side of ['L','R'])assert(pos('foot_'+side).y<pos('upperleg01_'+side).y-.10,'cutting foot stays below its hip');
 }
});


test('machine support overrides a stale airborne pose without hiding a real jump',()=>{
 for(const state of ['jump','fall']){
  const p={state,onGround:true,vy:0,vx:0};
  assert.equal(gameplayLocomotion(p),'idle');
  assert.equal(gameplayLocomotion({...p,vx:120}),'run');
  assert.equal(gameplayLocomotion({...p,justLanded:true}),'land');
  assert.equal(gameplayLocomotion({...p,dead:true}),'dead');
  assert.equal(gameplayLocomotion({...p,hurtTimer:1}),'hurt');
  assert.equal(gameplayLocomotion({...p,onGround:false,vy:state==='jump'?-100:100}),state);
  assert.equal(gameplayLocomotion({state}),state,'preview clips without physics retain their explicit state');
 }
});

test('Cait stays unarmed when loading an older armed companion definition',()=>{
 assert.deepEqual(mergeBuiltInActorOverride('Companion',{equipment:structuredClone(DEFAULT_ACTOR_EQUIPMENT)}).equipment,[]);
 assert.deepEqual(mergeBuiltInActorOverride('Player',{equipment:structuredClone(DEFAULT_ACTOR_EQUIPMENT)}).equipment,normalizeActorEquipment(DEFAULT_ACTOR_EQUIPMENT));
});
test('Cait unarmed idle lowers both hands and walking swings them independently',()=>{
 const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url),pos=n=>rig.bones.get(n).getWorldPosition(new T.Vector3());
 applyGameplayPose(rig,{state:'idle',locomotion:'idle',held:false,weaponMode:'unarmed'});
 assert(pos('wrist_L').y<pos('root').y+.08);assert(pos('wrist_R').y<pos('root').y+.08);
 const z=[];for(const t of [0,.8]){applyGameplayPose(rig,{state:'walk',locomotion:'walk',time:t,gaitTime:t,held:false,weaponMode:'unarmed'});z.push([pos('wrist_L').z,pos('wrist_R').z]);}
 assert((z[0][0]-z[1][0])*(z[0][1]-z[1][1])<0);
 for(const t of [0,.1,.2,.3]){applyGameplayPose(rig,{state:'run',locomotion:'run',time:t,gaitTime:t,held:false,weaponMode:'unarmed'});for(const b of rig.bones.values())assert(b.matrixWorld.elements.every(Number.isFinite));}
});

test('Cait high head kick keeps the toes raised through contact in either facing direction',()=>{
 for(const facing of [-1,1]){
  const rig=rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url);rig.root.rotation.y=facing*Math.PI/2;
  for(const time of [1.95,2.02,2.12,2.22,2.35]){
   applyGameplayPose(rig,{held:false,weaponMode:'unarmed',combatAnimation:{id:'cait-high-head-kick',role:'companion',time}});
   const foot=rig.bones.get('foot_R'),toe=rig.bones.get('toe3-1_R');
   const goal=foot.getWorldPosition(new T.Vector3()).add(new T.Vector3(facing*.015,.015,0));
   reachGameplayFoot(rig,'R',goal);alignHeadKickFoot(rig,time);
   const direction=toe.getWorldPosition(new T.Vector3()).sub(foot.getWorldPosition(new T.Vector3())).normalize();
   assert(direction.y>.25,`raised toes at ${time}, facing ${facing}: ${direction.toArray()}`);
   assert([...rig.bones.values()].every(b=>b.matrixWorld.elements.every(Number.isFinite)));
  }
 }
});

test('weight transfer peaks before mid-clip and releases at the original action duration',()=>{
 for(const [running,peak,late,end] of [[false,.15,.4,.56],[true,.075,.26,.42]]){
  const c=t=>landingCompression(t,running);
  assert.equal(c(0),0);assert.equal(c(peak),1);assert.ok(c(late)<.6);assert.equal(c(end),0);
 }
 assert.equal(groundTurnWeight(0),0);assert.equal(groundTurnWeight(.055),1);
 assert.equal(groundTurnWeight(.21),0);
});

test('travel jump stops cycling boots in midair; both sides of the apex preserve the same leg pose',()=>{
 for(const {url} of Object.values(GAMEPLAY_CHARACTERS))for(const facing of [-1,1]){
  const rig=rigFromGLB(url);
  const sample=(velocityY,gaitTime)=>{
   applyGameplayPose(rig,{state:velocityY<0?'jump':'fall',velocityX:facing*220,velocityY,gaitTime,facing});
   return ['foot_L','foot_R'].map(name=>rig.root.worldToLocal(rig.bones.get(name).getWorldPosition(new T.Vector3())));
  };
  const lift=sample(-170,.12),same=sample(-170,.29),pre=sample(-.01,.29),post=sample(.01,.29),settle=sample(300,.44);
  lift.forEach((p,i)=>assert.ok(p.distanceTo(same[i])<.006,'ordinary travel phase does not pump the boots'));
  pre.forEach((p,i)=>assert.ok(p.distanceTo(post[i])<.002,'no leg-swap at the apex'));
  assert.ok(settle[0].distanceTo(lift[0])>.10,'the lead boot extends for impact');
 }
});

test('rapid mirrored turn shows a planted body weight transfer without delaying input facing',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const create=()=>new NativeGameplayCharacter({descriptor:{actor:'companion'},gltf:{scene:rigFromGLB(GAMEPLAY_CHARACTERS['Cait Winter'].url).root,animations:[]}});
 const c=create(),reference=create();
 const draw=(actor,time,facing,state='idle')=>actor.update({time,facing,animationState:state,locomotion:state},()=>null);
 const hips=actor=>actor.rig.bones.get('root').position.y;
 draw(c,0,1);draw(reference,0,-1);draw(c,.17,1);draw(reference,.17,-1);
 draw(c,.20,-1);draw(reference,.20,-1);assert.equal(c.lastFacing,-1);
 draw(c,.255,-1);draw(reference,.255,-1);assert.ok(hips(c)<hips(reference)-.02);
 draw(c,.41,-1);draw(reference,.41,-1);assert.ok(Math.abs(hips(c)-hips(reference))<1e-8);
 draw(c,.42,1,'hurt');assert.equal(c.turnAt,null);
 c.dispose();reference.dispose();
});

test('native travel run cancels horizontal world drift in the load-bearing part of both stance legs',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const period=gameplayGroundPeriod('run'),modelHeight=1.82;
 for(const [j,{url,actor}] of Object.values(GAMEPLAY_CHARACTERS).entries())for(const facing of [-1,1]){
  const h=32+j*2,scale=h/modelHeight;
  const character=new NativeGameplayCharacter({
   descriptor:{actor},bounds:{min:{y:0},max:{y:modelHeight}},
   gltf:{scene:rigFromGLB(url).root,animations:[]}
  });
  for(const speed of [120,240]){
   const fresh=speed===120?1:0,dt=1/240,range=actor==='companion'?.95:1.04;
   const duty=Math.min(.44,Math.max(.095,range/(.85*(speed/scale)*period)));
   const pos=(time,side)=>time*speed*facing+character.rig.root.worldToLocal(character.rig.bones.get('foot_'+side).getWorldPosition(new T.Vector3())).z*scale*facing;
   const draw=time=>character.update({h,time,facing,velocityX:facing*speed,animationState:'run',locomotion:'run'},()=>null);
   draw(fresh);draw(0); // Reset native phase and history independently for each controlled speed.
   for(const side of ['L','R']){
    const phase=side==='L'?0:.5;
    const start=(2+phase+.42*duty)*period,end=start+dt;
    draw(start);const first=pos(start,side);
    draw(end);assert.ok(Math.abs(pos(end,side)-first)<.01,`stance skated for ${actor} at ${speed}px/s, facing ${facing}, ${side} boot`);
   }
  }
  character.dispose();
 }
});

test('native running landing continues its foot phase into normal travel and attacks opt out',async()=>{
 const {NativeGameplayCharacter}=await import('../../src/characters/NativeGameplayCharacters.js');
 const character=new NativeGameplayCharacter({
  descriptor:{actor:'player'},bounds:{min:{y:0},max:{y:1.82}},
  gltf:{scene:rigFromGLB(GAMEPLAY_CHARACTERS['Rob Lab Coat'].url).root,animations:[]}
 });
 const draw=(time,state,locomotion=state)=>character.update({h:34,time,facing:1,velocityX:240,velocityY:locomotion==='fall'?300:0,animationState:state,locomotion},()=>null);
 draw(0,'jump');draw(.10,'fall');draw(.20,'run');
 assert.equal(character.groundStride.motion,'landRun');
 assert.equal(character.groundStride.phase,0,'landing starts on a new supporting contact');
 draw(.61,'run');
 const before=character.rig.bones.get('foot_L').getWorldPosition(new T.Vector3());
 draw(.63,'run');
 assert.equal(character.groundStride.motion,'run');
 assert.ok(Math.abs(character.groundStride.phase-(.63-.20)/gameplayGroundPeriod('run'))<1e-10);
 assert.ok(character.rig.bones.get('foot_L').getWorldPosition(new T.Vector3()).distanceTo(before)<1e-8);
 draw(.65,'chainsaw','run');
 assert.equal(character.groundStride,null,'weapon overlay remains authoritative');
 character.dispose();
});
