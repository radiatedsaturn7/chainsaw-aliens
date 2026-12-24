import {writeFile} from 'node:fs/promises';
import {connect,baseURL} from './browser.mjs';const b=await connect();const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERROR',e.message));
await p.goto(baseURL+'/tools/character/import.html');await p.waitForFunction(()=>window.ready);await p.bringToFront();
const result=await p.evaluate(async()=>{
 const {loadBundledCharacter}=await import('/src/model3d/CharacterAssets.js');
 const {saveProjectFileAndConfirm,hydrateProjectFilePayload}=await import('/src/ui/projectFiles.js');
 const {archiveModel,decodeModelAsset}=await import('/src/model3d/ModelArchive.js');console.log('Import started');const m=await loadBundledCharacter();console.log('Imported');const name='Character Integration Validation';const archive=await archiveModel(m);const nativeBytes=JSON.stringify(archive).length;console.log('Archived',nativeBytes);
 await saveProjectFileAndConfirm('models',name,archive,{timeoutMs:240000});
 console.log('Save confirmed');const saved=await hydrateProjectFilePayload('models',name);
 if(saved.data.summary.faces!==m.faces.length||saved.data.characterPreset.id!==m.characterPreset.id)throw Error('Native save roundtrip changed character');
 return {nativeBytes,name,vertices:saved.data.summary.vertices,animations:saved.data.summary.animations.map(c=>c.name),preset:saved.data.characterPreset.id};
});console.log(JSON.stringify(result));await writeFile('tools/character/storage-result.json',JSON.stringify(result,null,2));await b.close();
