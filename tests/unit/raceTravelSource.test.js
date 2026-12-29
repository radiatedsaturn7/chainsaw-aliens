import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {MessageChannel} from 'node:worker_threads';
import {resolveRaceTravelSource} from '../../src/racing/RaceTravelSource.js';

test('saved P1 structured-clone handoff preserves the full race and avoids a duplicate cold dependency walk',async()=>{
 const stored=JSON.parse(await readFile(new URL('../../data/server-storage/files/races/p1/document.json',import.meta.url),'utf8'));
 const source=stored.__chainsawStorage==='compact-v1'
  ? JSON.parse(gunzipSync(Buffer.from(stored.data,'base64')).toString('utf8')) : stored;
 const expected=source.race||source;
 assert.ok(expected.scenery.length>=10000,'exercise the authored dense P1, not a tiny fixture');
 assert.equal(expected.raceStart.countdown,true);
 // Use actual message-channel serialization, not shared object identity.
 const {port1,port2}=new MessageChannel();
 try{
  const receive=new Promise(resolve=>port2.once('message',resolve));
  port1.postMessage({command:'load-race',raceName:'p1',race:source});
  const request=await receive;
  let hydrationCalls=0;
  const result=await resolveRaceTravelSource(request.race,request.raceName,async()=>{hydrationCalls++;throw Error('duplicate cold hydration');});
  assert.equal(hydrationCalls,0);
  assert.notEqual(result,source);
  assert.deepEqual(result,source,'no changed route, scenery, tile paint, or countdown metadata');
  assert.equal((result.race||result).scenery.length,expected.scenery.length);
 }finally{port1.close();port2.close();}
});

test('worker without a preloaded race still fetches normally and rejects missing documents',async()=>{
 const source={race:{id:'original',road:{nodes:[{x:0,y:0},{x:1,y:5}]}}};
 const calls=[];
 const result=await resolveRaceTravelSource(null,'x',async(...args)=>{calls.push(args);return {data:source};});
 assert.equal(result,source);assert.deepEqual(calls,[['races','x',{hydrateDependencies:false}]]);
 await assert.rejects(resolveRaceTravelSource(null,'missing',async()=>null),/Race could not load: missing/);
});
