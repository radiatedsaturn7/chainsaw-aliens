import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {disposeDesign,generateVehicle} from '../../src/ui/vehicleStudio/geometry.mjs';

test('the optional cabin belt rake raises the shared rear glass base without moving roof or front cowl',()=>{
 const g=createVehicle('sedan'),v=structuredClone(g),delta=.12;
 v.body.cabinBeltRake=delta;
 const [flat,raked]=[g,loadVehicle(serializeVehicle(v))].map(d=>generateVehicle(d,{quality:'drive',compact:2}));
 const curve=(a,id)=>a.features.find(f=>f.id===id).points;
 const close=(a,b)=>assert.ok(Math.abs(a-b)<.002,`${a} != ${b}`);
 try{
  assert.equal(g.body.cabinBeltRake,0);
  assert.deepEqual(raked.stations,flat.stations);
  assert.deepEqual(raked.wheels,flat.wheels);
  for(const side of ['L','R']){
   assert.deepEqual(curve(raked,'roof-'+side),curve(flat,'roof-'+side));
   const old=curve(flat,'glass-base-'+side),newer=curve(raked,'glass-base-'+side);
   close(newer[0][1],old[0][1]);
   close(newer.at(-1)[1]-old.at(-1)[1],delta*.98);
   assert.ok(newer[Math.floor(newer.length/2)][1]>old[Math.floor(old.length/2)][1]+.03);
  }
  assert.deepEqual(raked.diagnostics.issues,[]);
 }finally{[flat,raked].forEach(disposeDesign)}
});
