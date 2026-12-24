import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const load=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/bmw-650i-e63-2008-us.json',import.meta.url),'utf8'));

test('650i LCI preserves an operable Studio glass-panel choice and a 2+2 cabin',()=>{
 const g=load(),solid=structuredClone(g);
 solid.construction.cabin.roofGlazing=0;
 const a=generateVehicle(g,{quality:'drive',compact:2}),b=generateVehicle(solid,{quality:'drive',compact:2});
 try{
  assert.equal(a.cabin.capacity,4);
  assert.equal(loadVehicle(serializeVehicle(g)).construction.cabin.roofGlazing,1);
  assert(a.parts.some(p=>p.component==='roof'&&p.material==='glass'));
  assert(!b.parts.some(p=>p.component==='roof'&&p.material==='glass'));
  assert.deepEqual(a.stations,b.stations);
  assert.deepEqual(a.diagnostics.issues,[]);assert.deepEqual(a.diagnostics.warnings,[]);
 }finally{disposeDesign(a);disposeDesign(b);}
});

test('650i LCI has split lighting and two single outlets on the non-Sport 18-inch fit',()=>{
 const g=load(),d=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.equal(g.components.wheels.type,'5 split spoke flared Y');
  assert.equal(g.dimensions.tireWidth,.245);
  assert(Math.abs(g.dimensions.rimRatio*g.dimensions.diameter-.4572)<1e-12);
  assert.equal(g.dimensions.rearTireWidthOffset,0);
  assert.equal(d.aero.outlets.length,2);
  const front=d.fascia.front.openings.map(x=>x.id),rear=d.fascia.rear.openings.map(x=>x.id);
  assert(front.includes('upper-grille-l')&&front.includes('upper-grille-r'));
  assert(front.includes('lower-duct')&&front.includes('hooked-fog-l')&&front.includes('hooked-fog-r'));
  assert(rear.includes('upper-center-stop')&&rear.includes('rear-plate-recess'));
  assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
  assert(exportVehicle(g,{quality:'drive'}).metrics.carTriangles<=15000);
 }finally{disposeDesign(d);}
});
