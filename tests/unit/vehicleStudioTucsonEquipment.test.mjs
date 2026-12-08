import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {buildWheels} from '../../src/ui/vehicleStudio/wheels9.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

test('five double-rib cover has five larger and five narrower pockets, unchanged tire',()=>{
 const base=createVehicle('fastback'),g=structuredClone(base),opts={quality:'drive',compact:2};
 g.components.wheels.type='5 double-rib steel cover';
 const parts=buildWheels(loadVehicle(serializeVehicle(g)),opts),other=buildWheels(base,opts);
 const tire=xs=>xs.find(x=>x.material==='rubber').geometry.attributes.position.array;
 assert.deepEqual(tire(parts),tire(other));
 const floors=parts.filter(p=>p.material==='barrel').slice(1);
 assert.deepEqual(floors.map(p=>p.geometry.attributes.position.count).sort((a,b)=>a-b),[7,7,7,7,7,8,8,8,8,8]);
 for(const p of [...parts,...other])p.geometry.dispose();
});

test('lower split rear lamps keep turn in outer quarter and reverse in lower liftgate',()=>{
 const g=createVehicle('fastback'),surface=(u,v)=>[1.8*(u-.5),1.1-.9*v,-2.2];
 Object.assign(g.optics.rear,{layout:'factory-split',housing:'swept',width:.86,outboard:.96,rearLiftgateSplit:.68,position:.12});
 function positions(lower){
  g.optics.rear.rearLiftgateLower=lower;
  const openings=makeOpenings({end:'rear',g,face:surface,segments:20}),out={};
  assert.equal(openings.filter(k=>k.kind==='liftgate-lens').length,2);
  for(const o of openings.filter(k=>['lamp','liftgate-lens'].includes(k.kind))) {
   const stats=emitOpenings({end:'rear',openings:[o],surface,compact:2,put:(_c,mat,geo)=>{
    if(['opticClear','signalL','signalR'].includes(mat)){
     assert.equal(o.kind,mat==='opticClear'?'liftgate-lens':'lamp');
     const a=geo.attributes.position;
     (out[mat]??=[]).push(...Array.from({length:a.count},(_,i)=>a.getY(i)));
    }geo.dispose();
   }});
   assert.deepEqual(stats.issues,[]);
  }
  return Object.fromEntries(Object.entries(out).map(([mat,a])=>[mat,a.reduce((b,c)=>b+c,0)/a.length]));
 }
 const upper=positions(0),lower=positions(1);
 for(const mat of ['opticClear','signalL','signalR'])assert.ok(lower[mat]<upper[mat]-.01,mat);
});
