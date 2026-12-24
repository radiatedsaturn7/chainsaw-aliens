import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {buildHairVolume,validateHairVolume} from '../../src/ui/characterStudio/hair-volume.js';
test('lower foundation coverage changes only lower alpha, preserving fitted scalp and rig attributes',()=>{
 const g=new T.SphereGeometry(.08,24,16),body={position:Array.from(g.attributes.position.array),index:Array.from(g.index.array)},c={center:[0,0,0],radii:[.1,.1,.1],hem:[[-Math.PI,-.15],[0,-.15],[Math.PI,-.15]]};
 const a=buildHairVolume(c,8,body),b=buildHairVolume({...c,lowerCoverage:0},8,body);
 for(const key of ['position','uv','index','skinIndex','skinWeight'])assert.deepEqual(a[key],b[key],key);
 let faded=0,retained=0;for(let i=0;i<a.position.length/3;i++){
  assert.deepEqual(a.color.slice(i*4,i*4+3),b.color.slice(i*4,i*4+3));
  assert(b.color[i*4+3]>=0&&b.color[i*4+3]<=a.color[i*4+3]);
  if(a.position[i*3+1]>=-.041){assert.equal(a.color[i*4+3],b.color[i*4+3]);retained++;}
  if(b.color[i*4+3]<a.color[i*4+3])faded++;
 }assert(faded>0);assert(retained>0);
 for(const lowerCoverage of [-.1,1.1,NaN])assert.throws(()=>validateHairVolume({...c,lowerCoverage}));g.dispose();
});
