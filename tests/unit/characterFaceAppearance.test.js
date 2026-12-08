import test from 'node:test';import assert from 'node:assert/strict';
import {resolveFaceAppearance,setFaceAppearance} from '../../src/ui/characterStudio/face-appearance.js';
test('face panel resolves the same dedicated-atlas overrides as the renderer and edits only the face',()=>{
 const p={appearance:{nasalShadowRecovery:.8,lipRoughness:.32,lowerLipColor:'#b66d52'},faceAtlas:{appearance:{nasalShadowRecovery:0,lowerLipColor:'#b16b50'}}},body=structuredClone(p.appearance);
 assert.notEqual(p.appearance.nasalShadowRecovery,p.faceAtlas.appearance.nasalShadowRecovery);
 assert.equal(resolveFaceAppearance(p).nasalShadowRecovery,p.faceAtlas.appearance.nasalShadowRecovery);
 setFaceAppearance(p,'nasalShadowRecovery',.3);setFaceAppearance(p,'lowerLipColor','#b97058');setFaceAppearance(p,'lipRoughness',.29);
 const saved=JSON.parse(JSON.stringify(p)),effective=resolveFaceAppearance(saved);
 assert.equal(effective.nasalShadowRecovery,.3);assert.equal(effective.lowerLipColor,'#b97058');assert.equal(effective.lipRoughness,.29);assert.deepEqual(saved.appearance,body);
});
test('characters without a dedicated atlas retain their existing appearance controls',()=>{
 const p={appearance:{freckles:.4}};setFaceAppearance(p,'freckles',.6);
 assert.equal(resolveFaceAppearance(p,{pores:.2}).freckles,.6);assert.equal(resolveFaceAppearance(p,{pores:.2}).pores,.2);assert.equal(p.faceAtlas,undefined);
});
