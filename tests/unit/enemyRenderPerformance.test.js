import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {builtinEnemyModel} from '../../src/characters/EnemyModels.js';
import {buildModelObject,updateModelPose,disposeModelObject} from '../../src/model3d/ModelRender.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {ModelSpriteFrameCache,modelSpriteFrame} from '../../src/model3d/ModelSpriteFrameCache.js';
import {ModelSpriteRenderer} from '../../src/model3d/ModelSprites.js';

test('GPU enemy bones reproduce CPU poses without rewriting vertex/normal buffers',()=>{
 for(const id of ['husk','couchrobot','head','head-dead']){
  const model=builtinEnemyModel('rtg-enemy-'+id),root=buildModelObject(model,{gpuSkinning:true});assert.ok(root.userData.gpuRig);
  const meshes=root.children.filter(c=>c.isMesh),versions=meshes.map(m=>[m.geometry.attributes.position.version,m.geometry.attributes.normal.version]);
  root.position.set(4,2,-3);root.rotation.y=.8;root.scale.setScalar(2.4);
  for(const clip of model.animations){
   const time=clip.duration*.37,expected=new Map(skinVertices(model,sampleAnimation(model,clip.id,time)).map(v=>[v.id,v.position]));
   updateModelPose(root,model,{clip:clip.id,time});root.updateMatrixWorld(true);root.userData.gpuRig.skeleton.update();
   for(const mesh of meshes){
    for(let i=0;i<mesh.userData.vertexIds.length;i+=113){const actual=mesh.getVertexPosition(i,new T.Vector3());assert.ok(actual.distanceTo(new T.Vector3(...expected.get(mesh.userData.vertexIds[i])))<2e-5,`${id}/${clip.name}/${i}`);}
   }
  }
  assert.deepEqual(meshes.map(m=>[m.geometry.attributes.position.version,m.geometry.attributes.normal.version]),versions);
  disposeModelObject(root);
 }
});
test('visual frame sampling wraps loops, holds nonloops, and retains short attack phases',()=>{
 const looping={duration:1.2,fps:24,loop:true};assert.deepEqual(modelSpriteFrame(looping,.1),modelSpriteFrame(looping,1.3));
 assert.deepEqual(modelSpriteFrame(looping,-.1),modelSpriteFrame(looping,1.1));
 const end=modelSpriteFrame({...looping,loop:false},9);assert.equal(end.time,1.2);
 assert.equal(modelSpriteFrame(null,999).time,0);assert.equal(modelSpriteFrame(looping,NaN).time,0);
 const shoot={duration:.125,fps:24,loop:true};assert.notEqual(modelSpriteFrame(shoot,0).frame,modelSpriteFrame(shoot,.06).frame);
});
test('shared pose cache is bounded by actual pixel bytes and evicts least recently used entries',()=>{
 const model={},cache=new ModelSpriteFrameCache({maxBytes:128,maxEntries:3}),canvas=()=>({width:4,height:4});
 cache.set('a',model,canvas());cache.set('b',model,canvas());assert.ok(cache.get('a',model));cache.set('c',model,canvas());
 assert.equal(cache.get('b',model),null);assert.equal(cache.bytes,128);assert.equal(cache.get('a',{}),null);assert.equal(cache.bytes,64);
 cache.set('large',model,{width:100,height:100});assert.equal(cache.bytes,64);cache.clear();assert.equal(cache.bytes,0);
});
test('same enemy pose across instances and cycles renders once; changed size, transform or model redraws',()=>{
 const previous=globalThis.document;let calls=0;const canvases=[];
 globalThis.document={createElement:()=>{const c={width:0,height:0,getContext:()=>({clearRect(){},drawImage(){},save(){},restore(){}})};canvases.push(c);return c;}};
 let model=builtinEnemyModel('rtg-enemy-husk');const renderer={draw(){calls++;return true;},dispose(){}};
 const sprites=new ModelSpriteRenderer({library:{get:()=>model},renderer});
 try{
  const binding={ref:'rtg-enemy-husk',clip:'idle'};
  const first=sprites.image(binding,.1,{width:64,height:64});
  for(let i=0;i<10;i++)assert.equal(sprites.image(binding,1.1,{width:64,height:64}),first);
  assert.equal(calls,1);sprites.image(binding,.1,{width:128,height:64});assert.equal(calls,2);
  sprites.image({...binding,rotation:[0,.4,0]},.1,{width:64,height:64});assert.equal(calls,3);
  model={...model};sprites.image(binding,.1,{width:64,height:64});assert.equal(calls,4);
  sprites.dispose();assert.equal(sprites.frameCache.bytes,0);
 }finally{globalThis.document=previous;}
});
