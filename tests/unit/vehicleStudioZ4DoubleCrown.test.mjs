import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle,normalizeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {makeOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const load=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/bmw-z4-m-coupe-2007-us.json',import.meta.url),'utf8'));
const roof=d=>d.parts.filter(p=>p.component==='roof'&&p.material==='paint').flatMap(p=>Array.from(p.geometry.attributes.position.array));
test('transverse twin crown is real roof geometry and does not move shared glazing ends',()=>{
 const g=load(),flat=structuredClone(g);delete flat.construction.cabin.roofDoubleCrown;
 assert.equal(normalizeVehicle(flat).construction.cabin.roofDoubleCrown,undefined);
 assert.equal(loadVehicle(serializeVehicle(g)).construction.cabin.roofDoubleCrown,.023);
 const a=generateVehicle(g,{quality:'preview'}), b=generateVehicle(flat,{quality:'preview'});
 try{
  const va=roof(a),vb=roof(b);
  assert(va.length>0&&va.length===vb.length);
  assert.deepEqual(a.stations,b.stations);
  let center=0,shoulder=0,edge=0;
  for(let i=0;i<va.length;i+=3){
   const [x,y,z]=va.slice(i,i+3);
   assert.equal(x,vb[i]);assert.equal(z,vb[i+2]);
   const delta=y-vb[i+1];
   if(Math.abs(z-a.stations.roofFront)<1e-5||Math.abs(z-a.stations.roofRear)<1e-5){assert.equal(delta,0);edge++;}
   if(Math.abs(x)<1e-5&&delta<-.007)center++;
   if(Math.abs(x)>.16&&Math.abs(x)<.31&&delta>.003)shoulder++;
  }
  assert(edge>10&&center>0&&shoulder>0);
  assert.equal(a.cabin.capacity,2);
 }finally{disposeDesign(a);disposeDesign(b);}
});
test('M Coupe keeps distinct dark grilles with optional polished surrounds and three lower ducts',()=>{
 const g=load(), f=makeOpenings({end:'front',g}), pair=f.filter(o=>o.id.startsWith('upper-grille-'));
 assert.equal(pair.length,2);assert(pair.every(o=>o.opt.pairedBezel&&o.opt.darkSlats));
 assert.equal(f.filter(o=>o.id.startsWith('lower-duct')).length,3);
 const d=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.deepEqual(d.diagnostics.issues,[]);assert.deepEqual(d.diagnostics.warnings,[]);
  assert.equal(d.fascia.front.trimArea.unmatched,0);assert.equal(d.fascia.rear.trimArea.unmatched,0);
  assert(d.parts.some(p=>p.component==='grille'&&p.material==='chrome'));
  assert(d.parts.some(p=>p.component==='grille'&&p.material==='trim'));
  assert.equal(d.aero.outlets.length,4);
  assert.equal(g.components.wheels.type,'5 twin spoke');
  assert(exportVehicle(g,{quality:'drive'}).metrics.carTriangles<=15000);
 }finally{disposeDesign(d);}
});
