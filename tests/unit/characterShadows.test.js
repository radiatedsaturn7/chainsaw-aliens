import test from 'node:test';import assert from 'node:assert/strict';
import {castsCharacterShadow,configureCharacterShadows} from '../../src/ui/characterStudio/character-shadows.js';
test('opaque surfaces cast shadows; original and exported hair/eye layers do not',()=>{
 for(const name of ['skin','face','canvas','leather','Hair_primary_mass','Hair_scalp','hairstrands','Directional_brows','lashes','cornea','tear'])assert.equal(castsCharacterShadow({name}),!/(hair|brow|lash|cornea|tear)/i.test(name),name);
 assert.equal(castsCharacterShadow({name:'glass',transparent:true}),false);
 const hair={material:{name:'hairstrands'}};configureCharacterShadows(hair);assert.equal(hair.castShadow,false);assert.equal(hair.receiveShadow,true);
});
test('batched shadow pass skips both packed depth and depth writes, then restores state',()=>{
 let before=0,after=0;const mesh={material:[{name:'face'},{name:'hairstrands'}],onBeforeShadow(){before++},onAfterShadow(){after++}},depth={colorWrite:true,depthWrite:true};configureCharacterShadows(mesh);const hook=mesh.onBeforeShadow;configureCharacterShadows(mesh);assert.equal(mesh.onBeforeShadow,hook);assert.equal(mesh.castShadow,true);
 for(const index of [1,0,1,0]){const group={materialIndex:index,start:12,count:90};mesh.onBeforeShadow(null,mesh,null,null,null,depth,group);assert.equal(group.count,index===0?90:0);assert.equal(depth.colorWrite,index===0);assert.equal(depth.depthWrite,index===0);mesh.onAfterShadow();assert.equal(group.count,90);assert.deepEqual(depth,{colorWrite:true,depthWrite:true});}
 assert.equal(before,4);assert.equal(after,4);
 depth.colorWrite=false;mesh.onBeforeShadow(null,mesh,null,null,null,depth,{materialIndex:0});assert.equal(depth.colorWrite,false);mesh.onAfterShadow();assert.equal(depth.colorWrite,false);
});
