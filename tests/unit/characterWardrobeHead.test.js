import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inheritWardrobeHeads} from '../../src/ui/characterStudio/wardrobe-head.js';
import {sculptPoint} from '../../src/ui/characterStudio/surface-sculpt.js';
const data=JSON.parse(fs.readFileSync('src/ui/characterStudio/assets/character.json'));
const definition=JSON.parse(fs.readFileSync('src/ui/characterStudio/presets/cait.json'));
test('new wardrobes retain the original sculpted face and untouched clothing',()=>{
 const d=structuredClone(data),original=d.meshes.find(m=>m.name==='Classic_body');
 original.position=original.position.flatMap((_,i)=>i%3?[]:sculptPoint(original.position.slice(i,i+3),definition.localSculpts,'Classic_body'));
 const clothes=JSON.stringify(d.meshes.filter(m=>!m.name.endsWith('_body')));
 inheritWardrobeHeads(d);
 const canonical=new Map();for(let i=0;i<original.position.length/3;i++)if(original.position[i*3+1]>1.44)canonical.set(original.uv.slice(i*2,i*2+2).map(v=>Math.round(v*1e7)).join(','),original.position.slice(i*3,i*3+3));
 for(const m of d.meshes.filter(m=>/^(Winter|Soccer|Julia|Gaby|Reporter|Shearling|Cowgirl|Nevan|Cheer|Reporter2|Hitomi|Summer|Kasumi|Yoga|Nightgown|Night2|Night3)_body$/.test(m.name))){let count=0;for(let i=0;i<m.position.length/3;i++){if(m.position[i*3+1]<1.45)continue;const p=canonical.get(m.uv.slice(i*2,i*2+2).map(v=>Math.round(v*1e7)).join(','));assert(p,m.name+' head UV');for(let k=0;k<3;k++)assert(Math.abs(p[k]-m.position[i*3+k])<1e-10,m.name);count++;}assert(count>4000,m.name);}
 assert.equal(JSON.stringify(d.meshes.filter(m=>!m.name.endsWith('_body'))),clothes);
 const once=JSON.stringify(d);inheritWardrobeHeads(d);assert.equal(JSON.stringify(d),once,'Changing outfits must not accumulate head changes');
});
