import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle,normalizeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const load=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/bmw-z3-m-coupe-2002-us.json',import.meta.url),'utf8'));
const vertices=p=>Array.from(p.geometry.attributes.position.array);
test('rear window wiper remains an opt-in edit and follows the aft glass chart',()=>{
 const g=load(), clean=structuredClone(g);delete clean.construction.cabin.rearWindowWiper;
 assert.equal(normalizeVehicle(clean).construction.cabin.rearWindowWiper,undefined);
 assert.equal(loadVehicle(serializeVehicle(g)).construction.cabin.rearWindowWiper,1);
 const a=generateVehicle(g,{quality:'preview'}),b=generateVehicle(clean,{quality:'preview'});
 try{
  const bits=d=>d.parts.filter(p=>p.component==='glass'&&['trim','seamDark'].includes(p.material));
  const old=bits(b).map(vertices),next=bits(a).map(vertices);
  const additions=next.filter(v=>!old.some(u=>JSON.stringify(u)===JSON.stringify(v)));
  assert.equal(additions.length,2);
  for(const values of additions)for(let i=0;i<values.length;i+=3){
   assert(values[i+2]<a.stations.roofRear);
   assert(Math.abs(values[i])<.44);
  }
  assert.deepEqual(a.stations,b.stations);
  assert.equal(a.cabin.capacity,2);
 }finally{disposeDesign(a);disposeDesign(b);}
});
test('Roadstar face is a real five-arm wheel choice with distinct front and rear widths',()=>{
 const g=load(),normal=structuredClone(g);normal.components.wheels.type='5-spoke';
 const a=exportVehicle(g,{quality:'drive'}),b=exportVehicle(normal,{quality:'drive'});
 const [body,wheel]=Object.values(a.models),[,narrow]=Object.values(b.models);
 const role='studio-mat-wheel',face=m=>m.faces.filter(f=>f.material===role),width=m=>{
  const ids=new Set(m.faces.filter(f=>f.material==='studio-mat-rubber').flatMap(f=>f.vertices));
  const x=m.vertices.filter(v=>ids.has(v.id)).map(v=>v.position[0]);return Math.max(...x)-Math.min(...x);
 };
 assert(face(wheel).length>face(narrow).length);
 assert(wheel.rearAxleModel);assert(Math.abs(width(wheel)-.225)<.006);assert(Math.abs(width(wheel.rearAxleModel)-.245)<.006);
 assert(a.metrics.carTriangles<=15000);
 assert.equal(body.joints.filter(j=>/^(WheelMount|HeadlightMount|TaillightMount)_/.test(j.name)).length,8);
 const d=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.deepEqual(d.diagnostics.issues,[]); assert.deepEqual(d.diagnostics.warnings,[]);
  assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
  assert.equal(d.aero.outlets.length,4);
 }finally{disposeDesign(d);}
});
