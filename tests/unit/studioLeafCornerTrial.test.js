import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStudioRosterLoader} from '../../src/model3d/StudioRosterModels.js';
import {decodeStudioRosterPair} from '../../src/model3d/StudioRosterPack.js';
import {studioRoster} from '../../src/model3d/studio-roster/index.js';

const leaf=studioRoster.find(x=>x.id==='nissan-leaf-sv-ze0-2011-us');
const trial=new URL('./nissan-leaf-sv-ze0-2011-us-corner-trial.pack',leaf.pack);
const read=async url=>decodeStudioRosterPair(JSON.parse(gunzipSync(await readFile(url))));

test('the opt-in LEAF experiment leaves the reviewed default and other routes alone',async()=>{
 const hits=[];
 const fetchPair=async u=>{hits.push(u);return read(u);};
 const stock=await createStudioRosterLoader({fetchPair,tryLeafCorner:false})(leaf.bodyRef);
 assert.equal(hits.pop(),leaf.pack);
 const experimental=createStudioRosterLoader({fetchPair,tryLeafCorner:true});
 const [body,wheel]=await Promise.all([experimental(leaf.bodyRef),experimental(leaf.wheelRef)]);
 assert.equal(hits.length,1);
 assert.equal(hits.pop().href,trial.href);
 const direct=await read(leaf.pack);
 assert.deepEqual(stock,direct.body);
 assert.deepEqual(wheel,direct.wheel);
 assert.deepEqual(body.joints,stock.joints);
 assert.deepEqual(body.materials,stock.materials);
 assert.deepEqual(body.vertices.slice(0,stock.vertices.length),stock.vertices);
 const stockById=new Map(stock.faces.map(f=>[f.id,f]));
 assert.equal(body.faces.filter(f=>stockById.has(f.id)).length,11552);
 for(const f of body.faces){
  const before=stockById.get(f.id);
  if(before)assert.deepEqual(f,before);
  else assert.equal(f.material,'studio-mat-paint');
 }
 assert.equal(body.faces.length+4*wheel.faces.length,14836);
 const other=studioRoster.find(x=>x.id==='porsche-911');
 const probe=createStudioRosterLoader({tryLeafCorner:true,fetchPair:async u=>{hits.push(u);throw Error('end probe');}});
 assert.equal(await probe(other.bodyRef),null);
 assert.deepEqual(hits,[other.pack]);
});

test('unavailable or invalid opt-in LEAF pack falls back to the reviewed default',async()=>{
 const hits=[];
 const loader=createStudioRosterLoader({tryLeafCorner:true,fetchPair:async u=>{hits.push(u.href);return u.href===trial.href?{bogus:1}:read(u);}});
 assert.equal((await loader(leaf.bodyRef)).faces.length,11816);
 assert.deepEqual(hits,[trial.href,leaf.pack.href]);
});
