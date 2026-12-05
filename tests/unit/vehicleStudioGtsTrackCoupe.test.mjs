import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,normalizeVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {makeOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const input=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/bmw-m3-gts-2010-de.json',import.meta.url),'utf8'));
const members=(d,r)=>d.parts.filter(p=>p.geometry.userData.constructionRole===r);
const frontZ=(parts,keep=()=>true)=>Math.max(...parts.flatMap(p=>{
 const a=p.geometry.attributes.position.array;
 return Array.from(a).filter((_,i)=>i%3===2&&keep(a[i-2],a[i-1]));
}));
test('track coupe opens two non-bright kidneys, three lower ducts and split rear lamps',()=>{
 const g=input();
 assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
 const d=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.deepEqual(d.diagnostics.issues,[]);assert.deepEqual(d.diagnostics.warnings,[]);
  const opens=d.fascia.front.openings, kidney=makeOpenings({end:'front',g}).filter(o=>o.id.startsWith('upper-grille-'));
  assert.equal(kidney.length,2);
  assert(kidney.every(a=>a.width>.135&&a.height>.28&&a.opt.darkSlats));
  assert.equal(d.parts.filter(p=>p.component==='grille'&&p.material==='chrome').length,0);
  assert.equal(opens.filter(o=>/^lower-duct/.test(o.id)).length,3);
  assert.equal(d.fascia.front.trimArea.unmatched,0);
  assert.equal(d.fascia.rear.trimArea.unmatched,0);
  assert.equal(d.fascia.rear.openings.filter(a=>a.id.startsWith('liftgate-lens-')).length,2);
 }finally{disposeDesign(d);}
});
test('editable half cage and splitter are opt-in, solid and do not require rear seats',()=>{
 const g=input(),legacy=structuredClone(g);
 delete legacy.fascia.front.frontSplitterReach;delete legacy.construction.cabin.closedRearCage;
 assert.equal(normalizeVehicle(legacy).fascia.front.frontSplitterReach,undefined);
 const a=generateVehicle(g,{quality:'drive',compact:2}),b=generateVehicle(legacy,{quality:'drive',compact:2});
 try{
  const cage='closed rear competition cage',splitter='closed front splitter';
  assert.equal(a.cabin.capacity,2);
  assert.deepEqual(a.aero.wing,{elements:1,supports:2});
  assert.equal(a.aero.outlets.length,4);
  const x=a.aero.outlets.map(o=>o.center[0]).sort((x,y)=>x-y);
  assert(x[1]-x[0]<.10&&x[2]-x[1]>.5&&x[3]-x[2]<.10);
  assert.equal(members(a,cage).length,9);assert.equal(members(a,splitter).length,6);
  assert.equal(members(b,cage).length,0);assert.equal(members(b,splitter).length,0);
  assert(frontZ(members(a,splitter))>frontZ(b.parts.filter(p=>p.component==='frontBumper'),(x,y)=>Math.abs(x)<.12&&y<.25)+.026);
  for(const p of [...members(a,cage),...members(a,splitter)])assert(p.geometry.attributes.position.array.every(Number.isFinite));
 }finally{disposeDesign(a);disposeDesign(b);}
});
test('four-wheel gameplay export retains stagger and fits all geometry under budget',()=>{
 const g=input(),p=exportVehicle(g,{quality:'drive'});
 assert(p.metrics.carTriangles<15000);
 const [,w]=Object.values(p.models);
 assert(w.rearAxleModel);
 assert.equal(g.dimensions.tireWidth,.255);assert.equal(g.dimensions.rearTireWidthOffset,.030);
 assert.equal(g.dimensions.rearWheelRadiusDelta,-.00375);
});
