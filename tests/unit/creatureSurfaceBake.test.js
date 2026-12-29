import test from 'node:test';import assert from 'node:assert/strict';
import {encodePNG,decodePNG} from '../../tools/creatures/png.mjs';import {sampleSurface,reprojectSurfaces} from '../../tools/creatures/reproject-surfaces.mjs';import {applyPackedSurfaces} from '../../src/creatures/CreaturePackedSurfaces.js';
const texture=color=>({width:2,height:2,png:'data:image/png;base64,'+encodePNG(Uint8Array.from([...color,...color,...color,...color]),2).toString('base64')});
const setup=()=>{const source={materials:[{id:'skin',color:'#ffffff',texture:texture([190,120,90]),surfaceMaps:{normalMap:texture([128,180,240]),roughnessMap:texture([180,180,180]),metalnessMap:texture([0,0,0])},automotive:{roughness:.5,metalness:1}}],faces:[{material:'skin',uv:[[0,0],[1,0],[0,1]]}]};const packed={paintKit:{},materials:structuredClone(source.materials),faces:[{material:'skin',uv:[[.1,.1],[.9,.1],[.1,.9]],sourceUV:[[0,0],[1,0],[0,1]]}]};return {source,packed};};
test('PNG codec roundtrips gray, RGB and RGBA authoring pixels',()=>{
 for(const channels of [1,3,4]){const data=Uint8Array.from({length:4*channels},(_,i)=>i*11),decoded=decodePNG(encodePNG(data,2,2,channels));assert.equal(decoded.channels,channels);assert.deepEqual(decoded.data,data);}
});
test('surface sampling preserves UV vertical orientation and filters colors in linear light',()=>{
 const image={width:2,height:2,channels:3,data:Uint8Array.from([255,0,0,0,255,0,0,0,255,255,255,255])};
 assert.deepEqual(sampleSurface(image,0,1,[]),[255,0,0]);assert.deepEqual(sampleSurface(image,0,0,[]),[0,0,255]);
 const center=sampleSurface(image,.5,.5,[],true);assert(center.every(n=>Math.abs(n-187.516)<.01));
});
test('reprojection preserves skin color, nonmetallic surface and tangent normal orientation',()=>{
 const {source,packed}=setup(),before=JSON.stringify(source),bake=reprojectSurfaces(source,packed,{size:16,padding:1});assert.equal(JSON.stringify(source),before);
 for(let i=0;i<bake.covered.length;i++)if(bake.covered[i]){
  assert.deepEqual([...bake.maps.baseColor.subarray(i*3,i*3+3)],[190,120,90]);assert.equal(bake.maps.roughness[i*3],90);assert.equal(bake.maps.metallic[i*3],0);
  const n=[...bake.maps.normal.subarray(i*3,i*3+3)].map(v=>v/255*2-1);assert(n[1]>0);assert(Math.abs(Math.hypot(...n)-1)<.01);
 }
 assert(bake.metadata.covered>0);assert.equal(bake.maps.emissive.reduce((a,b)=>a+b,0),0);
});
test('packed map bindings do not multiply source material factors twice or lose transparency',()=>{
 const {packed}=setup();packed.materials[0].automotive.opacity=.34;const maps=Object.fromEntries(['baseColor','normal','roughness','metallic','emissive','ao'].map(n=>[n,{name:n}]));
 applyPackedSurfaces(packed,maps);const m=packed.materials[0];assert.equal(m.automotive.opacity,.34);assert.equal(m.automotive.roughness,1);assert.equal(m.automotive.metalness,1);assert.equal(m.texture,maps.baseColor);assert.equal(m.surfaceMaps.normalMap,maps.normal);assert.equal(packed.production.ready,false);
});

test('reprojection refuses rotated UV charts rather than silently corrupting tangent normals',()=>{
 const {source,packed}=setup();packed.faces[0].uv=packed.faces[0].uv.map(([u,v])=>[v,u]);assert.throws(()=>reprojectSurfaces(source,packed,{size:16}),/unrotated/);
});
