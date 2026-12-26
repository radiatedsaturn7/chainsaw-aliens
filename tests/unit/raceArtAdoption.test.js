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

test('timeout diagnostics distinguish task starvation from actual conversion and identify pending ref',async()=>{
 const tasks=[];let clock=0;
 const first={artRef:'apron',width:2,height:2,frames:[{pixels:new Uint8ClampedArray(16)}]};
 first.texture={mipLevels:[{data:first.frames[0].pixels}],terrainMipLevels:[{data:new Uint8ClampedArray(4)}]};
 const second={artRef:'pending-skybox',width:4,height:4,frames:[{pixels:new Uint8ClampedArray(64)}]};
 const p=adoptRaceArtInBatches([first,second],(batch,opts)=>{
  clock+=3;return counters(batch,opts);
 },{schedule:step=>tasks.push(step),now:()=>clock,maxBatch:1,timeoutMs:12});
 clock=8;tasks.shift()();assert.equal(tasks.length,1);
 clock=33; // Scheduler never executes the next task.
 await Promise.all([assert.rejects(p,error=>{
  assert.equal(error.code,'RACE_ART_ADOPTION_TIMEOUT');
  assert.match(error.message,/1\/2 assets, 1\/2 frames/);
  const d=error.raceArtworkDiagnostics;
  assert.equal(d.assets,1);assert.equal(d.totalFrames,2);assert.equal(d.framePixelsCompleted,4);assert.equal(d.totalFramePixels,20);
  assert.equal(d.packedBytes,84,'shared frame/mip buffer counted once');
  assert.equal(d.firstTaskWaitMs,8);assert.equal(d.conversionMs,3);
  assert.equal(d.waitingMs,22);assert.equal(d.maxAsset.ref,'apron');assert.equal(d.maxAsset.ms,3);
  assert.equal(d.lastAsset.ref,'apron');assert.equal(d.nextAsset.ref,'pending-skybox');
  assert.equal(d.largest[0].ref,'pending-skybox');assert.deepEqual(d.pendingRefs,['pending-skybox']);
  return true;
 }),new Promise(resolve=>setTimeout(resolve,25))]);
});
test('conversion error identifies active asset without falsely counting it ready',async()=>{
 await assert.rejects(adoptRaceArtInBatches([asset('failing-road')],()=>{throw Error('Canvas fault');}),error=>{
  assert.equal(error.message,'Canvas fault');assert.equal(error.raceArtworkDiagnostics.assets,0);
  assert.equal(error.raceArtworkDiagnostics.activeAsset.ref,'failing-road');return true;
 });
});

test('P1 critical startup coalesces cheap artwork across severely delayed scheduler slices',async()=>{
 // Browser #15: 37 critical assets, 45 frames, first slice dispatched in
 // 8ms, up to 3587ms between tasks; 28 assets took 41ms actual conversion.
 // Model that observed workload without sleeping many seconds in unit tests.
 const refs=Array.from({length:37},(_,i)=>({...asset('p1-critical-'+i),frames:Array.from({length:i===0?8:i===1?2:1},()=>({}))}));
 async function replay(startupCritical){
  let clock=0,slices=0;const tasks=[],seen=[];
  const result=adoptRaceArtInBatches(refs,(batch,options)=>{
   const index=seen.length;seen.push(batch[0].artRef);
   clock+=index===2?24:.5;
   return counters(batch,options);
  },{startupCritical,now:()=>clock,schedule:callback=>tasks.push(callback)});
  while(tasks.length){
   clock+=slices===0?8:3587;slices++;
   tasks.shift()();
  }
  const ready=await result;
  assert.equal(ready.assetCount,37);assert.equal(ready.frameCount,45);
  assert.deepEqual(seen,refs.map(a=>a.artRef));
  return {clock,slices};
 }
 const activePlay=await replay(false),critical=await replay(true);
 assert.ok(activePlay.clock>15000,'old four-asset scheduling would exceed startup deadline');
 assert.ok(critical.clock<15000,'critical work fits unchanged startup deadline');
 assert.ok(critical.slices<=3,'cheap sprites share the bounded CPU-time slice');
 assert.ok(activePlay.slices>=10,'regular deferred work retains short active-play slices');
});

test('startup-critical batches still yield after real CPU time and stop on cancellation',async()=>{
 const tasks=[],seen=[];let clock=0,active=true;
 const result=adoptRaceArtInBatches([asset('large'),asset('next')],(batch,options)=>{
  seen.push(batch[0].artRef);clock+=31;return counters(batch,options);
 },{startupCritical:true,now:()=>clock,schedule:callback=>tasks.push(callback),shouldContinue:()=>active});
 tasks.shift()();assert.deepEqual(seen,['large']);assert.equal(tasks.length,1);
 active=false;tasks.shift()();
 await assert.rejects(result,{code:'RACE_ART_ADOPTION_CANCELLED'});
 assert.deepEqual(seen,['large']);
});
