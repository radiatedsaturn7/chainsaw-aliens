import test from 'node:test';import assert from 'node:assert/strict';
import {compactCreatureAnimationTracks} from '../../src/creatures/CreatureAnimationPacking.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation} from '../../src/model3d/ModelRig.js';
for(const id of ['scroller','loader','caretaker','employee'])test(`${id}: constant-key packing preserves motion and attack events`,()=>{
 const original=structuredClone(creatureInspectionModel(id));
 const packedCount=original.animations.reduce((n,c)=>n+Object.values(c.tracks).reduce((sum,k)=>sum+k.length,0),0);
 // Simulate dense baked constant intervals, retaining all moving keys.
 for(const clip of original.animations)for(const [joint,keys]of Object.entries(clip.tracks))clip.tracks[joint]=keys.flatMap((a,i)=>{
  const b=keys[i+1];if(!b||!['position','rotation','scale'].every(field=>JSON.stringify(a[field])===JSON.stringify(b[field])))return [a];
  return Array.from({length:10},(_,n)=>({...structuredClone(a),time:a.time+(b.time-a.time)*n/10}));
 });
 const m=structuredClone(original),events=m.animations.map(c=>structuredClone(c.events)),result=compactCreatureAnimationTracks(m);
 assert(result.after<result.before);assert.equal(result.after,packedCount);
 assert.deepEqual(m.animations.map(c=>c.events),events);
 for(const clip of m.animations){const times=new Set([0,clip.duration,...clip.events.map(e=>e.time)]);for(let t=0;t<clip.duration;t+=1/60)times.add(t);
  for(const time of times){const a=sampleAnimation(original,clip.id,time,{loop:false}),b=sampleAnimation(m,clip.id,time,{loop:false});for(const joint of Object.keys(a))for(const field of ['position','rotation','scale'])a[joint][field].forEach((v,i)=>assert(Math.abs(v-b[joint][field][i])<1e-12,`${clip.id} ${time}`));}
 }
});
