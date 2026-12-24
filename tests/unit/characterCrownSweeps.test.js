import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {buildCrownSweeps} from '../../src/ui/characterStudio/hair-crown-sweeps.js';
import {outerLayerDefaults,validateOuterLayer} from '../../src/ui/characterStudio/hair-outer-layer.js';
const g=new T.SphereGeometry(.1,48,32),volume={position:Array.from(g.attributes.position.array),index:Array.from(g.index.array)};
const hair={volume:{shell:{center:[0,0,0],radii:[.1,.1,.1]}},outerLayer:{...outerLayerDefaults,crownSweeps:true}};
test('optional crown sweeps preserve closed foundation and produce finite head-skinned ribbons',()=>{
 const before=JSON.stringify(volume),m=buildCrownSweeps(volume,hair,8);
 assert.equal(JSON.stringify(volume),before);assert.equal(m.index.length/3,2688);
 assert(m.position.every(Number.isFinite));assert(m.index.every(i=>i>=0&&i<m.position.length/3));
 for(let i=0;i<m.position.length/3;i++){assert.deepEqual(m.skinIndex.slice(i*4,i*4+4),[8,0,0,0]);assert.deepEqual(m.skinWeight.slice(i*4,i*4+4),[1,0,0,0]);}
 for(let i=0;i<m.index.length;i+=3){const p=m.index.slice(i,i+3).map(n=>new T.Vector3(...m.position.slice(n*3,n*3+3)));const tri=new T.Triangle(...p);assert(tri.getArea()>1e-12);assert(tri.getNormal(new T.Vector3()).dot(tri.getMidpoint(new T.Vector3()))>0);}
 assert.deepEqual(m,buildCrownSweeps(volume,hair,8));
 const mobile=buildCrownSweeps(volume,hair,8,{hairSteps:16,hairColumns:3});assert(mobile.index.length<m.index.length);
});
test('sweep opt-in validates and shared layer controls affect construction',()=>{
 assert.equal(buildCrownSweeps(volume,{...hair,outerLayer:outerLayerDefaults},8),null);
 assert.equal(buildCrownSweeps(volume,{...hair,outerLayer:{...hair.outerLayer,enabled:false}},8),null);
 assert.throws(()=>validateOuterLayer({...hair.outerLayer,crownSweeps:1}));
 const a=buildCrownSweeps(volume,hair,8);
 for(const [key,value] of [['length',.012],['direction',.3],['width',.02],['volume',.006],['curvature',.01]])assert.notDeepEqual(a.position,buildCrownSweeps(volume,{...hair,outerLayer:{...hair.outerLayer,[key]:value}},8).position,key);
 assert(buildCrownSweeps(volume,{...hair,outerLayer:{...hair.outerLayer,density:20}},8).index.length>a.index.length);
});
test('crown tip fade changes only end alpha and defaults to original opacity',()=>{
 const a=buildCrownSweeps(volume,hair,8),b=buildCrownSweeps(volume,{...hair,outerLayer:{...hair.outerLayer,tipFade:.4}},8);
 for(const key of ['position','index','uv','skinIndex','skinWeight'])assert.deepEqual(a[key],b[key],key);
 let faded=0,opaque=0;for(let i=0;i<a.color.length;i+=4){assert.deepEqual(a.color.slice(i,i+3),b.color.slice(i,i+3));assert.equal(a.color[i+3],1);assert(b.color[i+3]>=0&&b.color[i+3]<=1);if(b.color[i+3]<1)faded++;else opaque++;}assert(faded>0&&opaque>faded);
 for(const tipFade of [-.1,.7,NaN])assert.throws(()=>validateOuterLayer({...hair.outerLayer,tipFade}));
});
