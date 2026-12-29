import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {rearWheelDimensions} from '../../src/ui/vehicleStudio/wheels9.mjs';

const near=(a,b,label,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${label}: ${a} != ${b}`);
function wheelBounds(parts){
 const tire=parts.find(p=>p.component==='tires'&&p.material==='rubber');
 assert.ok(tire);tire.geometry.computeBoundingBox();const b=tire.geometry.boundingBox;
 const radius=(b.max.y-b.min.y)/2;
 let rim=0;
 for(const p of parts.filter(p=>p.component==='wheels'&&p.material==='wheel')){
  const pos=p.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)rim=Math.max(rim,Math.hypot(pos.getY(i),pos.getZ(i)));
 }
 return {width:b.max.x-b.min.x,radius,rimRatio:rim/radius};
}
function paintedArchSignature(d){
 const hash=createHash('sha256');
 for(const p of d.parts.filter(p=>['frontFenders','rearFenders'].includes(p.component)&&p.material==='paint')){
  const a=p.geometry.attributes.position.array;
  hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
 }
 return hash.digest('hex');
}
test('legal narrow front dimensions stay identical at rear unless a matching offset is specified',()=>{
 let lockedArch,nominalHub;
 for(const [radiusOffset,widthOffset,rimOffset] of [[0,0,0],[.025,0,0],[0,.020,0],[0,0,.020]]){
  const g=createVehicle('sedan');Object.assign(g.dimensions,{tireWidth:.12,rimRatio:.50,rearWheelRadiusDelta:radiusOffset,rearTireWidthOffset:widthOffset,rearRimRatioOffset:rimOffset});
  const d=generateVehicle(g);
  try{
   const f=wheelBounds(d.wheelParts),r=wheelBounds(d.rearWheelParts??d.wheelParts);
   const expectedWidth=.12+widthOffset,expectedRim=.50+rimOffset;
   near(f.width,.12,'front tire width');near(f.rimRatio,.50,'front rim ratio');
   near(r.radius,f.radius+radiusOffset,'rear radius');
   near(r.width,expectedWidth,'rear mesh width');near(r.rimRatio,expectedRim,'rear mesh rim ratio');
   const rear=rearWheelDimensions(d.genome.dimensions);
   near(rear.tireWidth,r.width,'rear fit data equals actual tire mesh');
   near(rear.rimRatio,r.rimRatio,'rear fit data equals actual rim mesh');
   const hash=paintedArchSignature(d);
   if(lockedArch===undefined){lockedArch=hash;nominalHub=structuredClone(d.wheels);}
   if(widthOffset===0)assert.equal(hash,lockedArch,'non-width changes must not widen locked painted arches');
   near(d.wheels.rl[1],nominalHub.rl[1]+radiusOffset,'rear hub follows actual radius');
   near(d.wheels.rr[1],nominalHub.rr[1]+radiusOffset,'rear hub follows actual radius');
   for(const id of ['rl','rr','fl','fr']){
    near(d.wheels[id][0],nominalHub[id][0],'unchanged lateral mount in this fit');
    near(d.wheels[id][2],nominalHub[id][2],'unchanged axle station');
   }
  }finally{disposeDesign(d);}
 }
});
test('extended rear upper caps and standard stock stagger retain intended dimensions',()=>{
 assert.deepEqual(rearWheelDimensions({tireWidth:.33,rearTireWidthOffset:.085,rimRatio:.83,rearRimRatioOffset:.12}),{tireWidth:.36,rimRatio:.86});
 assert.deepEqual(rearWheelDimensions({tireWidth:.12,rearTireWidthOffset:-.065,rimRatio:.50,rearRimRatioOffset:-.12}),{tireWidth:.12,rimRatio:.50});
 const g=createVehicle('sedan');g.dimensions.rearWheelRadiusDelta=.025;
 const d=generateVehicle(g);
 try{
  const f=wheelBounds(d.wheelParts),r=wheelBounds(d.rearWheelParts);
  near(f.width,.225,'stock width');near(r.width,f.width,'stock rear width');
  near(r.rimRatio,f.rimRatio,'stock rear rim ratio');near(r.radius,f.radius+.025,'stock stagger radius');
 }finally{disposeDesign(d);}
});
