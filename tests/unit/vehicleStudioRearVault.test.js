import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';

const near=(actual,want,label,tol=1e-6)=>assert.ok(Math.abs(actual-want)<tol,`${label}: ${actual} != ${want}`);
function skinHash(d) {
 const hash=createHash('sha256');
 for (const p of d.parts.filter(p=>['frontFenders','rearFenders'].includes(p.component)&&p.material==='paint')) {
  const raw=p.geometry.attributes.position.array;
  hash.update(Buffer.from(raw.buffer,raw.byteOffset,raw.byteLength));
 }
 return hash.digest('hex');
}
test('staggered rear tire vault uses real rear rolling radius and hub height, without changing exterior arches',()=>{
 let paintSignature;
 for (const delta of [-.035,0,.047]) {
  const g=createVehicle('sedan');
  g.dimensions.rearWheelRadiusDelta=delta;
  g.dimensions.rearTireWidthOffset=.025;
  const d=generateVehicle(g);
  try {
   const frontRadius=d.genome.dimensions.diameter/2, rearRadius=frontRadius+delta;
   const rearWidth=d.genome.dimensions.tireWidth+d.genome.dimensions.rearTireWidthOffset;
   const expectedFore=Math.hypot(rearRadius,rearWidth/2);
   const expectedLat=rearRadius*Math.sin(.13)+rearWidth/2*Math.cos(.13);
   near(d.structure.rearTireSweep.fore,expectedFore,'rear longitudinal sweep');
   near(d.structure.rearTireSweep.lateral,expectedLat,'rear lateral sweep');
   near(d.structure.frontTireSweep.fore,Math.hypot(frontRadius,d.genome.dimensions.tireWidth/2),'front remains unchanged');
   near(d.wheels.rl[1],rearRadius,'left rear ground-referenced hub');
   near(d.wheels.rr[1],rearRadius,'right rear ground-referenced hub');
   near(d.wheels.fl[1],frontRadius,'front hub remains unchanged');
   near(d.wheels.fr[1],frontRadius,'front hub remains unchanged');
   const hash=skinHash(d); if(paintSignature===undefined)paintSignature=hash;
   assert.equal(hash,paintSignature,'do not reshape locked painted wheel openings');
   const walls=d.parts.filter(p=>p.component==='rearFenders'&&p.material==='underbody');
   assert.equal(walls.length,2);
   for(const p of walls) {
    p.geometry.computeBoundingBox();const b=p.geometry.boundingBox,ax=d.wheels.rl[2];
    // The inner backwall of each actual generated vault must bound the
    // projected tire sweep longitudinally and the full nominal tire
    // crown + suspension travel vertically. Fixture roof/belt allow this.
    assert.ok(b.min.z<=ax-expectedFore-.017,'aft wall encroaches in projected sweep');
    assert.ok(b.max.z>=ax+expectedFore+.017,'forward wall encroaches in projected sweep');
    assert.ok(b.max.y>=2*rearRadius+d.structure.rearTireSweep.travel-.001,'vault ceiling below tire crown + bump travel');
   }
  } finally {disposeDesign(d);}
 }
});
