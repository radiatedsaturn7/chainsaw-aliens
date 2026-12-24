import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {makeOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const load=g=>loadVehicle(serializeVehicle(g));
test('optional notchback quarter lens is an inboard-tall, mirror-symmetric cutout',()=>{
 const g=createVehicle('sedan');assert.notEqual(g.optics.rear.housing,'notchback-quarter');
 Object.assign(g.optics.rear,{housing:'notchback-quarter',width:.94,height:.95,position:.4,outboard:.9,tallHousing:.88});
 const lenses=makeOpenings({end:'rear',g:load(g),segments:32}).filter(o=>o.kind==='lamp');
 assert.equal(lenses.length,2);
 assert.deepEqual(lenses[0].outline.map(([x,y])=>[+(1-x).toFixed(7),y]),lenses[1].outline.map(([x,y])=>[+x.toFixed(7),y]));
 for(const o of lenses){
  assert(o.outline.every(([x,y])=>x>0&&x<1&&y>0&&y<1));
  const xs=o.outline.map(p=>(p[0]-o.center[0])*o.side);
  const heights=s=>o.outline.filter((_,i)=>xs[i]*s>.048).map(q=>q[1]);
  const [inboard,outboard]=[-1,1].map(s=>Math.min(...heights(s)));
  assert(inboard+.020<outboard);
 }
});
test('painted mesh uses the original upper-grille opening and material only on request',()=>{
 const g=createVehicle('sedan');g.components.grille.type='mesh'; g.fascia.front.grilleShape='low-taper';
 const aperture=x=>makeOpenings({end:'front',g:x,segments:32}).find(o=>o.id==='upper-grille');
 const baseline=aperture(g); const old=generateVehicle(g,{quality:'drive',compact:2});
 g.components.grille.type='painted mesh'; const fitted=load(g), current=aperture(fitted);
 assert.equal(current.style,'painted mesh');
 assert.deepEqual(current.outline,baseline.outline);
 const mesh=generateVehicle(fitted,{quality:'drive',compact:2});
 assert.deepEqual(mesh.diagnostics.issues,[]);
 assert.deepEqual(mesh.wheels,old.wheels);assert.deepEqual(mesh.lampMounts,old.lampMounts);
 assert(!old.parts.some(q=>q.component==='grille'&&q.material==='reflectorFluted'));
 assert(mesh.parts.some(q=>q.component==='grille'&&q.material==='reflectorFluted'));
 const p=exportVehicle(fitted,{quality:'drive'});
 assert(p.metrics.carTriangles<=15000);
 disposeDesign(old);disposeDesign(mesh);
});
