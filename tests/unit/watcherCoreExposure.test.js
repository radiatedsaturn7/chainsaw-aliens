import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creatureDamagePose,tickCreatureDamagePose} from '../../src/creatures/CreatureDamagePose.js';
import {skinVertices} from '../../src/model3d/ModelRig.js';
function overheadMaterial(model,pose){
 const vertices=new Map(skinVertices(model,pose||{}).map(v=>[v.id,new T.Vector3(...v.position)]));
 const ray=new T.Ray(new T.Vector3(.02,2,.02),new T.Vector3(0,-1,0)),hits=[];
 for(const f of model.faces){const hit=ray.intersectTriangle(...f.vertices.map(id=>vertices.get(id)),false,new T.Vector3());if(hit)hits.push({y:hit.y,material:f.material});}
 return hits.sort((a,b)=>b.y-a.y)[0]?.material;
}
test('Watcher core is covered until failed legs release its lid at every LOD',()=>{
 for(const lod of [0,1,2]){const m=creatureInspectionModel('watcher',lod);
  assert.equal(overheadMaterial(m,null),'paint');
  assert.equal(overheadMaterial(m,creatureDamagePose(m,'idle',0,{legs:1})),'optic');
  assert.equal(overheadMaterial(m,creatureDamagePose(m,'idle',0,{legs:0})),'paint');
 }
});
test('Watcher hatch opens progressively, survives restore and closes after repair',()=>{
 const e=new Creature('watcher',100,100),part=e.creatureState.components.legs;
 part.failed=true;tickCreatureDamagePose(e,.1);assert(Math.abs(e.failurePoseWeights.legs-1/3)<1e-8);
 for(let i=0;i<3;i++)tickCreatureDamagePose(e,.1);assert.equal(e.failurePoseWeights.legs,1);
 assert(e.getModelSceneVisual().pose);const restored=new Creature('watcher',100,100,{saved:e.snapshot()});assert.equal(restored.failurePoseWeights.legs,1);
 part.failed=false;for(let i=0;i<4;i++)tickCreatureDamagePose(e,.1);assert.equal(e.failurePoseWeights.legs,0);
});
