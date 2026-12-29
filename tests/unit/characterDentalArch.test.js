import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {addMouthInterior} from '../../src/ui/characterStudio/mouth-interior.js';
test('dental rows curve rearward, remain separated and follow their existing bones',()=>{
 const root=new T.Group(),bones=['head','jaw','tongue02'].map(name=>{const b=new T.Bone();b.name=name;root.add(b);return b;});root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);skeleton.calculateInverses();addMouthInterior(root,skeleton,bones,{},{});
 const teeth=root.children.filter(p=>p.name.includes('_tooth_'));assert.equal(teeth.length,24);
 let upperMin=Infinity,lowerMax=-Infinity;
 for(const m of teeth){m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,lower=m.name.startsWith('Lower');if(lower)lowerMax=Math.max(lowerMax,b.max.y);else upperMin=Math.min(upperMin,b.min.y);const g=m.geometry;assert.ok([...g.attributes.position.array,...g.attributes.normal.array].every(Number.isFinite));for(let i=0;i<g.attributes.skinWeight.count;i++){assert.equal(g.attributes.skinWeight.getX(i),1);assert.equal(g.attributes.skinIndex.getX(i),lower?1:0);}}
 assert.ok(upperMin>lowerMax,'resting crowns must not overlap');
 const center=name=>teeth.find(m=>m.name===name).geometry.boundingBox.getCenter(new T.Vector3());assert.ok(center('Upper_tooth_5').z-center('Upper_tooth_0').z>.02);
});
