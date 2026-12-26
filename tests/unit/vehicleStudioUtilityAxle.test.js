import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';

const near=(a,b,label,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${label}: ${a} != ${b}`);
function signature(parts){
 const h=createHash('sha256');
 for (const p of parts){
  const a=p.geometry.attributes.position.array;
  h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
 }
 return h.digest('hex');
}
test('exposed utility rear axle keeps the authored tire-side inset with either stagger direction',()=>{
 let frontSignature;
 for (const delta of [-.065,0,.085]){
  const g=createVehicle('sedan');
  g.dimensions.rearTireWidthOffset=delta;
  g.construction.cabin.rallyTubework=.9;
  const without=structuredClone(g);without.construction.cabin.rallyTubework=0;
  const d=generateVehicle(g),bare=generateVehicle(without);
  try{
   for(const p of d.parts)p.geometry.computeBoundingBox();
   const axle=d.parts.find(p=>{
    const b=p.geometry.boundingBox;
    return p.component==='suspension'&&p.material==='rotor'&&b.max.x-b.min.x>.8&&Math.abs((b.max.z+b.min.z)/2-d.wheels.rr[2])<1e-6;
   });
   assert.ok(axle,'actual rear live axle shaft');
   const tire=(d.rearWheelParts??d.wheelParts).find(p=>p.component==='tires'&&p.material==='rubber');
   assert.ok(tire);
   tire.geometry.computeBoundingBox();
   const tb=tire.geometry.boundingBox,ab=axle.geometry.boundingBox;
   near(tb.max.x-tb.min.x,.225+delta,'real emitted rear tire width');
   near(d.wheels.rr[0]+tb.min.x-ab.max.x,.024,'right nominal tire-side shaft inset');
   near(ab.min.x-(d.wheels.rl[0]-tb.min.x),.024,'left nominal tire-side shaft inset');
   const front=signature(d.parts.filter(p=>p.component==='suspension'&&p.geometry.boundingBox.min.z>0));
   if(frontSignature===undefined)frontSignature=front;
   assert.equal(front,frontSignature,'front suspension remains independent of rear width');
   assert.deepEqual(d.wheels,bare.wheels,'accessory must not move wheel hardpoints');
   assert.equal(signature(d.parts.filter(p=>p.component!=='suspension')),signature(bare.parts.filter(p=>p.component!=='suspension')),'accessory must not remake the body, arches or other parts');
  }finally{disposeDesign(d);disposeDesign(bare);}
 }
});
