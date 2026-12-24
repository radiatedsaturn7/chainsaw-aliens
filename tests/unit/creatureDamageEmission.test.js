import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {applyCreatureDamageVisuals} from '../../src/creatures/CreatureDamageVisuals.js';
test('shared material emission follows each component and restores without adding draws',()=>{
 const root=new T.Group(),geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3));
 const material=new T.MeshStandardMaterial({emissive:'#00ffff',emissiveIntensity:.65}),mesh=new T.Mesh(geometry,material);mesh.userData.faceIds=['a','a','a','b','b','b'];root.add(mesh);
 const model={faces:[{id:'a',component:'optics'},{id:'b',component:'core'}]};
 const mask=()=>Array.from(geometry.getAttribute('creatureEmission').array);
 applyCreatureDamageVisuals(root,model,{optics:{failed:true}});assert.deepEqual(mask(),[0,0,0,1,1,1]);assert.equal(material.emissiveIntensity,.65);
 applyCreatureDamageVisuals(root,model,{optics:{failed:true},core:{failed:true}});assert.deepEqual(mask(),[0,0,0,0,0,0]);
 applyCreatureDamageVisuals(root,model,{});assert.deepEqual(mask(),[1,1,1,1,1,1]);assert.equal(root.children.length,1);assert.equal(mesh.material,material);
 const shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};material.onBeforeCompile(shader,{});
 assert(shader.vertexShader.includes('vCreatureEmission = creatureEmission;'));assert(shader.fragmentShader.includes('totalEmissiveRadiance *= vCreatureEmission;'));
 assert.equal(shader.fragmentShader.split('varying float vCreatureEmission;').length,2);assert(material.customProgramCacheKey().endsWith('|creature-component-emission-v1'));
});

test('component failure retains the terminal wear color while switching off emission',()=>{
 const root=new T.Group(),geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3));
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({emissive:'#00ffff'}));mesh.userData.faceIds=['a','a','a'];root.add(mesh);
 const model={faces:[{id:'a',component:'core'}]};
 applyCreatureDamageVisuals(root,model,{core:{damage:1,failed:false}});
 const worn=Array.from(geometry.getAttribute('color').array);
 applyCreatureDamageVisuals(root,model,{core:{damage:1,failed:true}});
 assert.deepEqual(Array.from(geometry.getAttribute('color').array),worn,'failure must not add a black flash to worn surfaces');
 assert.equal(geometry.getAttribute('creatureEmission').getX(0),0);
 assert(worn[0]>.4&&worn[1]>.3&&worn[2]>.29);
 applyCreatureDamageVisuals(root,model,{});assert.equal(geometry.getAttribute('color').getX(0),1);assert.equal(geometry.getAttribute('creatureEmission').getX(0),1);
});
