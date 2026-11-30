import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const load=id=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
const ids=['bmw-i3-atelier-bev-i01-2013-eu','nissan-leaf-sv-ze0-2011-us'];
const matching=(d,k,m)=>d.parts.filter(p=>p.component===k&&p.material===m);
const extent=(p,i)=>{const a=p.geometry.attributes.position;const [lo,hi]=['getX','getY','getZ'].map(k=>Array.from({length:a.count},(_,i)=>a[k](i))).map(x=>[Math.min(...x),Math.max(...x)])[i];return {lo,hi};};
test('Launch EV bodies keep distinct proportions, seating, stock tire fit and no exhaust',()=>{
 const [i3,leaf]=ids.map(load);
 assert(leaf.dimensions.wheelbase-i3.dimensions.wheelbase>.12);
 assert.equal(i3.construction.cabin.rearHalfDoors,1);
 assert.equal(leaf.construction.cabin.rearHalfDoors,0);
 assert.equal(i3.construction.cabin.hardtopContrast,1);
 assert.equal(i3.construction.hood.contrastBonnet,1);
 assert.equal(i3.construction.hood.contrastDeck,1);
 assert.equal(leaf.construction.hood.noseChargeDoor,1);
 assert.equal(leaf.components.fogs.type,'off');
 assert(Math.abs(i3.dimensions.rimRatio*i3.dimensions.diameter-.4826)<1e-9);
 assert(Math.abs(leaf.dimensions.rimRatio*leaf.dimensions.diameter-.4064)<1e-9);
 for(const g of [i3,leaf])assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
 for(const [i,g] of [i3,leaf].entries()){
  const d=generateVehicle(g,{quality:'drive',compact:2});
  try {
   assert.deepEqual(d.diagnostics.issues,[]);assert.deepEqual(d.diagnostics.warnings,[]);
   assert.equal(d.cabin.capacity,i?5:4);
   assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
   assert.equal(d.aero.outlets.length,0);
   assert.equal(d.parts.filter(p=>p.geometry.userData.constructionRole==='nose charge port / closed body-color panel').length,i?1:0);
   const bundle=exportVehicle(g,{quality:'drive'}),body=Object.values(bundle.models)[0],used=new Set(body.faces.map(f=>f.material));
   for(const role of ['head','running','brake','reverse','signal-left','signal-right'])assert(body.materials.some(m=>used.has(m.id)&&m.name.startsWith('[studio9:'+role+']')),role);
   assert(bundle.metrics.carTriangles<=15000);
  }finally{disposeDesign(d);}
 }
});
test('i3 places reverse in independently recessed low bumper chambers and LEAF keeps it in the pillars',()=>{
 const [i3,leaf]=ids.map(load);
 const a=generateVehicle(i3,{quality:'drive',compact:2}),b=generateVehicle(leaf,{quality:'drive',compact:2});
 try{
  assert.equal(a.fascia.front.openings.filter(x=>x.id.startsWith('upper-grille-')).length,2);
  assert.equal(a.fascia.rear.openings.filter(x=>x.id.startsWith('low-clear-reverse-')).length,2);
  assert.equal(b.fascia.rear.openings.filter(x=>x.id.startsWith('low-clear-reverse-')).length,0);
  assert.equal(matching(a,'tails','opticClear').length,0);
  assert(matching(a,'rearBumper','opticClear').length>=1);
  assert.equal(matching(b,'rearBumper','opticClear').length,0);
  assert(matching(b,'tails','opticClear').length>=2);
  const high=matching(a,'tails','runningRed').map(x=>extent(x,1).lo);
  const low=matching(a,'rearBumper','opticClear').map(x=>extent(x,1).hi);
  assert(Math.min(...high)-Math.max(...low)>.10);
 }finally{disposeDesign(a);disposeDesign(b);}
});
