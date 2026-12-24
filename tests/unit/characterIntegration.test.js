import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeMenuDocument,createMenuDocument} from '../../src/menus/MenuDocument.js';
import {getEditorMenuSpec,validateSharedEditorMenuSpecs} from '../../src/ui/shared/editorMenuSpec.js';
import {listProjectFiles} from '../../src/ui/projectFiles.js';
import {CAIT_MODEL_NAME} from '../../src/model3d/CharacterAssets.js';
test('character participates in shared editor and asset catalogs',()=>{
 assert.equal(getEditorMenuSpec('character').workSurface,'stage');assert.deepEqual(validateSharedEditorMenuSpecs(),[]);
 assert.equal(listProjectFiles('models',{allowSyncFetch:false}).filter(x=>x.name===CAIT_MODEL_NAME).length,1);
});
test('animated menu model binding survives serialized document roundtrip',()=>{
 const doc=createMenuDocument();doc.screens[0].elements.push({id:'character',type:'model',model:{ref:CAIT_MODEL_NAME,clip:'walk',speed:.8,rotation:[0,.4,0]}});
 const out=normalizeMenuDocument(JSON.parse(JSON.stringify(normalizeMenuDocument(doc))));
 const model=out.screens[0].elements.find(e=>e.id==='character');assert.equal(model.type,'model');assert.equal(model.model.clip,'walk');assert.equal(model.model.speed,.8);assert.equal(model.model.rotation[1],.4);
});
test('bundled benchmark retains skin, fingers, movement and ten dialogue animations',()=>{
 const bytes=fs.readFileSync(new URL('../../src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url));
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString().trim());
 const dialogue=JSON.parse(fs.readFileSync(new URL('../../src/ui/characterStudio/animations/dialogue-library.json',import.meta.url))).clips;
 assert.deepEqual(gltf.animations.map(a=>a.name).sort(),['idle','tpose','walk','wave',...dialogue.map(c=>c.name)].sort());
 for(const clip of dialogue){const animation=gltf.animations.find(a=>a.name===clip.name);assert.equal((animation.extras||gltf.nodes.find(n=>n.extras?.animationSettings)?.extras.animationSettings[clip.name]).loop,clip.loop);assert.ok(animation.channels.every(c=>!/^eye_|^jaw$/.test(gltf.nodes[c.target.node].name)));}assert.equal(gltf.skins[0].joints.length,163);
 assert.equal(gltf.meshes.length,1);assert.ok(gltf.images.length>0);
 const preset=JSON.parse(fs.readFileSync(new URL('../../src/ui/characterStudio/benchmark/candidate.json',import.meta.url)));
 assert.ok(preset.hairstyle.guides.length>20);assert.ok(preset.wardrobe.includes('casual'));
});

test('encoded model textures remain self-contained and reject external texture addresses',async()=>{
 const {createModelDocument,validateModelDocument}=await import('../../src/model3d/ModelDocument.js');
 const doc=createModelDocument();doc.materials[0].texture={width:1,height:1,png:'data:image/png;base64,iVBORw0KGgo='};
 assert.equal(validateModelDocument(JSON.parse(JSON.stringify(doc))).materials[0].texture.png,doc.materials[0].texture.png);
 doc.materials[0].texture.png='https://example.com/not-embedded.png';assert.throws(()=>validateModelDocument(doc),/texture/);
});

test('cutscene preparation resolves referenced actor states before playback',async()=>{
 const {prepareCutsceneModels}=await import('../../src/model3d/ModelPreparation.js');const loaded=[];
 const result=await prepareCutsceneModels({assets:[{id:'a',ref:'Cait Actor'}],clips:[{type:'actor',assetId:'a',stateId:'idle',stateEvents:[{stateId:'wave'}]}]},
 {load:()=>({data:{states:[{id:'idle',animation:{model:{ref:'Cait'}}},{id:'wave',animation:{model:{ref:'Cait'}}},{id:'unused',animation:{model:{ref:'Other'}}}]}}),hydrate:()=>{throw Error('Unexpected reload');},library:{prepare:async ref=>loaded.push(ref)}});
 assert.deepEqual(result,['Cait']);assert.deepEqual(loaded,['Cait']);
});

test('large model archive roundtrip preserves editable geometry, skinning and authoring data',async()=>{
 const {archiveModel,decodeModelAsset}=await import('../../src/model3d/ModelArchive.js');
 const {createModelDocument,addPrimitive}=await import('../../src/model3d/ModelDocument.js');
 const {ModelAssetLibrary}=await import('../../src/model3d/ModelAssets.js');
 const model=createModelDocument('Character');addPrimitive(model,'box');model.characterPreset={id:'test',wardrobe:['classic','casual']};
 const archive=await archiveModel(model);assert.equal(archive.kind,'rtg-model-archive');assert.deepEqual(await decodeModelAsset(JSON.parse(JSON.stringify(archive))),model);
 const library=new ModelAssetLibrary({load:()=>({data:archive})});const loaded=await library.prepare('Character');assert.deepEqual(loaded,model);loaded.name='Independent';assert.equal(model.name,'Character');
});

test('animation selection survives regeneration that changes native clip ids',async()=>{
 const {stableModelClipReference}=await import('../../src/model3d/ModelBinding.js');
 assert.equal(stableModelClipReference({animations:[{id:'clip-123',name:'walk'}]},'clip-123'),'walk');
 assert.equal(stableModelClipReference({animations:[{id:'clip-456',name:'walk'}]},'walk'),'walk');
 assert.equal(stableModelClipReference({animations:[{id:'a',name:'walk'},{id:'b',name:'walk'}]},'b'),'b');
});
