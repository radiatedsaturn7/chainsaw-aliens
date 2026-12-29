import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadVehicle,serializeVehicle } from '../../src/ui/vehicleStudio/genome.mjs';
import { makeOpenings } from '../../src/ui/vehicleStudio/optics.mjs';
import { buildWheels } from '../../src/ui/vehicleStudio/wheels9.mjs';

test('two five-pair alloy faces have distinct openings without moving the tires',()=>{
 const g=loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/kia-sportage-base-2013.json',import.meta.url),'utf8'));
 const config={quality:'drive',compact:3}, wheel=t=>{
  const x=structuredClone(g);x.components.wheels.type=t;return buildWheels(loadVehicle(serializeVehicle(x)),config);
 };
 const a=wheel('5 split spoke narrow slot'),b=wheel('5 split spoke flared Y');
 const spokes=p=>p.filter(x=>x.material==='wheel').slice(2);
 assert.equal(spokes(a).length,10);assert.equal(spokes(b).length,10);
 const outerAngle=part=>{
  const p=part.geometry.attributes.position,k=p.count-6;
  return Math.atan2(p.getZ(k)+p.getZ(k+5),p.getY(k)+p.getY(k+5));
 };
 const gap=p=>Math.abs(outerAngle(spokes(p)[1])-outerAngle(spokes(p)[0]));
 assert.ok(gap(a)>.16&&gap(a)<.24);assert.ok(gap(b)>.34&&gap(b)<.43);
 const tire=p=>p.find(x=>x.material==='rubber').geometry.attributes.position.array;
 assert.deepEqual(tire(a),tire(b));assert.deepEqual(tire(a),tire(wheel('5 twin spoke')));
});

test('dark fog blanks are backing surfaces, not functioning lamps',()=>{
 const g=loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/hyundai-santa-fe-gls-2012-us.json',import.meta.url),'utf8'));
 const blank=makeOpenings({g,end:'front'}).filter(x=>x.kind==='blank');
 assert.equal(blank.length,2);
 assert.deepEqual(new Set(blank.map(x=>x.side)),new Set([-1,1]));
 assert.ok(blank.every(x=>x.opt.blackFogCover));
});
