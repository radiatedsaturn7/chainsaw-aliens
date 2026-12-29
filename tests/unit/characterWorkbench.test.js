import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {auditCharacter,MaterialPreview,cloneReviewRoot,validateWorkbench,solveLimb} from '../../src/ui/characterStudio/workbench-core.js';
import {applyNormalSettings,validateNormalSettings} from '../../src/ui/characterStudio/normal-map-settings.js';
test('audit identifies missing UV channel and incorrect data-map color space',()=>{
 const g=new T.BoxGeometry(),m=new T.MeshStandardMaterial(),t=new T.Texture({width:4,height:4});t.channel=1;t.colorSpace=T.SRGBColorSpace;m.normalMap=t;
 const r=auditCharacter({parts:[new T.Mesh(g,m)]});assert.ok(r.issues.some(i=>i.message.includes('missing uv1')));assert.ok(r.issues.some(i=>i.message.includes('color data')));assert.equal(r.textures,1);
});
test('preview restores shared maps and normal settings without changing source texture',()=>{
 const m=new T.MeshStandardMaterial(),t=new T.Texture();t.colorSpace=T.SRGBColorSpace;m.normalMap=t;const p=new MaterialPreview();p.nonColor(m,'normalMap');assert.notEqual(m.normalMap,t);assert.equal(t.colorSpace,T.SRGBColorSpace);p.strength(m,.4,true);p.map(m,'normalMap',false);p.restore();assert.equal(m.normalMap,t);assert.deepEqual(m.normalScale.toArray(),[1,1]);
});
test('baseline has independent bones geometry and materials',()=>{
 const root=new T.Group(),bone=new T.Bone(),mesh=new T.SkinnedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial());root.add(bone,mesh);mesh.bind(new T.Skeleton([bone]));const copy=cloneReviewRoot(root),m=copy.children[1];assert.notEqual(m.geometry,mesh.geometry);assert.notEqual(m.material,mesh.material);assert.equal(m.skeleton.bones[0],copy.children[0]);m.skeleton.bones[0].rotation.x=1;assert.equal(bone.rotation.x,0);
});
test('normal settings validate and preserve negative green scale',()=>{const m=new T.MeshStandardMaterial();applyNormalSettings(m,{normalStrength:.3,normalFlipY:true});assert.deepEqual(m.normalScale.toArray(),[.3,-.3]);assert.throws(()=>validateNormalSettings({normalStrength:3}));assert.throws(()=>validateNormalSettings({normalFlipY:'yes'}));});
test('saved poses reject malformed transforms',()=>{assert.throws(()=>validateWorkbench({poses:[{name:'Bad',bones:{head:{position:[0,0,NaN],quaternion:[0,0,0,1]}}}]}));assert.doesNotThrow(()=>validateWorkbench({expressions:[{name:'Calm',values:{blink:.2}}]}));});
test('limb solver moves towards reachable targets within bounded joint rotation',()=>{const root=new T.Group(),a=new T.Bone(),b=new T.Bone(),c=new T.Bone();root.add(a);a.add(b);b.add(c);b.position.y=1;c.position.y=1;const rig={root,byName:{upperarm01_L:a,lowerarm01_L:b,wrist_L:c}};const d=solveLimb(rig,'leftHand',new T.Vector3(.8,1.5,0));assert.ok(d<.15);assert.ok(new T.Quaternion().angleTo(a.quaternion)<=1.25001);assert.ok(new T.Quaternion().angleTo(b.quaternion)<=1.75001);});
