import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
test('Watcher chassis covers its upper and lower openings at every LOD',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('watcher',lod),vertices=new Map(m.vertices.map(v=>[v.id,new T.Vector3(...v.position)])),faces=m.faces.filter(f=>f.component==='core'&&f.material==='paint');
  for(const x of [-.08,.08])for(const z of [-.08,.08])for(const above of [false,true]){
   const ray=new T.Ray(new T.Vector3(x,above?2:0,z),new T.Vector3(0,above?-1:1,0)),hits=[];
   for(const face of faces){const hit=ray.intersectTriangle(...face.vertices.map(id=>vertices.get(id)),false,new T.Vector3());if(hit)hits.push(hit.y);}
   assert(hits.length>0);if(above)assert(Math.max(...hits)>=.78);else assert(Math.abs(Math.min(...hits)-.42)<1e-6);
  }
 }
});
