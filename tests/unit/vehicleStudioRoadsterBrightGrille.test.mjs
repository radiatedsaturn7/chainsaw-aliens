import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const file=new URL('../../src/ui/vehicleStudio/examples/bmw-z4-sdrive35i-2010-us.json',import.meta.url);
const make=()=>loadVehicle(readFileSync(file,'utf8'));
const span=(outline,i)=>[Math.min(...outline.map(p=>p[i])),Math.max(...outline.map(p=>p[i]))];
test('paired swept grilles have mirrored distinct cuts, a painted center and real bright slats',()=>{
 const g=make();
 assert.equal(loadVehicle(serializeVehicle(g)).components.grille.type,'paired bright swept slats');
 const f=makeOpenings({end:'front',g}),pair=f.filter(x=>x.opt.pairedBezel);
 assert.equal(pair.length,2);
 assert(pair.every(o=>o.width>.14&&o.height>.24));
 for(let i=0;i<pair[0].outline.length;i++){
  const [a,y]=pair[0].outline[i],[b,z]=pair[1].outline[i];
  assert(Math.abs(a+b-1)<1e-9);assert.equal(y,z);
 }
 assert(span(pair[1].outline,0)[0]-span(pair[0].outline,0)[1]>.027);
 const built=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.deepEqual(built.diagnostics.issues,[]);assert.deepEqual(built.diagnostics.warnings,[]);
  assert.equal(built.fascia.front.trimArea.unmatched,0);
  assert.equal(built.fascia.rear.trimArea.unmatched,0);
  const bright=built.parts.filter(p=>p.component==='grille'&&p.material==='chrome');
  assert(bright.length>0&&bright.every(p=>p.geometry.attributes.position.array.every(Number.isFinite)));
 }finally{disposeDesign(built);}
});
test('roof-up roadster preserves a two-seat cabin, opposed outlets and deterministic stagger under budget',()=>{
 const g=make();
 assert.equal(g.construction.cabin.layout,'front-only');
 assert.equal(g.components.roof.type,'arched');
 assert.equal(g.construction.cabin.foldingRoofSeam,.61);
 assert.equal(g.construction.exhaust.length,1);
 assert.equal(g.construction.exhaust[0].mirror,true);
 assert.equal(g.components.wheels.type,'5 swept turbine spokes');
 const b=exportVehicle(g,{quality:'drive'});
 assert(b.metrics.carTriangles<15000);
 const pair=Object.values(b.models);
 assert(pair[1].rearAxleModel);
 for(const mesh of [pair[1],pair[1].rearAxleModel])assert(mesh.vertices.every(v=>v.position.every(Number.isFinite)));
 const width=m=>Math.max(...m.vertices.map(v=>v.position[0]))-Math.min(...m.vertices.map(v=>v.position[0]));
 assert(width(pair[1].rearAxleModel)-width(pair[1])>.026);
});
