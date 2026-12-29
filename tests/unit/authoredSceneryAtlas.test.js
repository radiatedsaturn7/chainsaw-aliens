import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {AUTHORED_ATLAS_SIZE,AUTHORED_ATLAS_PROFILES,authoredAtlasPixels,authoredAtlasRGBA,authoredAtlasNormalPixels} from '../../src/model3d/AuthoredSceneryAtlas.js';
import {SCENERY_MODEL_NAMES,builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {buildModelObject,disposeModelObject} from '../../src/model3d/ModelRender.js';
import {LevelTerrain3D} from '../../src/model3d/LevelTerrain3D.js';

test('the nine original material atlas cells are distinct, deterministic, and editable',()=>{
 assert.equal(AUTHORED_ATLAS_SIZE,128);assert.equal(AUTHORED_ATLAS_PROFILES.length,9);
 const hashes=new Set();
 for(const profile of AUTHORED_ATLAS_PROFILES){
  const p=authoredAtlasPixels(profile),copy=authoredAtlasPixels(profile);
  assert.equal(p.length,128*128);assert(new Set(p).size>70);
  assert.deepEqual(p,copy);p[0]='#ff00ff';assert.notEqual(authoredAtlasPixels(profile)[0],p[0]);
  assert.equal(authoredAtlasRGBA(profile).length,128*128*4);
  const n=authoredAtlasNormalPixels(profile);assert.equal(n.length,64*64);assert(new Set(n).size>30);
  hashes.add(copy.join(''));
 }
 assert.equal(hashes.size,9);
});

test('built-in model maps use atlas material classes and actual GPU repeat sampling without changing stock IDs',()=>{
 assert.equal(SCENERY_MODEL_NAMES.length,31);
 let count=0;
 for(const name of SCENERY_MODEL_NAMES){
  const m=validateModelDocument(builtinSceneryModel(name));
  const sourced=m.materials.filter(x=>x.texture?.authoredAtlas);
  if(sourced.length){
   count++;
   assert(sourced.every(x=>x.texture.width===128&&x.texture.wrap==='repeat'));
   const mesh=buildModelObject(m);let actual=0;
   mesh.traverse(o=>{if(o.isMesh&&o.material.map?.wrapS===T.RepeatWrapping)actual++});
   assert(actual>0,name);disposeModelObject(mesh);
  }
 }
 assert(count>=22,'Atlas coverage regressed');
});

test('terrain face samples shared four-tile material coordinates, preserving geometric profiles',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 assert.equal(terrain.panel.map.image.width,128);
 const a=terrain.panelGeometry(29,29,.6,0,0),b=terrain.panelGeometry(29,29,.6,1,0);
 assert.notEqual(a,b);assert.equal(a.attributes.position.count,b.attributes.position.count);
 const uvA=a.attributes.uv,uvB=b.attributes.uv;
 for(let i=0;i<uvA.count;i++)assert(Math.abs(uvB.getX(i)-uvA.getX(i)-.25)<1e-5);
 assert.equal(terrain.panelGeometry(29,29,.6,4,0),a);
 terrain.dispose();
});

test('animated door leaves retain geometry and share the original material atlas',async()=>{
 const {LabDoorScene3D}=await import('../../src/model3d/LabDoorScene3D.js');
 const scene=new T.Scene(),doors=new LabDoorScene3D(scene),world={tileSize:32,labDoors:[{id:'a',x:1,y:17,h:4,progress:0,accent:'#9df3ff'},{id:'b',x:8,y:17,h:4,progress:0,accent:'#ff9f3a'}]};
 const view={x:0,y:0,width:500,height:700};doors.update(world,view,{tileDepth:160});
 const a=doors.entries.get('a'),b=doors.entries.get('b');
 assert(a.materials[0].map?.isDataTexture&&a.materials[0].map===b.materials[0].map);
 const before=a.leaves.map(l=>l.scale.toArray());world.labDoors[0].progress=.5;doors.update(world,view,{tileDepth:160});
 assert.deepEqual(a.leaves.map(l=>l.scale.toArray()),before);
 assert.deepEqual(a.leaves.map(l=>l.position.y),[32,-160]);
 doors.dispose();assert.equal(doors.maps.size,0);assert.equal(scene.children.length,0);
});
