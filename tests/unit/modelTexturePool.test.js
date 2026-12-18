import test from 'node:test';import assert from 'node:assert/strict';
import {ModelTexturePool} from '../../src/model3d/ModelTexturePool.js';
const source={width:128,height:128,png:'data:image/png;base64,YWJj'};
const factory=()=>({disposed:0,dispose(){this.disposed++;}});
test('identical encoded maps share across LOD/actor owners and release only after the last owner',()=>{
 const pool=new ModelTexturePool(),a=pool.lease(),b=pool.lease();let builds=0;const make=()=>{builds++;return factory();};
 const texture=a.texture(source,true,make);assert.equal(a.texture({...source},true,make),texture);assert.equal(b.texture({...source},true,make),texture);assert.equal(builds,1);
 a.release();assert.equal(texture.disposed,0);assert.equal(pool.images.size,1);a.release();assert.equal(texture.disposed,0);
 b.release();assert.equal(texture.disposed,1);assert.equal(pool.images.size,0);assert.throws(()=>a.texture(source,true,make));
 const c=pool.lease(),fresh=c.texture(source,true,make);assert.notEqual(fresh,texture);c.release();assert.equal(fresh.disposed,1);
});
test('color space, image dimensions and changed encoded contents remain separate',()=>{
 const pool=new ModelTexturePool(),lease=pool.lease(),textures=[lease.texture(source,false,factory),lease.texture(source,true,factory),lease.texture({...source,width:256},false,factory),lease.texture({...source,png:'data:image/png;base64,ZGVm'},false,factory)];
 assert.equal(new Set(textures).size,4);lease.release();assert(textures.every(t=>t.disposed===1));assert.equal(pool.images.size,0);
});
test('editable pixel textures and unavailable loads never enter the immutable pool',()=>{
 const pool=new ModelTexturePool(),lease=pool.lease(),pixels={width:1,height:1,pixels:['#ffffff']};
 const a=lease.texture(pixels,false,factory),b=lease.texture(pixels,false,factory);assert.notEqual(a,b);assert(!lease.owns(a));assert.equal(lease.texture(source,false,()=>null),null);assert.equal(pool.images.size,0);lease.release();assert.equal(a.disposed,0);
});
