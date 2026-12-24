import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creatureDamagePose} from '../../src/creatures/CreatureDamagePose.js';
import {skinVertices} from '../../src/model3d/ModelRig.js';
function frontMaterial(model,weights){
 const pose=creatureDamagePose(model,'idle',0,weights),vertices=new Map(skinVertices(model,pose||{}).map(v=>[v.id,new T.Vector3(...v.position)]));
 const ray=new T.Ray(new T.Vector3(.01,2.55,2),new T.Vector3(0,0,-1)),hits=[];
 for(const f of model.faces.filter(f=>f.component==='core')){const p=ray.intersectTriangle(...f.vertices.map(id=>vertices.get(id)),false,new T.Vector3());if(p)hits.push({z:p.z,material:f.material});}return hits.sort((a,b)=>b.z-a.z)[0]?.material;
}
test('Demolisher shields cover the power cartridge until both actuators fail at every LOD',()=>{
 for(const lod of [0,1,2]){const m=creatureInspectionModel('demolisher',lod);if(lod===2)assert(m.faces.length<=4000);
  for(const weights of [{},{'left-actuator':1},{'right-actuator':1}])assert.equal(frontMaterial(m,weights),'paint');
  assert.equal(frontMaterial(m,{'left-actuator':1,'right-actuator':1}),'optic');
 }
});
