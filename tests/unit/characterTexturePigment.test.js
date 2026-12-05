import test from 'node:test';
import assert from 'node:assert/strict';
import {validateTextureRegistration,registeredUV,applyPigment} from '../../src/ui/characterStudio/texture-registration.js';
const p={kind:'pigment',center:[.5,.5],radius:[.2,.2],color:'#36251f',opacity:1};
test('UV pigment fills its center without moving UVs or altering surrounding skin and alpha',()=>{
 validateTextureRegistration([p]);assert.deepEqual(registeredUV(.5,.5,[p]),[.5,.5]);
 const width=101,height=101,data=new Uint8ClampedArray(width*height*4);for(let i=0;i<data.length;i++)data[i]=(i*37)%256;const before=data.slice();applyPigment({data},width,height,p);
 const center=(50*width+50)*4;assert.deepEqual(Array.from(data.slice(center,center+3)),[54,37,31]);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4;assert.equal(data[i+3],before[i+3]);if(Math.hypot(x/100-.5,y/100-.5)>=.2)assert.deepEqual(data.slice(i,i+4),before.slice(i,i+4));}
});
test('UV pigment rejects invalid color, opacity and mask dimensions',()=>{for(const change of [{color:'red'},{opacity:2},{radius:[0,.2]},{center:[NaN,.5]}])assert.throws(()=>validateTextureRegistration([{...p,...change}]));});
