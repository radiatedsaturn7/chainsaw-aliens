import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const ids=['bmw-520d-touring-f11-2010-uk','bmw-116i-eletta-e87-2004-it'];
const load=id=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
test('UK F11 and Italian E87 retain different cabins, axles, wheels and standard exterior fit',()=>{
 const [touring,hatch]=ids.map(load);
 assert(touring.dimensions.wheelbase-hatch.dimensions.wheelbase>.30);
 assert(touring.dimensions.cabinLength>hatch.dimensions.cabinLength+.09);
 assert.deepEqual([touring,hatch].map(g=>g.construction.cabin.driverSide),['right','left']);
 assert.deepEqual([touring,hatch].map(g=>g.components.wheels.type),['5 twin spoke','swept steel cover']);
 assert.deepEqual([touring,hatch].map(g=>g.components.console.type),['manual','manual']);
 assert.deepEqual([touring,hatch].map(g=>g.components.fogs.type),['round','round']);
 assert(Math.abs(touring.dimensions.rimRatio*touring.dimensions.diameter-.4318)<1e-9);
 assert(Math.abs(hatch.dimensions.rimRatio*hatch.dimensions.diameter-.4064)<1e-9);
 assert(touring.construction.cabin.utilityRoofRails>0);assert.equal(hatch.construction.cabin.utilityRoofRails,0);
 assert.equal(hatch.components.handles.type,'painted lever');
 for(const g of [touring,hatch])assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
});
test('estate inner lenses and hatch corner-only housings remain trimmed and independently lit',()=>{
 for(const [i,id] of ids.entries()){
  const g=load(id),d=generateVehicle(g,{quality:'drive',compact:2});
  try {
   assert.deepEqual(d.diagnostics.issues,[]);assert.deepEqual(d.diagnostics.warnings,[]);
   assert.equal(d.cabin.capacity,5);
   assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
   assert.equal(d.fascia.rear.openings.filter(o=>o.id.startsWith('liftgate-lens-')).length,i?0:2);
   assert.equal(d.fascia.rear.openings.filter(o=>o.id.startsWith('tail-')).length,2);
   assert.equal(d.aero.outlets.length,i?1:2);assert(d.aero.outlets.every(o=>o.center[0]<0));
   assert(d.parts.some(p=>p.component==='glass'&&p.material==='seamDark'));
   const bundle=exportVehicle(g,{quality:'drive'}),body=Object.values(bundle.models)[0],active=new Set(body.faces.map(f=>f.material));
   for(const role of ['head','running','brake','reverse','signal-left','signal-right']){
    assert(body.materials.some(m=>active.has(m.id)&&m.name.startsWith('[studio9:'+role+']')),role);
   }
   assert(bundle.metrics.carTriangles<=15000);
  } finally {disposeDesign(d);}
 }
});
