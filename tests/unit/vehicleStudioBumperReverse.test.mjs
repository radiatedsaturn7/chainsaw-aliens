import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings,} from '../../src/ui/vehicleStudio/optics.mjs';

test('the opt-in bumper lamp marks only the physical reverse side and never adds a mount',()=>{
 const g=createVehicle('fastback'),face=(u,v)=>[1.6*(u-.5),1.1-.85*v,-1.8];
 const openings=()=>makeOpenings({end:'rear',g:loadVehicle(serializeVehicle(g)),face,segments:14});
 assert.equal(g.fascia.rear.bumperReverseSide,0);
 assert.equal(openings().filter(x=>x.kind==='bumper-lamp').length,0);
 for(const side of [1,-1]){
  g.fascia.rear.bumperReverseSide=side;
  const units=openings().filter(x=>x.kind==='bumper-lamp');
  assert.equal(units.length,2);
  for(const u of units){
   assert.ok(u.outline.every(([x])=>Math.sign(x-.5)===u.side));
   assert.equal(u.opt.reverse,u.side===-side);
   const ms=new Set();
   const {issues,mounts}=emitOpenings({end:'rear',openings:[u],surface:face,compact:2,put:(_,m,geo)=>{ms.add(m);geo.dispose();}});
   assert.deepEqual(issues,[]);assert.deepEqual(mounts,{});
   assert.equal(ms.has('opticClear'),u.side===-side);
  }
 }
});
