import test from 'node:test';import assert from 'node:assert/strict';
import {meshGeometry,ambientVisibility,bakeMeshMaps} from '../../tools/creatures/mesh-map-baker.mjs';
const plane=(ceiling=false)=>({paintKit:{},vertices:[[-2,0,-2],[2,0,-2],[2,0,2],[-2,0,2],[-2,.2,-2],[2,.2,-2],[2,.2,2],[-2,.2,2]].map((position,id)=>({id,position})),faces:[{vertices:[0,2,1],uv:[[0,0],[1,1],[1,0]],cornerNormals:[[0,1,0],[0,1,0],[0,1,0]]},{vertices:[0,3,2],uv:[[0,0],[0,1],[1,1]],cornerNormals:[[0,1,0],[0,1,0],[0,1,0]]},...(ceiling?[{vertices:[4,5,6],uv:[[0,0],[0,0],[0,0]]},{vertices:[4,6,7],uv:[[0,0],[0,0],[0,0]]}]:[])]});
test('open plane remains unoccluded; an overhead surface darkens the same sample',()=>{
 const open=meshGeometry(plane()),covered=meshGeometry(plane(true));
 assert.equal(ambientVisibility(open,[0,0,0],[0,1,0],{radius:1}),1);
 assert(ambientVisibility(covered,[0,0,0],[0,1,0],{radius:1})<.1);
 assert.equal(ambientVisibility(covered,[0,0,0],[0,1,0],{radius:.1}),1);
});
test('rasterized bakes preserve flat curvature, coverage, and deterministic occlusion',()=>{
 const a=bakeMeshMaps(plane(),{size:16,samples:8,padding:0}),b=bakeMeshMaps(plane(true),{size:16,samples:8,padding:0});
 assert.equal(a.metadata.covered,256);assert(a.ao.every(v=>v===255));assert(a.curvature.every(v=>v===128));assert(b.ao[8*16+8]<64);
 assert.deepEqual(b.ao,bakeMeshMaps(plane(true),{size:16,samples:8,padding:0}).ao);
 assert.throws(()=>bakeMeshMaps({...plane(),paintKit:null}));
});

test('signed curvature distinguishes convex and concave normal variation',()=>{
 const positions=[[1,0,0],[0,1,0],[0,0,1]],make=sign=>({paintKit:{},vertices:positions.map((position,id)=>({id,position})),faces:[{vertices:[0,1,2],uv:[[.1,.1],[.9,.1],[.1,.9]],uvIsland:'curved',cornerNormals:positions.map(p=>p.map(v=>v*sign))}]});
 const convex=bakeMeshMaps(make(1),{size:16,samples:4,padding:0}),concave=bakeMeshMaps(make(-1),{size:16,samples:4,padding:0});
 for(let i=0;i<convex.coverage.length;i++)if(convex.coverage[i]){assert(convex.curvature[i]>128);assert(concave.curvature[i]<128);}
});
test('padding expands data without claiming the dilated gutter as mesh coverage',()=>{
 const model=plane(true);for(const face of model.faces)face.uv=face.uv.map(p=>p.map(v=>.25+v*.5));
 const a=bakeMeshMaps(model,{size:16,samples:4,padding:0}),b=bakeMeshMaps(model,{size:16,samples:4,padding:1});
 assert.deepEqual(a.coverage,b.coverage);assert.equal(a.metadata.covered,64);assert.equal(b.metadata.padding,1);assert(b.ao[8*16+3]<a.ao[8*16+3]);assert.equal(b.coverage[8*16+3],0);
});

test('bake identity ignores IDs and tiny engine roundoff but detects changed geometry and UVs',async()=>{
 const {creatureBakeIdentity}=await import('../../src/creatures/CreatureBakeIdentity.js');const model=plane(),copy=structuredClone(model),identity=creatureBakeIdentity(model);
 copy.vertices.forEach(v=>{v.id='renamed-'+v.id;v.position[0]+=1e-15;});copy.faces.forEach(f=>f.vertices=f.vertices.map(id=>'renamed-'+id));assert.equal(creatureBakeIdentity(copy),identity);
 copy.vertices[0].position[0]+=.001;assert.notEqual(creatureBakeIdentity(copy),identity);
 const uv=structuredClone(model);uv.faces[0].uv[0][0]+=.001;assert.notEqual(creatureBakeIdentity(uv),identity);
});
