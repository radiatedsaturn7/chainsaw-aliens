import test from 'node:test';
import assert from 'node:assert/strict';
import {listProjectFiles, resetProjectFilesForTests} from '../../src/ui/projectFiles.js';
import {upsertCachedProjectFile} from '../../src/ui/serverStorage.js';
import {BUNDLED_CHARACTER_MODELS} from '../../src/model3d/CharacterAssets.js';

test('character browser classification keeps bundled and saved characters, excludes other models',()=>{
 resetProjectFilesForTests();
 const put=(name,data)=>upsertCachedProjectFile('models',name,JSON.stringify({folder:'models',name,data}));
 put('Saved character',{kind:'rtg-model',characterPreset:{name:'Cait'}});
 put('Archived character',{kind:'rtg-model-archive',characterPreset:{name:'Cait'}});
 put('Car wheel',{kind:'rtg-model'});
 put('Scenery',{kind:'rtg-model-archive'});
 const names=()=>listProjectFiles('models',{allowSyncFetch:false}).filter(e=>e.editableCharacter).map(e=>e.name).sort();
 assert.deepEqual(names(),[...BUNDLED_CHARACTER_MODELS.map(a=>a.name),'Saved character','Archived character'].sort());
 put('Saved character',{kind:'rtg-model'});
 assert.ok(!names().includes('Saved character'));
 resetProjectFilesForTests();
});
