import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {prepareCasualSurface} from '../../src/ui/characterStudio/casual-surface.js';
function surface(){
 const g=new T.PlaneGeometry(.3,.4,8,8);g.translate(0,1.2,.1);
 const count=g.attributes.position.count,si=new Uint16Array(count*4),sw=new Float32Array(count*4);
 for(let i=0;i<count;i++){si[i*4]=2;sw[i*4]=1;}
 g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g;
}
test('casual smoothing preserves UVs, boundary, weights and topology with bounded travel',()=>{
 const g=surface(),p=g.attributes.position;p.setZ(40,.105);const original=p.array.slice(),uv=g.attributes.uv.array.slice(),skin=g.attributes.skinWeight.array.slice(),indices=g.index.array.slice();
 prepareCasualSurface(g,'Casual_tank_top');
 assert.deepEqual(g.attributes.uv.array,uv);assert.deepEqual(g.attributes.skinWeight.array,skin);assert.deepEqual(g.index.array,indices);
 for(let i=0;i<p.count;i++){assert.ok(Math.hypot(...[0,1,2].map(k=>p.array[i*3+k]-original[i*3+k]))<=.002001);assert.ok(Number.isFinite(g.attributes.normal.getX(i)));}
 for(let i=0;i<9;i++)assert.equal(p.getZ(i),original[i*3+2]);
});
test('casual preparation leaves classic garments and the face untouched',()=>{
 for(const name of ['Classic_vest','Classic_trousers','Classic_boots','Casual_body_face']){const g=surface(),before=g.attributes.position.array.slice();prepareCasualSurface(g,name);assert.deepEqual(g.attributes.position.array,before);}
});
test('casual torso refinement preserves head vertices and normalized skeletal weights',()=>{
 const g=surface();g.attributes.position.setY(0,1.55);const head=[g.attributes.position.getX(0),g.attributes.position.getY(0),g.attributes.position.getZ(0)];prepareCasualSurface(g,'Casual_body');
 assert.deepEqual([g.attributes.position.getX(0),g.attributes.position.getY(0),g.attributes.position.getZ(0)],head);
 const w=g.attributes.skinWeight;for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);
});
test('classic and casual bodies receive identical bounded shoulder refinement',()=>{
 const classic=surface(),casual=surface();
 for(const g of [classic,casual]){g.attributes.position.setZ(40,.11);g.attributes.position.setY(0,1.55);}
 const original=classic.attributes.position.array.slice();
 prepareCasualSurface(classic,'Classic_body');prepareCasualSurface(casual,'Casual_body');
 assert.deepEqual(classic.attributes.position.array,casual.attributes.position.array);
 assert.deepEqual(classic.attributes.normal.array,casual.attributes.normal.array);
 for(let i=0;i<original.length/3;i++)assert.ok(Math.hypot(...[0,1,2].map(k=>classic.attributes.position.array[i*3+k]-original[i*3+k]))<=.002001);
 assert.deepEqual(Array.from(classic.attributes.position.array.slice(0,3)),Array.from(original.slice(0,3)));
 assert.ok(classic.attributes.position.count>original.length/3);
});
