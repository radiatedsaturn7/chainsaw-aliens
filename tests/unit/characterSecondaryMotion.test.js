import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {bakeSecondaryMotion,isSecondaryMotionSurface,secondaryMotionCandidates,secondaryMotionForOutfit,validateSecondaryMotion} from '../../src/ui/characterStudio/secondary-motion.js';
import {outfitIncludesMesh} from '../../src/ui/characterStudio/outfit-meshes.js';

function fixture(){
 const root=new T.Group(),bone=new T.Bone();bone.name='root';root.add(bone);root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton([bone]);skeleton.calculateInverses();
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute([-.2,.25,0,.2,.35,0,-.2,.45,0,.2,.55,0,-.2,.65,0,.2,.75,0],3));
 geometry.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1],3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,.2,1,.2,0,.8,1,.8],2));
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(Array(24).fill(0),4));geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:24},(_,i)=>i%4===0?1:0),4));geometry.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);
 const mesh=new T.SkinnedMesh(geometry,new T.MeshStandardMaterial());mesh.name='Cait_classic_skinned';mesh.userData.materialParts=[{name:'Rob_Lab_Coat',vertexOffset:0,vertexCount:6}];root.add(mesh);mesh.bind(skeleton);mesh.normalizeSkinWeights();root.updateMatrixWorld(true);skeleton.update();
 const partGeometry=geometry.clone();const part={name:'Rob_Lab_Coat',material:{name:'coat'},geometry:partGeometry};
 return {root,mesh,bones:[bone],parts:[part],byName:{root:bone},skeleton,rest:new Map([['root',bone.position.clone()]])};
}

test('secondary-motion settings are bounded and surface candidates identify hair and cloth',()=>{
 assert.equal(validateSecondaryMotion({}).amplitude,.012,'motion should default to a restrained response');
 assert.throws(()=>validateSecondaryMotion({amplitude:.2}),/6 cm/);
 assert.throws(()=>validateSecondaryMotion({parts:Array.from({length:9},(_,i)=>'coat'+i)}),/eight/);
 assert.equal(isSecondaryMotionSurface('Reporter_blouse','reporterStripe'),true,'fabric pattern names must not suppress a moving blouse');
 assert.equal(isSecondaryMotionSurface('Summer_tank','summerCream'),true,'tank tops must count as moving clothing');
 assert.equal(isSecondaryMotionSurface('Hair_scalp','hairbase'),false,'the fitted scalp cap must remain fixed');
 const c=fixture();c.parts.push({name:'Boot_hardware',material:{name:'Steel'},geometry:c.parts[0].geometry});
 assert.deepEqual(secondaryMotionCandidates(c).map(x=>x.name),['Rob_Lab_Coat']);
});

test('every Cait wardrobe outfit exposes its hair and main garment surfaces to motion baking',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../../src/ui/characterStudio/assets/character.json',import.meta.url))),preset=JSON.parse(fs.readFileSync(new URL('../../src/ui/characterStudio/presets/cait.json',import.meta.url)));
 for(const outfit of preset.wardrobe){
  const candidates=data.meshes.filter(m=>outfitIncludesMesh(m.name,outfit)&&isSecondaryMotionSurface(m.name,m.material)).map(m=>m.name);
  assert.ok(candidates.some(n=>/hair/i.test(n)),`${outfit} should expose hair surfaces`);
  assert.ok(candidates.some(n=>!/hair/i.test(n)),`${outfit} should expose at least one garment surface`);
  assert.ok(!candidates.some(n=>/binding|trim|stitch|hardware|stripe|zipper|boot|shoe|scalp|foot|lining|edge/i.test(n)),`${outfit} should leave small trim and hard accessories unselected`);
 }
 for(const outfit of preset.wardrobe){
  const settings=secondaryMotionForOutfit(preset.secondaryMotion,outfit);
  assert.equal(settings.enabled,true,`${outfit} should have baked-motion settings`);
  assert.equal(settings.amplitude,.012,`${outfit} should use the reduced motion response`);
  assert.ok(settings.parts.some(name=>/hair/i.test(name)),`${outfit} should animate hair`);
  assert.ok(settings.parts.some(name=>!/hair/i.test(name)),`${outfit} should animate clothing`);
  assert.ok(settings.parts.every(name=>data.meshes.some(mesh=>mesh.name===name&&outfitIncludesMesh(mesh.name,outfit))),`${outfit} recipe should contain only its surfaces and shared parts`);
 }
});

test('per-outfit motion recipes do not leak one outfit garment into another',()=>{
 const settings=validateSecondaryMotion({enabled:true,parts:[],outfits:{classic:{enabled:true,parts:['Classic_vest']},purple:{enabled:true,parts:['Purple_cape']}}});
 assert.deepEqual(secondaryMotionForOutfit(settings,'classic').parts,['Classic_vest']);
 assert.deepEqual(secondaryMotionForOutfit(settings,'purple').parts,['Purple_cape']);
 assert.equal(secondaryMotionForOutfit(settings,'casual').enabled,false);
});

test('baked rest and movement clips play through an ordinary Three mixer',()=>{
 const c=fixture(),clips=bakeSecondaryMotion(c,{enabled:true,parts:['Rob_Lab_Coat'],amplitude:.04,looseness:.72,collision:false,baseMotion:'walk'},(character,motion,time)=>{character.bones[0].position.x=Math.sin(time*Math.PI*2)*.05;}) ,rest=clips[0],clip=clips[1];
 assert.equal(rest.name,'secondary-rest');assert.equal(clip.name,'secondary-motion');assert.equal(clip.userData.mode,'movement');
 assert.equal(c.mesh.geometry.morphAttributes.position.length,13);assert.equal(c.mesh.morphTargetInfluences.length,13);
 assert.ok(c.mesh.geometry.morphAttributes.position[0].array.some(v=>Math.abs(v)>1e-6),'rest clip should let loose garments settle slightly');
 const mixer=new T.AnimationMixer(c.root);mixer.clipAction(clip).play();mixer.setTime(clip.duration/12);
 assert.ok(c.mesh.morphTargetInfluences.some(v=>v>.99),'animation should activate its corresponding baked frame');
 mixer.stopAllAction();mixer.uncacheRoot(c.root);
 const restMixer=new T.AnimationMixer(c.root);restMixer.clipAction(rest).play();restMixer.setTime(.5);
 assert.ok(c.mesh.morphTargetInfluences[0]>.99,'idle should select the settled garment target');
 restMixer.stopAllAction();restMixer.uncacheRoot(c.root);
 const rebaked=bakeSecondaryMotion(c,{enabled:true,parts:['Rob_Lab_Coat'],amplitude:.02,looseness:.3,collision:false,baseMotion:'idle'},()=>{})[1];
 assert.equal(rebaked.name,'secondary-motion');assert.equal(c.mesh.geometry.morphAttributes.position.length,13,'rebaking replaces its prior frames instead of stacking duplicate targets');
});

test('hair roots stay fixed while lower hair follows movement',()=>{
 const c=fixture();c.parts[0].name='Hair_guided_cards';c.parts[0].material.name='hair';c.mesh.userData.materialParts[0].name='Hair_guided_cards';
 const clip=bakeSecondaryMotion(c,{enabled:true,parts:['Hair_guided_cards'],amplitude:.04,looseness:.72,collision:false,baseMotion:'walk'},(character,motion,time)=>{character.bones[0].position.x=Math.sin(time*Math.PI*2)*.05;})[1];
 const targets=c.mesh.geometry.morphAttributes.position.slice(1),maxAt=index=>Math.max(...targets.map(target=>Math.hypot(target.getX(index),target.getY(index),target.getZ(index))));
 assert.equal(maxAt(5),0,'the top/root of the hair must stay anchored');assert.ok(maxAt(0)>0,'the lower loose hair should respond to the walking cycle');assert.equal(clip.name,'secondary-motion');
});
