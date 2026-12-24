import {readFile} from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import {eyelidPigment,validateMakeup} from '../../src/ui/characterStudio/eyelid-makeup.js';
const rows=[{x:.015,upper:[1.56,.1],lower:[1.56,.1]},{x:.03,upper:[1.566,.1],lower:[1.556,.1]},{x:.05,upper:[1.56,.1],lower:[1.56,.1]}];
test('eyeliner is a narrow lid-contour band, separate from smoky shadow',()=>{
 assert.ok(eyelidPigment(.03,1.566,rows).liner>.9);
 assert.equal(eyelidPigment(.03,1.575,rows).liner,0);
 assert.ok(eyelidPigment(.03,1.569,rows).shadow>0);
 assert.equal(eyelidPigment(.03,1.566,rows,{upperThickness:0}).liner,0);
 assert.equal(eyelidPigment(.03,1.556,rows,{lowerThickness:0}).liner,0);
 assert.equal(eyelidPigment(.03,1.566,rows,{opacity:0}).liner,0);
});
test('liner follows changed margins and supports independent corners',()=>{
 const moved=rows.map(r=>({...r,upper:[r.upper[0]-.003,.1]}));
 assert.ok(eyelidPigment(.03,1.563,moved).liner>.9);
 assert.equal(eyelidPigment(.015,1.56,rows,{innerCoverage:0}).liner,0);
 assert.ok(eyelidPigment(.051,1.56022,rows).liner>0);
 assert.equal(eyelidPigment(.051,1.56022,rows,{outerExtension:0}).liner,0);
 assert.deepEqual(eyelidPigment(-.03,1.566,rows),eyelidPigment(.03,1.566,rows));
 assert.throws(()=>validateMakeup({upperThickness:NaN}));
 assert.throws(()=>validateMakeup({color:'black'}));
});
import {readFileSync} from 'node:fs';
import {buildWaistBand} from '../../src/ui/characterStudio/waist-band.js';
import {solidifyGarment} from '../../src/ui/characterStudio/garment-thickness.js';
test('closed spline belt preserves the skeleton and has smooth seam and uniform thickness',()=>{
 const original=JSON.parse(readFileSync(new URL('../../src/ui/characterStudio/assets/character.json',import.meta.url)));
 const data={bones:original.bones,meshes:original.meshes.filter(m=>m.name==='Classic_trousers')};
 const before=JSON.stringify(data.bones),cfg={mesh:'Classic_belt',target:'Classic_trousers',height:.98,width:.037,thickness:.003,radiusX:.177,radiusZ:.116,centerZ:.025,frontDrop:.006,buckleWidth:.048,buckleHeight:.05,buckleThickness:.008};
 buildWaistBand(data,cfg);const belt=data.meshes.find(m=>m.name===cfg.mesh);
 assert.equal(JSON.stringify(data.bones),before);
 for(let k=0;k<15;k++)assert.ok(Math.abs(belt.position[k]-belt.position[belt.position.length-15+k])<1e-8);
 for(let i=0;i<belt.position.length/3;i+=5){
  const a=belt.position.slice((i+1)*3,(i+2)*3),b=belt.position.slice((i+2)*3,(i+3)*3);
  assert.ok(Math.abs(Math.hypot(...a.map((v,k)=>v-b[k]))-cfg.thickness)<1e-8);
 }
 for(let i=0;i<belt.skinWeight.length;i+=4)assert.ok(Math.abs(belt.skinWeight.slice(i,i+4).reduce((a,b)=>a+b,0)-1)<1e-8);
 assert.equal(data.meshes.filter(m=>m.name.startsWith('Classic_belt_loop_')).length,4);
});
test('patch backing retains UVs, skinning and closes exposed boundary edges',()=>{
 const mesh={position:[0,0,0,1,0,0,0,1,0],index:[0,1,2],uv:[0,0,1,0,0,1],skinIndex:[0,0,0,0,0,0,0,0,0,0,0,0],skinWeight:[1,0,0,0,1,0,0,0,1,0,0,0]};
 solidifyGarment(mesh,.001);assert.equal(mesh.position.length,18);assert.equal(mesh.index.length,24);assert.deepEqual(mesh.uv.slice(0,6),mesh.uv.slice(6));assert.deepEqual(mesh.skinWeight.slice(0,12),mesh.skinWeight.slice(12));
});
import {alignedReference} from '../../src/ui/characterStudio/reference-comparison.js';
import {frontSurface,fitSurfaceDetails} from '../../src/ui/characterStudio/surface-fitting.js';
import {applyFabricRegions} from '../../src/ui/characterStudio/fabric-regions.js';
test('reference alignment transforms image annotations and uncertainty together without mutation',()=>{
 const config={width:100,height:100,imageTransform:{scale:2,x:3,y:-2},points:{eye:{xy:[20,30],uncertaintyPx:4}},silhouette:[{xy:[60,50]}]};
 const aligned=alignedReference(config);assert.deepEqual(aligned.points.eye.xy,[-7,8]);assert.equal(aligned.points.eye.uncertaintyPx,8);assert.deepEqual(aligned.silhouette[0].xy,[73,48]);assert.deepEqual(config.points.eye.xy,[20,30]);
});
test('front patch projection preserves outline, clears cloth and transfers skin weights',()=>{
 const target={name:'cloth',position:[0,0,0,1,0,.1,0,1,0],index:[0,1,2],skinIndex:Array(12).fill(2),skinWeight:[1,0,0,0,1,0,0,0,1,0,0,0]};
 const patch={name:'patch',uv:[.1,.2],position:[.2,.2,-.1],skinIndex:[0,0,0,0],skinWeight:[1,0,0,0]};
 fitSurfaceDetails({meshes:[target,patch]},[{mesh:'patch',target:'cloth',projection:'front',project:true,mode:'clearance',clearance:.003,maxMove:.2,transferWeights:true}]);
 assert.ok(Math.abs(patch.position[2]-.023)<1e-9);assert.deepEqual(patch.position.slice(0,2),[.2,.2]);assert.equal(patch.skinIndex[0],2);
});
test('regional cloth clearance is independent of localized knee compression',()=>{
 const m={name:'cloth',position:[.14,.5,.10,.14,.8,.10],index:[],uv:[0,0,0,1],skinIndex:Array(8).fill(0),skinWeight:[1,0,0,0,1,0,0,0]};
 applyFabricRegions({meshes:[m]},[{mesh:'cloth',clearance:{axisX:.14,axisZ:.025,sections:[{height:.2,amount:.005},{height:.9,amount:.005}]},regions:[{center:[.14,.5,.105],radius:[.1,.08,.05],amplitude:.01,width:.006,length:.08}]}]);
 assert.ok(m.position[2]>.114);assert.ok(Math.abs(m.position[5]-.105)<1e-8);assert.deepEqual(m.skinWeight,[1,0,0,0,1,0,0,0]);
});
import {createHash} from 'node:crypto';
test('bundled engine model identifies the exact supported Cait preset and source asset',()=>{
 const base=new URL('../../src/ui/characterStudio/',import.meta.url),preset=JSON.parse(readFileSync(new URL('benchmark/candidate.json',base))),library=JSON.parse(readFileSync(new URL('presets/cait.json',base)));
 assert.deepEqual(preset,library);
 const bytes=readFileSync(new URL('benchmark/cait-benchmark-chainsaw.glb',base)),gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12))),provenance=gltf.nodes.find(n=>n.extras?.provenance)?.extras.provenance;
 assert.equal(provenance?.presetSHA256,createHash('sha256').update(JSON.stringify(preset)).digest('hex'));
 assert.equal(provenance?.sourceSHA256,createHash('sha256').update(readFileSync(new URL('assets/character.json',base))).digest('hex'));
 assert.equal(gltf.skins[0].joints.length,163);
});

test('jaw, chin and lower-cheek controls reach the outer facial surface without moving the skeleton',async()=>{
 const fields=JSON.parse(await readFile(new URL('../../src/ui/characterStudio/designer-fields.json',import.meta.url),'utf8'));
 const {sculptPoint}=await import('../../src/ui/characterStudio/surface-sculpt.js');
 for(const [key,point,axis] of [['jawWidth',[.065,1.49,.08],0],['chinWidth',[.038,1.468,.11],0],['lowerCheekVolume',[.06,1.52,.08],2]]){
  const control={...fields[key],magnitude:.004},moved=sculptPoint(point,[control],'anatomy');
  assert.equal(control.affectSkeleton,false);
  assert.ok(moved[axis]-point[axis]>.001,key+' must influence the visible border');
  assert.deepEqual(sculptPoint([.1,1.1,.1],[control],'anatomy'),[.1,1.1,.1]);
 }
});
