import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
import {makeOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

const names=['bmw-x5-xdrive35d-e70-2011-us','bmw-x3-xdrive28i-f25-2012-us'];
const load=id=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
test('E70 diesel paired upright slats and raised round fogs are independent apertures',()=>{
 const g=load(names[0]), shallow=structuredClone(g), oldFog=structuredClone(g);
 shallow.components.grille.type='paired bright swept slats';
 delete oldFog.fascia.front.roundFogLift;
 const calc=doc=>makeOpenings({end:'front',g:doc});
 const a=calc(g),b=calc(shallow),c=calc(oldFog); const find=(ar,id)=>ar.find(p=>p.id===id);
 assert(find(a,'upper-grille-l').opt.pairedBezel);
 assert(find(a,'upper-grille-l').height>find(b,'upper-grille-l').height+.06);
 assert(find(a,'fog-r').center[1]<find(c,'fog-r').center[1]-.15);
 assert.equal(loadVehicle(serializeVehicle(g)).fascia.front.roundFogLift,.164);
 assert(a.some(o=>o.id==='lower-duct-r')&&a.some(o=>o.id==='lower-duct-l'));
});
test('E70 and F25 keep distinct wheel faces, roof treatments and outlet layouts',()=>{
 const [a,b]=names.map(load);
 assert(a.dimensions.wheelbase-b.dimensions.wheelbase>.12); assert(a.dimensions.height-b.dimensions.height>.10);
 assert.equal(a.construction.cabin.roofGlazing,4);assert.equal(b.construction.cabin.roofGlazing,0);
 assert.equal(a.components.wheels.type,'5 sculpted broad spokes');assert.equal(b.components.wheels.type,'5-spoke');
 assert(Math.abs(a.dimensions.rimRatio*a.dimensions.diameter-.4572)<1e-12);
 assert(Math.abs(b.dimensions.rimRatio*b.dimensions.diameter-.4318)<1e-12);
 for(const [i,g] of [a,b].entries()){
  const d=generateVehicle(g,{quality:'drive',compact:2});
  try{
   assert.deepEqual(d.diagnostics.issues,[]);assert.deepEqual(d.diagnostics.warnings,[]);
   assert.equal(d.cabin.capacity,5);
   assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
   assert.equal(d.fascia.rear.openings.filter(x=>x.id.startsWith('liftgate-lens-')).length,2);
   assert.equal(d.aero.outlets.length,2);
   assert.equal(d.aero.outlets.filter(x=>x.center[0]>0).length,i?0:1);
   assert(exportVehicle(g,{quality:'drive'}).metrics.carTriangles<=15000);
  }finally{disposeDesign(d);}
 }
});
