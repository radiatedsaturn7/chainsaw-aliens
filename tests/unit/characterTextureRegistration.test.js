import test from 'node:test';import assert from 'node:assert/strict';import {registeredUV,validateTextureRegistration} from '../../src/ui/characterStudio/texture-registration.js';
const lip={from:[.748,.467],to:[.748,.476],radius:[.045,.022]};
test('local registration anchors pigment and leaves distant features exactly unchanged',()=>{validateTextureRegistration([lip]);assert.deepEqual(registeredUV(...lip.to,[lip]),lip.from);assert.deepEqual(registeredUV(.5,.5,[lip]),[.5,.5]);assert.deepEqual(registeredUV(.748,.51,[lip]),[.748,.51]);});
test('lip width fit preserves the source height coordinate throughout its support',()=>{for(let x=.7;x<.8;x+=.001)for(let y=.44;y<.51;y+=.001)assert.equal(registeredUV(x,y,[lip])[0],x);});
test('oversized and nonfinite registration requests are rejected',()=>{assert.throws(()=>validateTextureRegistration([{...lip,to:[NaN,.5]}]));assert.throws(()=>validateTextureRegistration([{...lip,to:[.1,.1]}]));assert.throws(()=>validateTextureRegistration([{...lip,radius:[0,.1]}]));});
test('Cait accepted face baseline has no additional texture remapping',async()=>{
 const {readFile}=await import('node:fs/promises');
 const c=JSON.parse(await readFile(new URL('../../src/ui/characterStudio/presets/cait.json',import.meta.url),'utf8'));
 assert.equal(c.textureRegistration.face.length,0);
 assert.ok(c.hiddenMeshes.includes('Directional_brows'));
 validateTextureRegistration(c.textureRegistration.face);
});
test('surface registration rejects invalid indices and UVs',()=>{
 const patch={kind:'surfacePatch',vertices:[{from:[.1,.2],to:[.2,.2]}],triangles:[0,0,3]};
 assert.throws(()=>validateTextureRegistration([patch]));
 assert.throws(()=>validateTextureRegistration([{...patch,triangles:[0,0,0],vertices:[{from:[NaN,.2],to:[.2,.2]}]}]));
});
