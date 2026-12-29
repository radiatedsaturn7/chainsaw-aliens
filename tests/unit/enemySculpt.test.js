import test from 'node:test';
import assert from 'node:assert/strict';
import {enemySculpt} from '../../src/characters/EnemySculpt.js';
function mesh(sections){const model={vertices:[],faces:[],nextId:1};enemySculpt(model,{body:'body'})('cloth',sections,{segments:8});return model;}
test('open clothing edges retain distinct positions and normals',()=>{
 const model=mesh([0,1].map(y=>({p:[0,y,0],r:[1,1],arc:[0,Math.PI]})));
 assert.notDeepEqual(model.vertices[0].position,model.vertices[8].position);
 const normals=new Map();for(const f of model.faces)f.vertices.forEach((id,i)=>normals.set(id,f.cornerNormals[i]));
 const a=normals.get(model.vertices[0].id),b=normals.get(model.vertices[8].id);
 assert(a.reduce((n,v,i)=>n+v*b[i],0)<-.8);
});
test('surface relief is included before normal generation',()=>{
 const model=mesh([0,1].map(y=>({p:[0,y,0],r:[1,1],deform:([x,y,z])=>[x,y,z+y*.5]})));
 for(const f of model.faces){
  const p=f.vertices.map(id=>model.vertices.find(v=>v.id===id).position);
  const edge=p[1].map((v,i)=>v-p[0][i]);
  for(const normal of f.cornerNormals){assert(normal.every(Number.isFinite));assert(Math.abs(normal.reduce((n,v,i)=>n+v*edge[i],0))<.4);}
 }
 assert.equal(model.vertices[9].position[2],.5);
});
