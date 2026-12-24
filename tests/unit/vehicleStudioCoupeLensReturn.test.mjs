import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

const draft=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/hyundai-genesis-coupe-20t-2012-us.json',import.meta.url),'utf8'));

test('rising coupe lenses follow the actual front fenders on both sides',()=>{
 const g=draft();
 assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
 const design=generateVehicle(g);
 try{
  assert.deepEqual(design.diagnostics.issues,[]);
  assert.equal(design.fascia.front.trimArea.unmatched,0);
  for(const side of ['L','R']){
   const p=design.features.find(f=>f.id==='front-lamp-'+side).points;
   const range=i=>Math.max(...p.map(q=>q[i]))-Math.min(...p.map(q=>q[i]));
   assert.ok(range(2)>.25,'Lens aperture continues back along the fender');
   assert.ok(range(1)>.17,'Aperture follows the rising hood shoulder');
  }
 }finally{disposeDesign(design);}
});

test('stacked rear chambers put the signed turn below reverse and inboard of stop',()=>{
 const g=draft(),surface=(u,v)=>[1.86*(u-.5),.96-.80*v,-2.2];
 const lamps=makeOpenings({end:'rear',g,face:surface,segments:18}).filter(o=>o.kind==='lamp');
 assert.equal(lamps.length,2);
 for(const o of lamps){
  const centers={};
  emitOpenings({end:'rear',openings:[o],surface,compact:2,put:(_component,k,mesh)=>{
   const p=mesh.attributes.position;
   let x=0,y=0;
   for(let i=0;i<p.count;i++){x+=p.getX(i);y+=p.getY(i);}
   centers[k]=[x/p.count,y/p.count];
   mesh.dispose();
  }});
  const turn=centers[o.side<0?'signalL':'signalR'];
  assert.ok(!centers[o.side<0?'signalR':'signalL']);
  assert.equal(Math.sign(turn[0]),o.side);
  assert.ok(centers.opticClear[1]>turn[1]+.033);
  assert.ok((centers.opticRed[0]-turn[0])*o.side>.05);
 }
});
