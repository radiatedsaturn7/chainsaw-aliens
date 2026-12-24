import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { disposeDesign, generateVehicle } from '../../src/ui/vehicleStudio/geometry.mjs';

const read = name => JSON.parse(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+name+'.json',import.meta.url)));
const slots = (design, key) => design.parts.filter(p=>p.geometry.userData.inspectionPart===key);
const seams = design => design.parts.filter(p=>p.geometry.userData.constructionRole?.startsWith('panel seams / '));
const coordinates = part => part.geometry.attributes.position.array;

test('unjoined LEAF has independent clips in place, no seam bridges, and the same anchors',()=>{
 const genome=read('nissan-leaf-sv-ze0-2011-us'),joined=generateVehicle(genome),raw=generateVehicle(genome,{unjoinedPreview:true});
 try{
  assert(seams(joined).length>0);
  assert.equal(seams(raw).length,0);
  assert.deepEqual(raw.wheels,joined.wheels);
  assert.deepEqual(raw.lampMounts,joined.lampMounts);
  assert.deepEqual(raw.metadata,joined.metadata);
  assert.deepEqual(raw.stations,joined.stations);
  for(const key of ['frontFasciaFace','rearFasciaFace']){
   assert.equal(slots(raw,key).length,1);
   assert.deepEqual(coordinates(slots(raw,key)[0]),coordinates(slots(joined,key)[0]));
  }
  for(const key of ['frontBumperWing','rearBumperWing']){
   assert.equal(slots(raw,key).length,2);
   assert.notDeepEqual(coordinates(slots(raw,key)[0]),coordinates(slots(joined,key)[0]));
  }
 }finally{disposeDesign(joined);disposeDesign(raw);}
});

test('unjoined mode is rejected in game and compact generation',()=>{
 const g=read('nissan-leaf-sv-ze0-2011-us');
 assert.throws(()=>generateVehicle(g,{unjoinedPreview:true,quality:'export'}),/preview only/);
 assert.throws(()=>generateVehicle(g,{unjoinedPreview:true,compact:1}),/preview only/);
});

test('preview expander is bounded, proportional, and exactly zero when fitted',async()=>{
 const {unjoinedPartOffset}=await import('../../src/ui/vehicleStudio/viewport.mjs');
 const p={x:.82,y:1.32,z:1.81}, full=unjoinedPartOffset(p,1);
 assert.deepEqual(unjoinedPartOffset(p,0),[0,0,0]);
 assert.deepEqual(unjoinedPartOffset(p,NaN),[0,0,0]);
 assert.deepEqual(unjoinedPartOffset(p,2),full);
 assert.deepEqual(unjoinedPartOffset(p,.32),full.map(x=>x*.32));
 assert.equal(unjoinedPartOffset({...p,x:-p.x},1)[0],-full[0]);
});
