import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const source=new URL('../../src/ui/vehicleStudio/examples/opel-mokka-selection-2013-de.json',import.meta.url);
const study=()=>loadVehicle(readFileSync(source,'utf8'));
const shape=(n)=>n.fascia.front.openings.find(o=>o.id==='upper-grille').outline;
const grille=(n,mat)=>n.parts.filter(p=>p.component==='grille'&&p.material===mat);
const averageHeight=parts=>{
 let sum=0,total=0;
 for(const p of parts){const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++){sum+=a.getY(i);total++;}}
 assert.ok(total);
 return sum/total;
};
test('raise a single satin blade inside the same native cutout and keep real dark louvers behind it',()=>{
 const on=study(),off=study();delete off.fascia.front.grilleBladeRaise;
 assert.equal(loadVehicle(serializeVehicle(on)).fascia.front.grilleBladeRaise,.87);
 const a=generateVehicle(on,{quality:'drive',compact:2}),b=generateVehicle(off,{quality:'drive',compact:2});
 try{
  assert.deepEqual(a.diagnostics.issues,[]);assert.deepEqual(a.diagnostics.warnings,[]);
  assert.deepEqual(shape(a),shape(b));
  assert.ok(averageHeight(grille(a,'opticSilver'))-averageHeight(grille(b,'opticSilver'))>.018);
  assert.ok(grille(a,'seamDark').length>grille(b,'seamDark').length);
  assert.equal(a.fascia.front.trimArea.unmatched,0);
 }finally{disposeDesign(a);disposeDesign(b);}
 assert.ok(exportVehicle(on,{quality:'drive'}).metrics.carTriangles<=15000);
 assert.equal(on.components.wheels.type,'5 double-rib steel cover');
});
test('leaving the optional grille control absent preserves zero-raise models byte for byte',()=>{
 const absent=study(),zero=study();delete absent.fascia.front.grilleBladeRaise;zero.fascia.front.grilleBladeRaise=0;
 assert.equal(loadVehicle(serializeVehicle(absent)).fascia.front.grilleBladeRaise,undefined);
 const {genome:ignoreA,...a}=exportVehicle(absent,{quality:'drive'});
 const {genome:ignoreB,...b}=exportVehicle(zero,{quality:'drive'});
 assert.deepEqual(a,b);
});
