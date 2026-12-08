import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {convertGLTFScene} from '../../src/model3d/ModelGLTF.js';
import {buildModelObject,ModelCanvasRenderer} from '../../src/model3d/ModelRender.js';
import {automotiveMaterial} from '../../src/model3d/AutomotiveMaterials.js';
test('editable GLB import and JSON roundtrip preserve dielectric optical properties',()=>{
 const source=new T.MeshPhysicalMaterial({name:'Optical test',transmission:1,thickness:.0005,ior:1.376,roughness:.035,attenuationColor:'#dce8ef',attenuationDistance:.2,specularIntensity:.6,specularColor:'#f0e5d8'}),scene=new T.Group();scene.add(new T.Mesh(new T.BoxGeometry(.02,.02,.02),source));
 const model=JSON.parse(JSON.stringify(convertGLTFScene({scene,animations:[]}))),root=buildModelObject(model,{automotive:true}),material=root.children.find(x=>x.isMesh).material;
 for(const key of ['transmission','thickness','ior','roughness','attenuationDistance','specularIntensity'])assert.equal(material[key],source[key],key);
 for(const key of ['attenuationColor','specularColor'])assert.equal(material[key].getHexString(),source[key].getHexString(),key);
});
test('older imported materials stay opaque and unattenuated; unrelated presets ignore imported optics',()=>{
 const old=automotiveMaterial({}, {preset:'gltf-pbr'}),paint=automotiveMaterial({}, {preset:'paint',transmission:1,thickness:4});
 assert.equal(old.transmission,0);assert.equal(old.thickness,0);assert.equal(old.attenuationDistance,Infinity);assert.equal(old.specularIntensity,1);assert.equal(paint.transmission,0);
});

test('character preview keeps scene illumination instead of assigning the vehicle reflection probe',()=>{
 const scene=new T.Group();scene.add(new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshPhysicalMaterial()));const model=convertGLTFScene({scene,animations:[]});
 const r=new ModelCanvasRenderer({authoredVehiclePreview:true});r.scene=new T.Scene();r.renderer={capabilities:{isWebGL2:true},extensions:{has:()=>true},setSize(){},render(){}};r.characterLighting={config:{preset:'neutral'},tuneTextures(){}};
 r.draw({drawImage(){}},{x:0,y:0,w:400,h:400},model,{});
 assert.equal(r.root.userData.automotiveEnvironmentKey,undefined);for(const m of r.root.userData.materials)assert.equal(m.envMap,null);
});
