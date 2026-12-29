import test from 'node:test';
import assert from 'node:assert/strict';
import {dialogueAnimations,sampleDialogue,dialogueOptions,isDialogueUpperBone,sequenceSample} from '../../src/ui/characterStudio/dialogue-animation.js';
const names=['idle_relaxed','explain_casual','explain_detailed','skeptical','sarcastic','frustrated','arms_crossed','amused','vulnerable','listening'].map(n=>'dialogue_'+n);
function numbers(value){return typeof value==='number'?[value]:value&&typeof value==='object'?Object.values(value).flatMap(numbers):[];}
test('ten reusable dialogue assets have deterministic finite samples',()=>{
 assert.deepEqual(dialogueAnimations.map(c=>c.name),names);
 for(const c of dialogueAnimations){
  assert.ok(c.duration>=3&&c.duration<=12);assert.equal(c.phases.entry+c.phases.hold+c.phases.exit,c.duration);
  for(let frame=0;frame<=c.duration*30;frame++){
   const s=sampleDialogue(c.name,frame/30);assert.ok(numbers(s).every(Number.isFinite));assert.deepEqual(s,sampleDialogue(c.name,frame/30));
  }
 }
 assert.equal(sampleDialogue('walk',0),null);
});
test('conversation loop closes and entry/exit return gestures to rest',()=>{
 assert.deepEqual(sampleDialogue(names[0],0),sampleDialogue(names[0],10));
 for(const c of dialogueAnimations.filter(c=>!c.loop))for(const t of [0,c.duration,c.duration+10]){
  const pose=sampleDialogue(c.name,t,{facialAccents:true});
  for(const arm of Object.values(pose.arms))assert.equal(arm.weight,0);
  assert.ok(numbers(pose.rotations).every(v=>Math.abs(v)<1e-12));
  assert.ok(numbers(pose.positions).every(v=>Math.abs(v)<1e-12));
 }
});
test('facial accents are opt-in and body clips leave gaze and lip sync free',()=>{
 assert.deepEqual(sampleDialogue('dialogue_skeptical',1.5).positions,{});
 assert.ok(sampleDialogue('dialogue_skeptical',1.5,{facialAccents:true}).positions.oculi01_L[1]>0);
 assert.equal(sampleDialogue('dialogue_sarcastic',1.75).rotations.eye_R,undefined);
 assert.ok(sampleDialogue('dialogue_sarcastic',1.75,{facialAccents:true}).rotations.eye_R[1]>0);
});
test('intensity, speed and handedness are independent reusable controls',()=>{
 const name='dialogue_explain_casual',right=sampleDialogue(name,2),left=sampleDialogue(name,2,{handedness:'left'});
 assert.deepEqual(left.arms.L.upper,right.arms.R.upper.map((v,i)=>i===0?-v:v));assert.equal(left.arms.R,undefined);
 assert.deepEqual(sampleDialogue(name,1,{speed:2}),right);
 const zero=sampleDialogue(name,2,{intensity:0});assert.equal(zero.arms.R.weight,0);assert.ok(numbers(zero.rotations).every(v=>v===0));
 for(const bad of [{speed:0},{intensity:NaN},{handedness:'unknown'}])assert.throws(()=>dialogueOptions(bad));
});
test('upper-body mask excludes planted feet, root, pelvis and all leg bones',()=>{
 for(const b of ['root','pelvis_L','upperleg01_R','lowerleg02_L','foot_R','toe2-1_L'])assert.equal(isDialogueUpperBone(b),false);
 for(const b of ['spine01','head','clavicle_L','upperarm01_R','wrist_L','finger1-1_R'])assert.equal(isDialogueUpperBone(b),true);
});
test('sequence advances, wraps and respects playback speed',()=>{
 assert.equal(sequenceSample(0).name,names[0]);assert.equal(sequenceSample(10).name,names[1]);
 assert.equal(sequenceSample(5,undefined,{speed:2}).name,names[1]);
 const total=dialogueAnimations.reduce((n,c)=>n+c.duration,0);assert.deepEqual(sequenceSample(total),sequenceSample(0));
 assert.throws(()=>sequenceSample(0,[]));assert.throws(()=>sequenceSample(0,['missing']));
});
test('animation editor import preserves one-shot policy and independent channel masks',async()=>{
 const T=await import('../../src/vendorBridge/three.js');
 const {convertGLTFScene}=await import('../../src/model3d/ModelGLTF.js');
 const scene=new T.Group(),arm=new T.Bone(),eye=new T.Bone();arm.name='upperarm01_R';eye.name='eye_R';scene.add(arm,eye,new T.Mesh(new T.BoxGeometry(.1,.1,.1),new T.MeshStandardMaterial()));
 const animation=new T.AnimationClip('gesture',1,[new T.QuaternionKeyframeTrack('upperarm01_R.quaternion',[0,1],[0,0,0,1,0,0,.1,Math.sqrt(.99)])]);
 scene.userData.animationSettings={gesture:{loop:false,independentChannels:true}};
 const model=convertGLTFScene({scene,animations:[animation]});
 const clip=model.animations[0],joint=model.joints.find(j=>j.name===arm.name),eyeJoint=model.joints.find(j=>j.name===eye.name);
 assert.equal(clip.loop,false);assert.deepEqual(Object.keys(clip.tracks),[joint.id]);assert.equal(clip.tracks[eyeJoint.id],undefined);
});
test('upper-body blending preserves base feet, root, gaze and jaw exactly',async()=>{
 const T=await import('../../src/ui/characterStudio/vendor/three.module.js'),{blendDialoguePose}=await import('../../src/ui/characterStudio/dialogue-animation.js');
 const bones=['root','foot_L','upperarm01_R','eye_L','jaw'].map(name=>{const b=new T.Bone();b.name=name;b.position.set(1,2,3);return b;});const root=new T.Group();bones.forEach(b=>root.add(b));
 const character={bones,root,_idleAnchor:new T.Vector3(1,2,3),_idleAnchorKey:'base'};
 blendDialoguePose(character,()=>{for(const b of bones){b.position.set(3,4,5);b.rotation.x=.4;}character._idleAnchorKey='changed';},{blend:.5});
 for(const b of bones.filter(b=>b.name!=='upperarm01_R')){assert.deepEqual(b.position.toArray(),[1,2,3]);assert.equal(b.quaternion.x,0);}
 assert.deepEqual(bones[2].position.toArray(),[2,3,4]);assert.ok(Math.abs(bones[2].rotation.x-.2)<1e-6);assert.equal(character._idleAnchorKey,'base');
});
