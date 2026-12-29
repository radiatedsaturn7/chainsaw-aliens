import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {disposeDesign,generateVehicle} from '../../src/ui/vehicleStudio/geometry.mjs';
import {buildWheels} from '../../src/ui/vehicleStudio/wheels9.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

test('panoramic mode produces two separate glass regions and a continuous common frame',()=>{
 const g=createVehicle('fastback');g.construction.cabin.roofGlazing=4;
 const h=loadVehicle(serializeVehicle(g)),d=generateVehicle(h,{quality:'drive',compact:2});
 try{
  const roof=d.parts.filter(p=>p.component==='roof');
  const pane=roof.filter(p=>p.material==='glass');
  assert.deepEqual(pane.map(p=>p.geometry.userData.constructionRole),['panoramic rear glazing','panoramic front glazing']);
  const [rear,front]=pane.map(p=>{p.geometry.computeBoundingBox();return p.geometry.boundingBox});
  assert.ok(rear.max.z<front.min.z);
  assert.ok(roof.some(p=>p.geometry.userData.constructionRole==='panoramic roof frame'));
  assert.ok(roof.some(p=>p.geometry.userData.constructionRole==='panoramic roof seal'));
  assert.deepEqual(d.diagnostics.issues,[]);
 }finally{disposeDesign(d)}
});

test('six twin spokes form six pairs without changing tires',()=>{
 const a=createVehicle(),b=structuredClone(a);a.components.wheels.type='6 twin spoke';b.components.wheels.type='7 twin spoke';
 const parts=[a,b].map(g=>buildWheels(loadVehicle(serializeVehicle(g)),{quality:'drive',compact:3}));
 try{
  const spokes=parts[0].filter(p=>p.material==='wheel').slice(2);
  assert.equal(spokes.length,12);
  const circle=2*Math.PI;
  const angles=spokes.map(p=>{const q=p.geometry.attributes.position;return (Math.atan2(q.getZ(7),q.getY(7))+circle)%circle;}).sort((a,b)=>a-b);
  const gaps=angles.map((v,i)=>(angles[(i+1)%12]-v+circle)%circle);
  assert.equal(gaps.filter(v=>v<.33).length,6);
  assert.equal(gaps.filter(v=>v>.65).length,6);
  const tire=p=>p.find(x=>x.material==='rubber').geometry.attributes.position.array;
  assert.deepEqual(tire(parts[0]),tire(parts[1]));
 }finally{parts.flat().forEach(p=>p.geometry.dispose())}
});

test('separate rear round chambers retain signed running, stop, reverse and independent turns',()=>{
 const g=createVehicle('fastback');
 Object.assign(g.optics.rear,{housing:'upright-wrap',layout:'factory-split',rearRoundTriplet:1});
 const all=[];
 const openings=makeOpenings({end:'rear',g});
 assert.equal(openings.filter(o=>o.kind==='lamp'&&o.opt.rearRoundTriplet).length,2);
 const {mounts,issues}=emitOpenings({end:'rear',openings,surface:(u,v)=>[1.75*(u-.5),1-v,-2],put:(component,mat,geo)=>all.push({component,mat,geo})});
 try{
  assert.deepEqual(issues,[]);
  assert.ok(mounts.TaillightMount_L&&mounts.TaillightMount_R);
  for(const mat of ['opticRed','runningRed','opticClear','opticSilver','signalL','signalR']){
   const candidates=all.filter(p=>p.component==='tails'&&p.mat===mat);assert.ok(candidates.length,mat);
   if(mat.startsWith('signal'))for(const {geo} of candidates){
    const a=geo.attributes.position;for(let i=0;i<a.count;i++)assert.ok((mat==='signalL'?-1:1)*a.getX(i)>0);
   }
  }
 }finally{all.forEach(p=>p.geo.dispose())}
});
