import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {buildWheels} from '../../src/ui/vehicleStudio/wheels9.mjs';

test('the twenty-spoke option makes ten independent wheel pairs without changing tire radius',()=>{
 const rows=type=>{
  const g=createVehicle('sedan'),out=[];
  g.components.wheels.type=type;
  buildWheels(loadVehicle(serializeVehicle(g)),{quality:'drive',compact:2,emit:(part,mat,geo)=>{
   geo.computeBoundingBox();out.push({part,mat,bounds:geo.boundingBox.clone()});geo.dispose();
  }});
  return out;
 };
 const basis=rows('5 twin spoke'),actual=rows('10 twin spoke');
 const n=a=>a.filter(x=>x.part==='wheels'&&x.mat==='wheel').length;
 assert.equal(n(actual)-n(basis),10);
 assert.deepEqual(actual.find(x=>x.mat==='rubber').bounds,basis.find(x=>x.mat==='rubber').bounds);
});
