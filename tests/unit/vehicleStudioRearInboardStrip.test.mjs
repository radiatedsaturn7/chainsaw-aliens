import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
const read=g=>loadVehicle(serializeVehicle(g));
test('optional inboard strip nests mirrored upper backup and lower turn inside outer red quarter lenses',()=>{
 const g=createVehicle('sedan'); assert.equal(g.optics.rear.rearInboardStrip,undefined);
 Object.assign(g.optics.rear,{housing:'upright-wrap',layout:'factory-split',width:.57,height:.81,tallHousing:.66,position:.25,outboard:.98});
 const surface=(u,v)=>[1.93*(u-.5),1.15-.84*v,-2.31];
 const from=x=>makeOpenings({end:'rear',g:x,face:surface,segments:18}).filter(a=>a.kind==='lamp');
 const old=from(read(g));g.optics.rear.rearInboardStrip=1;
 const now=from(read(g));assert.equal(now.length,2);
 assert.deepEqual(old.map(o=>o.outline),now.map(o=>o.outline));
 for(const a of now){
  const got={};
  emitOpenings({end:'rear',openings:[a],surface,compact:2,put:(_c,m,mesh)=>{
   const p=mesh.getAttribute('position');let x=0,y=0;
   for(let i=0;i<p.count;i++){x+=p.getX(i);y+=p.getY(i);}
   got[m]=[x/p.count,y/p.count,p.count];mesh.dispose();
  }});
  const t=got[a.side<0?'signalL':'signalR'],r=got.opticClear;
  assert(t&&!got[a.side<0?'signalR':'signalL']);assert(r[1]>t[1]+.045);
  assert((got.opticRed[0]-t[0])*a.side>.035);
  assert(got.runningRed&&got.opticSilver);
 }
});
