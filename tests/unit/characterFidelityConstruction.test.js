import test from 'node:test';
import assert from 'node:assert/strict';
import {meshFromGuides} from '../../src/ui/characterStudio/guide-mesh.js';
import {buildFabricWaistband} from '../../src/ui/characterStudio/fabric-waistband.js';
import {buildStitches} from '../../src/ui/characterStudio/garment-stitches.js';
const plane={name:'skin',material:'skin',position:[-1,1,-1,1,1,-1,-1,1,1,1,1,1],index:[0,2,1,1,2,3],uv:[0,0,1,0,0,1,1,1],skinIndex:Array(16).fill(0),skinWeight:Array.from({length:16},(_,i)=>i%4===0?1:0)};
test('all rendered root vertices attach even when authored roots exceed the old 25 mm limit',()=>{const g={controlPoints:[[0,1.03,0],[0,1.04,.06],[0,1.02,.12]],rootOrientation:[0,1,0],rootTangent:[0,0,.06],width:.02,widthProfile:[1,1,.8,.1],rootColor:'#38262a',tipColor:'#68453e',strandDensity:1,alphaCoverage:1,gravity:0,twist:0,taper:.5,clump:0,thickness:.004},m=meshFromGuides([g],0,plane,{minHeight:.9,maxHeight:2,frontMin:10,clearance:.004,maxTravel:.05,surfaceAttachment:{minHeight:.9,maxTravel:.05,clearance:.0013,reach:.48,lockReach:.1}});assert.equal(m.hairRoots.length,9);for(const p of m.hairRoots)assert.ok(Math.abs(p[1]-1.0013)<1e-8);});
test('fabric waistband bridges a shorter support with a closed continuous top and normalized skinning',()=>{const mesh={name:'cloth',material:'canvas',position:[],index:[],uv:[],skinIndex:[],skinWeight:[]};for(let j=0;j<2;j++)for(let i=0;i<64;i++){const a=i/64*Math.PI*2;mesh.position.push(Math.sin(a)*.13,.9+j*.1,Math.cos(a)*.13);mesh.uv.push(i/64,j);mesh.skinIndex.push(2,0,0,0);mesh.skinWeight.push(1,0,0,0);}for(let i=0;i<64;i++){const b=(i+1)%64;mesh.index.push(i,b,b+64,i,b+64,i+64);}const data={meshes:[mesh]},m=buildFabricWaistband(data,mesh,{mesh:'waist',bottom:.92,top:1.04,referenceHeight:.97,clearance:.0015,thickness:.001});assert.ok(m.position.every(Number.isFinite));assert.equal(m.position[6*97*3+1],1.04);for(let i=0;i<m.skinWeight.length;i+=4)assert.ok(Math.abs(m.skinWeight.slice(i,i+4).reduce((a,b)=>a+b,0)-1)<1e-8);for(let row=0;row<=6;row++)assert.ok(Math.hypot(...[0,1,2].map(k=>m.position[row*97*3+k]-m.position[(row*97+96)*3+k]))<1e-8);});
test('boundary stitching creates closed thread segments with valid skinning and excludes interior diagonals',()=>{const mesh={...plane,position:plane.position.map(v=>v*.1)};const m=buildStitches(mesh,{radius:.0002,spacing:.01,clearance:.0002});assert.equal(m.position.length/3,4*20*6);assert.equal(m.index.length/3,4*20*8);assert.ok(m.position.every(Number.isFinite));for(let i=0;i<m.skinWeight.length;i+=4)assert.equal(m.skinWeight[i],1);});

import {radialSurface} from '../../src/ui/characterStudio/garment-attachment.js';
test('body attachment selects torso before a farther hand; garment envelope can select the outer surface',()=>{
 const mesh={position:[-.2,.9,.12,.2,.9,.12,0,1.1,.12,-.2,.9,.4,.2,.9,.4,0,1.1,.4],index:[0,1,2,3,4,5]};
 assert.ok(Math.abs(radialSurface(mesh,0,{outermost:false})(0,1).distance-.12)<1e-9);
 assert.ok(Math.abs(radialSurface(mesh)(0,1).distance-.4)<1e-9);
});

test('stitch boundaries weld coincident UV-seam vertices instead of sewing interior triangle edges',()=>{
 const mesh={position:[0,0,0,.1,0,0,0,.1,0,.1,0,0,.1,.1,0,0,.1,0],index:[0,1,2,3,4,5],uv:Array(12).fill(0),skinIndex:Array(24).fill(0),skinWeight:Array.from({length:24},(_,i)=>i%4===0?1:0)};
 const m=buildStitches(mesh,{radius:.0002,spacing:.01});
 assert.equal(m.position.length/3,4*10*6);
});
import {fitSurfaceDetails} from '../../src/ui/characterStudio/surface-fitting.js';
test('fitted patch UV projection is continuous across inherited atlas islands',()=>{
 const target={...plane,name:'cloth',position:[-1,-1,0,1,-1,0,-1,1,0,1,1,0]},mesh={name:'patch',position:[-.1,-.1,.01,.1,-.1,.01,-.1,.1,.01,.1,-.1,.01,.1,.1,.01,-.1,.1,.01],index:[0,1,2,3,4,5],uv:[0,0,.4,0,0,.4,.6,.6,1,.6,.6,1]};
 fitSurfaceDetails({meshes:[target,mesh]},[{mesh:'patch',target:'cloth',project:true,projection:'front',uvProjection:'front',clearance:.002,radius:.1}]);
 assert.deepEqual(mesh.uv,[0,0,1,0,0,1,1,0,1,1,0,1]);
});

// Continuous facings must not interpolate across the support atlas's disconnected islands.
test('continuous waistband UVs ignore discontinuous support atlas coordinates',()=>{
 const mesh={name:'cloth',material:'canvas',position:[],index:[],uv:[],skinIndex:[],skinWeight:[]};
 for(let j=0;j<2;j++)for(let i=0;i<32;i++){const a=i/32*Math.PI*2;mesh.position.push(Math.sin(a)*.13,.9+j*.1,Math.cos(a)*.13);mesh.uv.push(i%2?.9:.1,j*.7);mesh.skinIndex.push(0,0,0,0);mesh.skinWeight.push(1,0,0,0);}
 for(let i=0;i<32;i++){const k=(i+1)%32;mesh.index.push(i,k,k+32,i,k+32,i+32);}
 const m=buildFabricWaistband({meshes:[mesh]},mesh,{mesh:'waist',material:'canvasDetail',bottom:.92,top:1.02,referenceHeight:.97,clearance:.0015,thickness:.001,continuousUV:true,uvRepeat:8});
 assert.equal(m.material,'canvasDetail');
 for(let row=0;row<7;row++)for(let i=0;i<97;i++){assert.ok(Math.abs(m.uv[(row*97+i)*2]-i/96*8)<1e-9);assert.ok(Math.abs(m.uv[(row*97+i)*2+1]-row/6)<1e-9);}
});

import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {buildHairVolume,validateHairVolume} from '../../src/ui/characterStudio/hair-volume.js';
test('hair under-layer has continuous crown coverage and a closed bob circumference without flyaways',()=>{
 const g=new T.SphereGeometry(1,24,16);g.scale(.08,.1,.08);g.translate(0,1.6,0);
 const anatomy={position:Array.from(g.attributes.position.array),index:Array.from(g.index.array)},cfg={center:[0,1.6,0],radii:[.083,.103,.083],clearance:.001,lowerFlare:.008,edgeVariation:.002,hem:[[-Math.PI,1.47],[-1.5,1.48],[0,1.65],[1.5,1.48],[Math.PI,1.47]]};
 const m=buildHairVolume(cfg,7,anatomy);assert.equal(m.material,'hairbase');assert.ok(m.position.every(Number.isFinite));
 for(let j=0;j<=40;j++)assert.ok(Math.hypot(...[0,1,2].map(k=>m.position[j*97*3+k]-m.position[(j*97+96)*3+k]))<1e-8);
 for(let i=0;i<m.skinWeight.length;i+=4){assert.equal(m.skinIndex[i],7);assert.equal(m.skinWeight[i],1);}
 for(let i=0;i<m.index.length;i+=3){const [a,b,c]=m.index.slice(i,i+3).map(id=>new T.Vector3(...m.position.slice(id*3,id*3+3)));assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-12);}
 assert.throws(()=>validateHairVolume({...cfg,radii:[0,.1,.1]}));g.dispose();
});

test('hair card width clears its volume without moving the anatomical root row',()=>{
 const volume={position:[-.1,0,0,.1,0,0,-.1,.3,0,.1,.3,0],index:[0,1,2,1,3,2]};
 const guide={layer:'primary',controlPoints:[[0,.03,.001],[0,.12,.001],[0,.24,.001]],rootOrientation:[.3,0,1],rootTangent:[0,.1,0],width:.035,widthProfile:[1,1,1,1],rootColor:'#38262a',tipColor:'#68453e',strandDensity:1,alphaCoverage:1,gravity:0,twist:0,taper:.1,clump:0,thickness:.0001};
 const collision={volumeAttachment:{reach:.95,fringeReach:.5,clearance:.0015,maxTravel:.05}},before=meshFromGuides([guide],0,null,collision,volume);
 const after=meshFromGuides([guide],0,null,{volumeAttachment:{...collision.volumeAttachment,edgeClearance:.0006}},volume);
 assert.deepEqual(after.hairRoots,before.hairRoots);
 let originalIntersection=false;
 for(let row=10;row<=20;row++)for(let col=0;col<=8;col++){const i=(row*9+col)*3+2;originalIntersection||=before.position[i]<0;assert.ok(after.position[i]>=.0006-1e-8);}
 assert.ok(originalIntersection,'fixture must exercise clipping at the card edge');
 assert.ok(after.position.every(Number.isFinite));
});
