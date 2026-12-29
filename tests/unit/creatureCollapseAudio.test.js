import test from 'node:test';import assert from 'node:assert/strict';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
test('terrain collapse has a finite bounded crack and decaying rubble tail',()=>{
 for(const id of ['demolisher','excavator'])for(const rate of [8000,22050,48000]){
  const data=creatureCueSamples(id,'terrain-collapse',rate);assert.equal(data.length,Math.ceil(.85*rate));assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));
  const energy=(a,b)=>{const s=data.slice(Math.floor(a*rate),Math.floor(b*rate));return s.reduce((sum,v)=>sum+v*v,0)/s.length;};assert(energy(0,.1)>energy(.65,.75)*5);assert(energy(.4,.5)>0);
 }
});
