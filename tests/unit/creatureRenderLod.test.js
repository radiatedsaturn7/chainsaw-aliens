import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureRenderLod} from '../../src/creatures/CreatureRenderLod.js';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {modelAssets} from '../../src/model3d/ModelAssets.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
test('projected size selects detail with stable thresholds',()=>{
 assert.equal(creatureRenderLod(220),0);assert.equal(creatureRenderLod(140),1);assert.equal(creatureRenderLod(70),2);
 assert.equal(creatureRenderLod(170,0),0);assert.equal(creatureRenderLod(190,1),1);
 assert.equal(creatureRenderLod(100,2),2);assert.equal(creatureRenderLod(90,1),1);assert.equal(creatureRenderLod(NaN),0);
});
test('all creature render LODs preserve live joint transforms and full-detail collision',()=>{
 for(const id of Object.keys(CREATURE_CATALOG)){
  const e=new Creature(id,100,100);e.manifestAlpha=1;e.animationClock=.31;e.creatureState.phase='idle';
  const source=e.inspectionModel,original=e.getModelSceneVisual(),contacts=e.componentRects(),world=jointMatrices(source,original.pose||sampleAnimation(source,original.model.clip,original.time));
  for(const lod of [1,2]){
   e.renderLod=undefined;const visual=e.getRenderModelSceneVisual((lod===1?140:70)/e.height);
   assert(visual.model.ref.endsWith('-lod'+lod),id+' compatible LOD '+lod);
   const target=modelAssets.get(visual.model.ref),matrices=jointMatrices(target,visual.pose||sampleAnimation(target,visual.model.clip,visual.time));
   for(const j of source.joints){const other=target.joints.find(t=>t.name===j.name);assert.deepEqual(matrices.get(other.id).elements,world.get(j.id).elements,id+' '+j.name);}
   assert.deepEqual(e.componentRects(),contacts);assert.equal(e.inspectionModel,source);assert.equal(e.getModelSceneVisual().model.ref,e.modelRef);
   assert.deepEqual([visual.x,visual.y,visual.w,visual.h],[original.x,original.y,original.w,original.h]);
  }
 }
});

test('runtime wheel, track and failed-arm transforms survive LOD remapping',()=>{
 for(const id of ['employee','extinguisher','assembler']){
  const e=new Creature(id,100,100);e.animationClock=.4;e.wheelAngle=1.2;e.trackTravel=.3;
  if(e.failurePoseWeights)for(const part of Object.keys(e.failurePoseWeights))e.failurePoseWeights[part]=.7;
  e.assemblerChamberOpen=.6;
  const full=e.getModelSceneVisual(),a=jointMatrices(e.inspectionModel,full.pose||{});
  for(const pixels of [140,70]){e.renderLod=undefined;const p=e.getRenderModelSceneVisual(pixels/e.height),m=modelAssets.get(p.model.ref),b=jointMatrices(m,p.pose||{});
   for(const j of e.inspectionModel.joints)assert.deepEqual(a.get(j.id).elements,b.get(m.joints.find(t=>t.name===j.name).id).elements,id+' '+j.name);
  }
 }
});

test('render detail changes reuse prepared variants without registering assets mid-frame',()=>{
 const e=new Creature('employee',100,100),revision=modelAssets.revision;
 for(let pass=0;pass<4;pass++)for(const pixels of [220,140,70]){e.renderLod=undefined;e.getRenderModelSceneVisual(pixels/e.height);assert.equal(modelAssets.revision,revision);}
 const another=new Creature('employee',200,100);assert.equal(modelAssets.revision,revision);assert.equal(another.inspectionModel,e.inspectionModel);
});
