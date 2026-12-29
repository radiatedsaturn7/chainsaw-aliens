import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';

test('rally mudflaps keep 44mm minimum nominal tread setback on staggered axles without moving wheel mounts',()=>{
 for(const delta of [-.035,0,.047]){
  const g=createVehicle('sedan');
  g.dimensions.rearWheelRadiusDelta=delta;
  g.construction.cabin.rallyMudflaps=.15;
  const d=generateVehicle(g),baseG=structuredClone(g);
  baseG.construction.cabin.rallyMudflaps=0;
  const without=generateVehicle(baseG);
  try {
   assert.deepEqual(d.wheels,without.wheels,'mudflap edit must not change wheel mounts');
   const radius=d.genome.dimensions.diameter/2;
   const flaps=d.parts.filter(p=>p.geometry.userData.constructionRole==='rally mudflap');
   assert.equal(flaps.length,4);
   for(const [id,[x,,z]] of Object.entries(d.wheels)){
    const rear=id[0]==='r', component=rear?'rearFenders':'frontFenders';
    const flap=flaps.find(p=>{
     p.geometry.computeBoundingBox();const b=p.geometry.boundingBox;
     return p.component===component&&Math.sign(b.min.x+b.max.x)===Math.sign(x);
    });
    assert.ok(flap,id);
    const tireRadius=radius+(rear?delta:0);
    const gap=z-tireRadius-flap.geometry.boundingBox.max.z;
    assert.ok(Math.abs(gap-.044)<1e-6,`axle ${id} delta ${delta}: gap ${gap}m`);
   }
  } finally {disposeDesign(without);disposeDesign(d);}
 }
});
