import assert from 'node:assert/strict';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

test('split hatch optics reserve painted land and route reverse only to the liftgate',()=>{
 const base=createVehicle('fastback'),edited=structuredClone(base);
 const face=(u,v)=>[1.7*(u-.5),1.05-.72*v,-2.1+.06*(2*u-1)**2];
 const draw=g=>makeOpenings({end:'rear',g,face,segments:18});
 assert.equal(base.optics.rear.rearLiftgateSplit,0);
 assert.equal(draw(base).filter(q=>q.kind==='liftgate-lens').length,0);
 Object.assign(edited.optics.rear,{housing:'wrap',layout:'factory-split',width:.7,outboard:.99,
  inboardReach:.2,angle:-.02,corner:.47,position:.085,rearLiftgateSplit:.93});
 const {optics}=loadVehicle(serializeVehicle(edited));
 assert.equal(optics.rear.rearLiftgateSplit,.93);
 const openings=draw({...edited,optics}),fixed=openings.filter(q=>q.kind==='lamp'),hatch=openings.filter(q=>q.kind==='liftgate-lens');
 assert.equal(fixed.length,2);assert.equal(hatch.length,2);
 for(const side of [-1,1]){
  const rank=([u,v])=>side*(u-.5)+.032*(v-.17),main=fixed.find(a=>a.side===side),insert=hatch.find(a=>a.side===side);
  assert.ok(Math.min(...main.outline.map(rank))-Math.max(...insert.outline.map(rank))>=.008);
  assert.ok(Math.abs(main.center[1]-insert.center[1])<.055);
 }
 const parts=[];
 const make=a=>{
  const colors=new Set();
  const result=emitOpenings({end:'rear',openings:a,surface:face,compact:2,put:(component,color,geo)=>{parts.push(geo);colors.add(color);}});
  assert.deepEqual(result.issues,[]);return {colors,mounts:Object.keys(result.mounts).sort()};
 };
 try{
  const q=make(fixed),h=make(hatch);
  assert.deepEqual(q.mounts,['TaillightMount_L','TaillightMount_R']);
  assert.deepEqual(h.mounts,[]);
  assert.ok(['opticRed','signalL','signalR'].every(m=>q.colors.has(m)));
  assert.ok(!q.colors.has('opticClear'));
  assert.ok(h.colors.has('opticClear')&&h.colors.has('runningRed'));
  assert.ok(!h.colors.has('signalL')&&!h.colors.has('signalR')&&!h.colors.has('opticRed'));
 }finally{for(const part of parts)part.dispose();}
});
