import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {carSmokeArtRefs} from '../../src/racing/CarSmoke.js';
import {splitTravelCarArtRefs,addRequiredTravelArtRefs} from '../../src/racing/RaceTravelArtRefs.js';
test('smoke-only refs defer without losing any requested art or changing shared required uses',()=>{
 const player={all:['body','smoke-a','shared'],essential:['body']};
 const opponent={all:['opponent','shared','smoke-b'],essential:['opponent','shared']};
 const result=splitTravelCarArtRefs([{car:player},{car:opponent}],(c,{includeSmoke})=>includeSmoke?c.all:c.essential);
 assert.deepEqual(result,{artRefs:['body','smoke-a','shared','opponent','smoke-b'],deferredArtRefs:['smoke-a','smoke-b']});
 const required=new Set(['road','smoke-a']); // A route asset uses that same ref.
 addRequiredTravelArtRefs(required,result.artRefs,result.deferredArtRefs);
 assert.deepEqual([...required],['road','smoke-a','body','shared','opponent']);
 assert.deepEqual(splitTravelCarArtRefs([{car:{},fallback:['old-art']}],()=>undefined),{artRefs:['old-art'],deferredArtRefs:[]});
});
test('actual saved RTG-001 airborne smoke refs are identified by existing production collector',async()=>{
 const doc=JSON.parse(await readFile(new URL('../../data/server-storage/files/cars/RTG-001/document.json',import.meta.url),'utf8'));
 const unpacked=doc.__chainsawStorage==='compact-v1'?JSON.parse(gunzipSync(Buffer.from(doc.data,'base64')).toString('utf8')):doc;
 const car=unpacked.car||unpacked;
 const smoke=carSmokeArtRefs(car);
 assert.deepEqual(new Set(smoke),new Set(['burnoutsmoke','dirtsmoke','gravelsmoke','snowsmoke','waterspray']));
 const essential=[car.art.angleLayers.front.body.artRef,car.art.interior.dashboard.artRef];
 const result=splitTravelCarArtRefs([{car}],(c,{includeSmoke})=>includeSmoke?[...essential,...carSmokeArtRefs(c)]:essential);
 assert.deepEqual(result.deferredArtRefs,smoke);
 const critical=addRequiredTravelArtRefs(new Set(['asphaltRoad','ground-temperate-grass-v1']),result.artRefs,result.deferredArtRefs);
 assert.ok(essential.every(ref=>critical.has(ref))&&smoke.every(ref=>!critical.has(ref)));
 assert.ok(smoke.every(ref=>result.artRefs.includes(ref)),'deferred worker still requests every smoke asset');
});
