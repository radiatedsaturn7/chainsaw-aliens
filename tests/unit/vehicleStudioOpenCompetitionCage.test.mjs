import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createVehicle,loadVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const sample=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/mazda-mx5-cup-nd1-2017.json',import.meta.url),'utf8'));
const make=g=>generateVehicle(g,{quality:'drive',compact:2});
const cage=g=>g.parts.filter(p=>p.geometry.userData.constructionRole==='open competition cage');
const bounds=p=>{p.geometry.computeBoundingBox();return p.geometry.boundingBox;};
test('open competition cage is editable and fitted without touching wheels or cockpit attachments',()=>{
 const g=sample(),normal=make(g),noCage=structuredClone(g);
 noCage.construction.cabin.openCompetitionCage=0;
 const base=make(noCage);
 assert.equal(createVehicle().construction.cabin.openCompetitionCage,0);
 assert.equal(cage(base).length,0);
 assert.equal(cage(normal).length,18);
 assert.deepEqual(normal.wheels,base.wheels);
 const {triangles:normalTriangles,...normalMounts}=normal.cabin;
 const {triangles:baseTriangles,...baseMounts}=base.cabin;
 assert.deepEqual(normalMounts,baseMounts);
 assert.ok(normalTriangles>baseTriangles);
 assert.deepEqual(normal.diagnostics.issues,[]);
 for(const p of cage(normal)){
  const a=bounds(p);
  assert.equal(p.material,'trim');
  assert.ok(a.max.x<g.dimensions.width*.45&&a.min.x>-g.dimensions.width*.45);
  assert.ok(a.min.y>.16);
 }
 const raised=structuredClone(g);raised.construction.cabin.openCompetitionCage=.85;
 const top=v=>Math.max(...cage(v).map(p=>bounds(p).max.y));
 assert.ok(top(make(raised))>=top(normal)+.09);
 assert.ok(exportVehicle(g,{quality:'drive'}).metrics.carTriangles<=15000);
});
test('closed roofs ignore the cage setting and the older exposed hoop remains independent',()=>{
 const g=sample();g.components.roof.type='arched';
 assert.equal(cage(make(g)).length,0);
 const open=sample();open.construction.cabin.openRollHoop=.22;
 const both=make(open);
 open.construction.cabin.openRollHoop=0;
 assert.equal(both.parts.length,make(open).parts.length);
});
