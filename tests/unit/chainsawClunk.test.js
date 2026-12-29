import test from 'node:test';import assert from 'node:assert/strict';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
test('resistant blade clunk is short, finite, bounded and fades to silence across sample rates',()=>{
 for(const rate of [22050,48000]){
  const a=creatureCueSamples('demolisher','saw-recoil-impact',rate),b=creatureCueSamples('watcher','saw-recoil-impact',rate);
  assert.deepEqual(a,b);assert.equal(a.length,Math.ceil(rate*.22));assert(a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
  const energy=values=>values.reduce((n,v)=>n+v*v,0)/values.length;
  assert(energy(a.slice(0,rate*.04))>.005);assert(energy(a.slice(-rate*.02))<.00001);assert.equal(Math.abs(a[0]),0);
 }
});
