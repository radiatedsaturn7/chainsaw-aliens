import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {residualAnchorModel} from '../../src/creatures/ResidualAnchorModel.js';
import {applyCreatureDamageVisuals} from '../../src/creatures/CreatureDamageVisuals.js';
import {buildModelObject,updateModelPose,disposeModelObject} from '../../src/model3d/ModelRender.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
test('damage shading is per-instance, component-specific and reversible without mutating asset data',()=>{
 const m=creatureInspectionModel('watcher'),a=buildModelObject(m),b=buildModelObject(m),original=JSON.stringify(m.materials);
 const opticalFaces=new Set(m.faces.filter(f=>f.material==='optic').map(f=>f.id));
 const findOptical=root=>root.children.find(mesh=>mesh.userData.faceIds?.some(id=>opticalFaces.has(id)));
 const optical=findOptical(a),otherOptical=findOptical(b);assert(optical&&otherOptical,'both instances render the authored optic material');
 const originalEmission=optical.material.emissiveIntensity;
 assert(originalEmission>0,'optics must start emissive');assert.notEqual(optical.material,otherOptical.material);
 applyCreatureDamageVisuals(a,m,{optics:{damage:1,failed:true}});
 assert.equal(optical.material.emissiveIntensity,originalEmission);
 assert.equal(otherOptical.material.emissiveIntensity,originalEmission);
 const byId=new Map(m.faces.map(f=>[f.id,f.component]));for(const mesh of a.children){if(!mesh.isMesh)continue;const colors=mesh.geometry.getAttribute('color');for(let i=0;i<colors.count;i++){const failed=byId.get(mesh.userData.faceIds[i])==='optics';assert.equal(mesh.geometry.getAttribute('creatureEmission').getX(i),failed?0:1);if(!failed)assert.equal(colors.getX(i),1);}}
 applyCreatureDamageVisuals(a,m,{});assert.equal(optical.material.emissiveIntensity,originalEmission);assert.equal(optical.geometry.getAttribute('color').getX(0),1);assert.equal(JSON.stringify(m.materials),original);
 disposeModelObject(a);disposeModelObject(b);
});
for(const id of Object.keys(CREATURE_CATALOG))test(`${id}: GPU skin deformation agrees with authoring pose`,()=>{
 const m=creatureInspectionModel(id),root=buildModelObject(m,{gpuSkinning:true});assert(root.userData.gpuRig);
 const clip=m.animations.find(c=>c.id.startsWith('attack-'))||m.animations.find(c=>c.id==='idle'),time=clip.duration*.48,pose=sampleAnimation(m,clip.id,time),expected=new Map(skinVertices(m,pose).map(v=>[v.id,new T.Vector3(...v.position)]));
 updateModelPose(root,m,{clip:clip.id,time});root.updateMatrixWorld(true);root.userData.gpuRig.skeleton.update();
 for(const mesh of root.children.filter(o=>o.isSkinnedMesh))for(let i=0;i<mesh.geometry.attributes.position.count;i+=11){const p=new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i);mesh.applyBoneTransform(i,p);assert(p.distanceTo(expected.get(mesh.userData.vertexIds[i]))<1e-5);}
 disposeModelObject(root);
});
test('Residual anchor supplies a finite textured mesh rather than a flat rectangle',()=>{
 const m=residualAnchorModel();validateModelDocument(m);assert.equal(m.production.ready,false);assert(m.faces.length>500&&m.faces.length<4000);assert.equal(m.materials.length,4);assert(m.vertices.every(v=>v.position.every(Number.isFinite)));assert(m.faces.every(f=>f.component==='anchor'));
});

test('burnt Display exterior reveals its skinned frame and resets without affecting other instances',()=>{
 const m=creatureInspectionModel('display'),a=buildModelObject(m),b=buildModelObject(m),tags=new Map(m.faces.map(f=>[f.id,f.component]));
 assert(m.damageLayers.exterior.hideOnFailure);assert(m.faces.some(f=>f.component==='joints'));
 applyCreatureDamageVisuals(a,m,{exterior:{damage:1,failed:true}});
 let shell=0,frame=0;
 for(const mesh of a.children){const colors=mesh.geometry.getAttribute('color');for(let i=0;i<colors.count;i++){const tag=tags.get(mesh.userData.faceIds[i]);if(tag==='exterior'){assert.equal(colors.getW(i),0);shell++;}if(tag==='joints'){assert.equal(colors.getW(i),1);frame++;}}}
 assert(shell>0&&frame>0);assert(b.children.every(mesh=>!mesh.material.transparent));
 applyCreatureDamageVisuals(a,m,{});for(const mesh of a.children){assert.equal(mesh.material.transparent,false);assert.equal(mesh.material.depthWrite,true);const colors=mesh.geometry.getAttribute('color');for(let i=0;i<colors.count;i++)assert.equal(colors.getW(i),1);}
});
