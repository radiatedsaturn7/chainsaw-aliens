import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {buildWheels} from '../../src/ui/vehicleStudio/wheels9.mjs';

test('editable eight-pocket wheel cap has a covered center and preserves tire geometry',()=>{
 const build=type=>{
  const g=createVehicle('fastback'),parts=[];
  g.components.wheels.type=type;
  buildWheels(loadVehicle(serializeVehicle(g)),{quality:'drive',compact:2,emit:(part,material,geo)=>{
   geo.computeBoundingBox();
   parts.push({part,material,box:geo.boundingBox.clone(),faces:geo.index.count/3});geo.dispose();
  }});
  return parts;
 };
 const cap=build('8-pocket steel cover'),stock=build('stamped steel');
 const vents=cap.filter(m=>m.part==='wheels'&&m.material==='seamDark');
 assert.equal(vents.length,8);
 assert.ok(vents.every(v=>v.faces===4));
 assert.deepEqual(cap.find(x=>x.material==='rubber').box,stock.find(x=>x.material==='rubber').box);
});
