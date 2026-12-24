import test from 'node:test';import assert from 'node:assert/strict';
import {LevelScene3D} from '../../src/model3d/LevelScene3D.js';
import * as T from '../../src/vendorBridge/three.js';
function fixture(){const scene=new LevelScene3D();scene.scene=new T.Scene();return scene;}
function entry(){const root=new T.Group(),geometry=new T.BufferGeometry(),material=new T.MeshBasicMaterial();let disposed=0;geometry.addEventListener('dispose',()=>disposed++);root.add(new T.Mesh(geometry,material));root.userData.materials=[material];return {root,group:root,model:{},get disposed(){return disposed;}};}
function attach(scene,key,e){scene.entries.set(key,e);scene.scene.add(e.group);}
test('returning to a creature LOD reuses its GPU object and final release disposes every variant',()=>{
 const s=fixture(),key={},a=entry(),b=entry();attach(s,key,a);s.parkCreatureVariant(key);assert.equal(a.disposed,0);assert.equal(a.group.parent,null);
 attach(s,key,b);s.parkCreatureVariant(key);assert.equal(s.takeCreatureVariant(key,a.model),a);assert.equal(a.group.parent,s.scene);
 s.release(key);assert.equal(a.disposed,1);assert.equal(b.disposed,1);assert.equal(s.entries.size,0);assert.equal(s.creatureVariants.size,0);
});
test('inactive GPU cache is globally bounded and cannot reuse another creature instance',()=>{
 const s=fixture(),items=[];
 for(let i=0;i<6;i++){const key={},e=entry();items.push({key,e});attach(s,key,e);s.parkCreatureVariant(key);}
 assert.equal(s.creatureVariants.size,4);assert.equal(items[0].e.disposed,1);assert.equal(items[1].e.disposed,1);
 assert.equal(s.takeCreatureVariant({},items[5].e.model),null);
 for(const {key,e}of items){s.release(key);assert.equal(e.disposed,1);}assert.equal(s.creatureVariants.size,0);
});
test('disposing the scene also clears detached cached variants',()=>{
 const s=fixture(),key={},a=entry();attach(s,key,a);s.parkCreatureVariant(key);s.dispose();assert.equal(a.disposed,1);assert.equal(s.creatureVariants.size,0);
});
