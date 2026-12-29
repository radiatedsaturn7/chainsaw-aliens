import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
import {decodeStudioRosterPair} from '../../src/model3d/StudioRosterPack.js';
import {checkSideProfile,checkCardinalReview,referenceProfiles} from '../../tools/vehicle-validation/studio-profile-fit.mjs';
const id='nissan-leaf-sv-ze0-2011-us',ref=referenceProfiles[id];
const g=loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
const body=()=>Object.values(exportVehicle(g,{quality:'drive'}).models)[0];
test('LEAF exported body and delivered pack pass the three-photo side contour independently of paint',()=>{
 const authored=body();
 const packed=decodeStudioRosterPair(JSON.parse(gunzipSync(readFileSync(new URL('../../src/model3d/studio-roster/'+id+'.pack',import.meta.url))))).body;
 for(const b of [authored,packed]){
  const r=checkSideProfile(b,ref);
  assert.equal(r.status,'pass',JSON.stringify(r.failures));
  assert(r.frontMm>r.rearMm);
  assert(r.shoulderStepMm<105);
 }
 assert.equal(checkCardinalReview(authored,ref).status,'pass');
});
test('Same overall length can still fail both overhangs, and neither paint nor other cardinal passes waive a failure',()=>{
 const correct=body();
 const changed=structuredClone(correct);
 for(const v of changed.vertices)v.position[2]-=.158;
 const r=checkSideProfile(changed,ref);
 assert.equal(r.status,'fail');
 assert.deepEqual(r.failures.filter(q=>q.check.endsWith('Mm')).map(q=>q.check),['frontMm','rearMm']);
 assert.equal(r.frontMm+r.rearMm,checkSideProfile(correct,ref).frontMm+checkSideProfile(correct,ref).rearMm);
 const no=structuredClone(ref);no.cardinalReview.views.rear.verdict='fail';
 const review=checkCardinalReview(correct,no);
 assert.equal(review.status,'fail');assert.deepEqual(review.failed,['rear']);
 assert.equal(checkCardinalReview(changed,ref).status,'unreviewed');
 correct.materials[0].name+=' (new paint)';
 assert.equal(checkCardinalReview(correct,ref).status,'pass');
 delete no.cardinalReview.views.rear;
 assert.equal(checkCardinalReview(correct,no).status,'unreviewed');
});
