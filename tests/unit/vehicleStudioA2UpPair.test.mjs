import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const load=id=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
const ids=['audi-a2-14tdi-amf-8z-2000-eu','volkswagen-take-up-60-2011-de'];
test('Audi A2 and three-door take up! have distinct split glass and body-level tower optics',()=>{
 const [a,b]=ids.map(load);
 assert.deepEqual([a,b].map(g=>g.components.doors.type),['four door','two door']);
 assert.deepEqual([a,b].map(g=>g.construction.cabin.rearWindowWiper),[0,1]);
 assert.equal(a.components.fogs.type,'off');assert.equal(b.components.fogs.type,'off');
 assert.equal(b.construction.hood.contrastDeck,1);
 assert(a.construction.cabin.hatchBridge>0);
 for(const [i,g] of [a,b].entries()){
  assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
  const d=generateVehicle(g,{quality:'drive',compact:2});
  try{
   assert.deepEqual(d.diagnostics.issues,[]);assert.deepEqual(d.diagnostics.warnings,[]);
   assert.equal(d.cabin.capacity,4);
   assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
   assert.equal(d.parts.filter(p=>p.geometry.userData.section==='lower-hatch-pane').length,i?0:1);
   assert.equal(d.fascia.rear.openings.filter(o=>o.id.startsWith(i?'stock-fascia-tower-':'tail-')).length,2);
   const bundle=exportVehicle(g,{quality:'drive'}),body=Object.values(bundle.models)[0],used=new Set(body.faces.map(x=>x.material));
   for(const role of ['head','running','brake','reverse','signal-left','signal-right'])assert(body.materials.some(m=>used.has(m.id)&&m.name.startsWith('[studio9:'+role+']')),role);
   assert(bundle.metrics.carTriangles<=15000);
  }finally{disposeDesign(d);}
 }
});
test('Ten scalloped and six broad vents are recessed into two editable closed steel covers',()=>{
 const specimens=ids.map(load);
 for(const [i,g] of specimens.entries()){
  assert(Math.abs(g.dimensions.rimRatio*g.dimensions.diameter-(i?.3556:.381))<1e-9);
  const d=generateVehicle(g,{quality:'drive',compact:2});
  try{
   const recesses=d.wheelParts.filter(x=>x.geometry.userData.constructionRole==='steel cover / recessed vent floor');
   assert.equal(recesses.length,i?6:10);
   assert(recesses.every(x=>x.material==='barrel'&&x.geometry.attributes.position.count>=8));
  }finally{disposeDesign(d);}
 }
});
