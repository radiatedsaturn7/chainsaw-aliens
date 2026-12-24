import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
import {buildWheels} from '../../src/ui/vehicleStudio/wheels9.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

const load=id=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
const ids=['ford-focus-s-sedan-2012-us','mazda-mazda2-sport-2011-us'];

test('five-, six- and ten-aperture covered steel wheels have recessed wells without changing tires',()=>{
 const build=type=>{
  const g=createVehicle('sedan'),parts=[];
  g.components.wheels.type=type;
  buildWheels(loadVehicle(serializeVehicle(g)),{quality:'drive',compact:2,emit:(part,material,geo)=>{
   geo.computeBoundingBox();
   parts.push({part,material,box:geo.boundingBox.clone(),faces:geo.index.count/3});
   geo.dispose();
  }});
  return parts;
 };
 const stock=build('stamped steel'),tire=parts=>parts.find(p=>p.material==='rubber').box;
 for(const [style,count,faces] of [['5 oval-port steel cover',5,8],['6 rounded steel cover',6,10],['10 radial steel cover',10,8]]){
  const cover=build(style),wells=cover.filter(p=>p.part==='wheels'&&p.material==='barrel'&&p.faces===faces);
  assert.equal(wells.length,count);
  assert.ok(wells.every(p=>p.box.min.x===p.box.max.x));
  const face=cover.find(p=>p.part==='wheels'&&p.material==='wheel'&&p.faces>count*faces&&p.box.max.x-p.box.min.x<.010);
  assert.ok(face&&wells.every(p=>p.box.max.x<face.box.min.x-.015));
  assert.deepEqual(tire(cover),tire(stock));
 }
});

test('the Focus lower apertures are independent and its high central lamp is brake-only',()=>{
 const g=load(ids[0]),chart=(u,v)=>[1.824*(u-.5),.94-.74*v,2.23];
 const openings=makeOpenings({end:'front',g,face:chart});
 for(const k of ['lower-duct','lower-triangle-l','lower-triangle-r','fog-l','fog-r'])assert.ok(openings.some(o=>o.id===k),k);
 const r=makeOpenings({end:'rear',g,face:chart});
 for(const k of ['liftgate-lens-l','liftgate-lens-r'])assert.ok(r.some(x=>x.id===k&&!x.opt.lower),k);
 const stop=r.find(o=>o.id==='upper-center-stop');
 assert.ok(stop);
 const materials=[];
 emitOpenings({end:'rear',surface:chart,openings:[stop],compact:2,put:(_,mat,geo)=>{materials.push(mat);geo.dispose();}});
 assert.ok(materials.includes('opticRed'));
 for(const role of ['runningRed','opticClear','signalL','signalR'])assert.ok(!materials.includes(role));
});

test('the Sport hatch retains unlit bumper ducts, no spoiler, and a single rear assembly per side',()=>{
 const g=load(ids[1]);
 assert.equal(g.components.spoiler.type,'off');
 assert.equal(g.construction.cabin.roofLipReach,0);
 const front=makeOpenings({end:'front',g});
 assert.equal(front.filter(o=>o.kind==='duct'&&o.id.includes('raked-corner')).length,2);
 assert.deepEqual(makeOpenings({end:'rear',g}).filter(o=>o.kind==='lamp'||o.kind==='liftgate-lens').map(o=>o.id),['tail-r','tail-l']);
});

for(const id of ids)test(id+' is an editable stock-body fit under budget with all lamp channels',()=>{
 const g=load(id);assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
 const d=generateVehicle(g);
 try{
  assert.deepEqual(d.diagnostics.issues,[]);
  assert.deepEqual(d.diagnostics.warnings,[]);
  for(const f of Object.values(d.fascia)){
   assert.equal(f.trimArea.unmatched,0);
   assert.ok(Math.abs(f.trimArea.expected-f.trimArea.mesh)<1e-8);
  }
  const e=exportVehicle(g,{quality:'drive'}),body=Object.values(e.models).find(m=>m.joints.some(j=>j.name.startsWith('WheelMount_')));
  assert.ok(e.metrics.carTriangles<=15000);
  const used=new Set(body.faces.map(f=>f.material));
  for(const role of ['head','running','brake','reverse','signal-left','signal-right']){
   assert.ok(body.materials.some(m=>m.name.startsWith('[studio9:'+role+']')&&used.has(m.id)),role);
  }
 }finally{disposeDesign(d);}
});
