import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

test('the opt-in trunk lenses carry reverse while the separate quarter apertures carry turn and stop',()=>{
 const baseline=createVehicle('sedan'),edited=structuredClone(baseline);
 Object.assign(edited.optics.rear,{housing:'wrap',layout:'factory-split',rearDeckReverse:.82,sideWrap:.44});
 const face=(u,v)=>[1.7*(u-.5),1.08-.62*v,-2.2];
 const inputs=genome=>makeOpenings({end:'rear',g:genome,face,segments:16});
 assert.equal(baseline.optics.rear.rearDeckReverse,0);
 assert.equal(inputs(baseline).filter(x=>x.kind==='deck-reverse').length,0);
 const openings=inputs(loadVehicle(serializeVehicle(edited))),discs=openings.filter(x=>x.kind==='deck-reverse'),tail=openings.filter(x=>x.kind==='lamp');
 assert.equal(discs.length,2);
 for(const e of discs){
  const corner=tail.find(x=>x.side===e.side);
  assert.ok(corner);
  const reach=x=>(x[0]-.5)*e.side;
  assert.ok(Math.min(...corner.outline.map(reach))-Math.max(...e.outline.map(reach))>.005);
 }
 const emit=a=>{const parts=[];const {issues,mounts}=emitOpenings({end:'rear',openings:a,surface:face,compact:2,put:(comp,mat,geo)=>parts.push([mat,geo])});return {issues,mounts,parts};};
 const deck=emit(discs),outer=emit(tail);
 try{
  assert.deepEqual(deck.issues,[]);assert.deepEqual(outer.issues,[]);
  assert.deepEqual(Object.keys(deck.mounts),[]);
  assert.deepEqual(new Set(Object.keys(outer.mounts)),new Set(['TaillightMount_L','TaillightMount_R']));
  const materials=d=>new Set(d.parts.map(p=>p[0]));
  assert.equal(materials(outer).has('opticClear'),false);
  assert.ok(materials(deck).has('opticClear'));
  assert.ok(materials(deck).has('tail'));assert.ok(!materials(deck).has('opticRed'));
  assert.ok(['opticRed','runningRed','signalL','signalR'].every(m=>materials(outer).has(m)));
  assert.ok(!materials(deck).has('signalL')&&!materials(deck).has('signalR'));
 }finally{for(const [m,geo] of [...deck.parts,...outer.parts])geo.dispose();}
});
