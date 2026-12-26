import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {adoptRaceArtInBatches,createDeferredRaceArtStream} from '../../src/racing/RaceArtAdoption.js';
import {packRaceArtDocumentForRuntime} from '../../src/racing/RacePackedArt.js';
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
const asset=ref=>({artRef:ref,frames:[{}]});
function counters(assets,{append,missingArtRefs}){
 return {assetCount:assets.length,frameCount:assets.reduce((n,a)=>n+a.frames.length,0),textureCount:0,missingArtRefs};
}
test('critical adoption advances in bounded task batches without depending on a render frame',async()=>{
 const tasks=[],seen=[];let time=0;
 const p=adoptRaceArtInBatches(Array.from({length:12},(_,i)=>asset('required-'+i)),(a,o)=>{
  seen.push([a[0].artRef,o.append,o.missingArtRefs]);time++;
  return counters(a,o);
 },{schedule:callback=>tasks.push(callback),now:()=>time,missingArtRefs:['optional-smoke']});
 let slices=0;
 while(tasks.length){
  const before=seen.length;tasks.shift()();slices++;
  assert.ok(seen.length-before<=4);
 }
 const result=await p;
 assert.equal(slices,3);assert.equal(result.assetCount,12);assert.equal(result.frameCount,12);
 assert.equal(seen[0][1],false);assert.ok(seen.slice(1).every(v=>v[1]));
 assert.deepEqual(seen.slice(0,-1).map(v=>v[2]),Array(11).fill([]));
 assert.deepEqual(result.missingArtRefs,['optional-smoke']);
});
test('an expensive asset yields before the next conversion; cancellation stops queued work',async()=>{
 const tasks=[],seen=[];let time=0,active=true;
 const p=adoptRaceArtInBatches([asset('one'),asset('two'),asset('three')],(a,o)=>{
  seen.push(a[0].artRef);time+=7;return counters(a,o);
 },{schedule:callback=>tasks.push(callback),now:()=>time,shouldContinue:()=>active});
 tasks.shift()();assert.deepEqual(seen,['one']);
 active=false;tasks.shift()();
 await assert.rejects(p,{code:'RACE_ART_ADOPTION_CANCELLED'});
 assert.deepEqual(seen,['one']);
});
test('critical conversion still times out if no task executes; no fake readiness',async()=>{
 const p=adoptRaceArtInBatches([asset('required')],()=>assert.fail('must not adopt'),{schedule:()=>{},timeoutMs:10});
 await Promise.all([assert.rejects(p,/Required race artwork conversion timed out/),new Promise(resolve=>setTimeout(resolve,25))]);
});
test('deferred packets before and during critical await never join required array or convert twice',async()=>{
 const critical=[asset('road'),asset('car')],cache={artAssets:critical.slice(),deferredComplete:false};
 const seen=[],calls=[];let active=true;
 const stream=createDeferredRaceArtStream({isActive:()=>active,adopt:async(a,o)=>{
  calls.push(o.missingArtRefs);assert.equal(o.append,true);assert.ok(o.shouldContinue());
  seen.push(...a.map(v=>v.artRef));await tick();
 }});
 stream.accept(asset('far-prop'));
 await tick();
 assert.deepEqual(seen,[]);assert.equal(critical.length,2);
 stream.accept(asset('far-snow'));
 assert.deepEqual(cache.artAssets.map(a=>a.artRef),['road','car']);
 stream.release(cache); // Only actual successful startup calls this.
 await tick();
 stream.accept(asset('late-prop'));stream.finish(['optional-far']);
 await tick();await tick();await tick();
 assert.deepEqual(critical.map(a=>a.artRef),['road','car']);
 assert.deepEqual(seen,['far-prop','far-snow','late-prop']);
 assert.deepEqual(cache.artAssets.map(a=>a.artRef),['road','car','far-prop','far-snow','late-prop']);
 assert.equal(cache.deferredComplete,true);
 assert.ok(calls.some(a=>a.includes('optional-far')));
 active=false;stream.accept(asset('old-session'));await tick();
 assert.equal(seen.includes('old-session'),false);
});
test('real P1 apron artwork survives required batch with all packed pixels, frame timing and no omitted asset',async()=>{
 const load=async path=>{
  const doc=JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
  return doc.__chainsawStorage==='compact-v1'?JSON.parse(gunzipSync(Buffer.from(doc.data,'base64')).toString('utf8')):doc;
 };
 const p1=await load('../../data/server-storage/files/races/p1/document.json');
 const route=p1.race||p1;
 assert.ok(JSON.stringify(route).includes('"apron"'),'exercise actual authored P1 artwork');
 const raw=await load('../../data/server-storage/files/art/apron/document.json');
 const packed=packRaceArtDocumentForRuntime(raw,{artRef:'apron'});
 assert.ok(packed?.frames.length>0&&packed.width>1&&packed.height>1);
 const delivered=await adoptRaceArtInBatches([packed],(batch,o)=>{
  assert.deepEqual(batch,[packed]);for(const f of batch[0].frames)assert.equal(f.pixels.length,packed.width*packed.height*4);
  return counters(batch,o);
 });
 assert.equal(delivered.assetCount,1);assert.equal(delivered.frameCount,packed.frames.length);
});
