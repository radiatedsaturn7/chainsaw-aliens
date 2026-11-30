import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
const read=g=>loadVehicle(serializeVehicle(g));
test('red quarter with separate hatch backup uses four unchanged openings and independent optical roles',()=>{
 const g=createVehicle('sedan');
 const surface=(u,v)=>[1.99*(u-.5),1.14-.79*v,-2.42];
 const from=x=>makeOpenings({end:'rear',g:x,face:surface,segments:24}).filter(o=>o.kind==='lamp'||o.kind==='liftgate-lens');
 assert.equal(g.optics.rear.rearLiftgateRedQuarter,undefined);
 Object.assign(g.optics.rear,{housing:'high-outer wedge',layout:'factory-split',width:1,height:.64,position:.19,outboard:.90,rearLiftgateSplit:.61});
 const old=from(read(g));g.optics.rear.rearLiftgateRedQuarter=1;
 const now=from(read(g));assert.equal(now.length,4);
 assert.deepEqual(old.map(x=>x.outline),now.map(x=>x.outline));
 for(const o of now){
  const mats=new Set();
  emitOpenings({end:'rear',openings:[o],surface,compact:2,put:(_,m,mesh)=>{mats.add(m);mesh.dispose();}});
  if(o.kind==='lamp'){
   assert(mats.has(o.side>0?'rearSignalR':'rearSignalL'));
   assert(mats.has('runningRed')&&mats.has('opticRed')&&!mats.has('opticClear'));
   assert(!mats.has('signalL')&&!mats.has('signalR'));
  }else assert(mats.has('opticClear')&&!mats.has('rearSignalR')&&!mats.has('rearSignalL'));
 }
});
test('satin shield is a distinct upper insert on an unchanged recessed grille perimeter',()=>{
 const g=createVehicle('sedan');g.components.grille.type='single satin blade mesh';
 g.fascia.front.grilleShape='shield';
 const surface=(u,v)=>[2*(u-.5),1.10-.78*v,2.42];
 const make=x=>makeOpenings({end:'front',g:x,face:surface,segments:24}).find(o=>o.id==='upper-grille');
 const a=make(read(g));g.components.grille.type='satin shield mesh';const b=make(read(g));
 assert.deepEqual(a.outline,b.outline);
 const spans=o=>{
  let result;
  emitOpenings({end:'front',openings:[o],surface,compact:2,put:(c,m,mesh)=>{
   if(m==='opticSilver'){mesh.computeBoundingBox();result=mesh.boundingBox.max.y-mesh.boundingBox.min.y;}
   mesh.dispose();
  }});
  return result;
 };
 assert.equal(b.style,'satin-shield');
 assert(spans(b)>2*spans(a));
});
test('integrated round auxiliaries share wide left and right lower ducts rather than add cutouts',()=>{
 const g=createVehicle('sedan');g.fascia.front.intakes='split';g.fascia.front.intakeShape='angular';
 g.fascia.front.intakeWidth=1;g.fascia.front.intakeHeight=.75;
 const surface=(u,v)=>[1.99*(u-.5),1.12-.74*v,2.44];
 const cuts=x=>makeOpenings({end:'front',g:read(x),face:surface,segments:24});
 g.components.fogs.type='round';
 const old=cuts(g);assert.equal(old.filter(o=>o.kind==='fog').length,2);
 g.components.fogs.type='duct-integrated round';
 const now=cuts(g),pair=now.filter(o=>o.id.startsWith('lower-duct'));
 assert.equal(now.filter(o=>o.kind==='fog').length,0);assert.equal(pair.length,2);
 assert(pair.every(x=>x.opt.integratedFog&&x.width>.23));
 assert(pair[0].center[0]<.31&&pair[1].center[0]>.69);
 for(const o of pair){
  const parts=new Set();
  emitOpenings({end:'front',openings:[o],surface,compact:2,put:(_,m,mesh)=>{parts.add(m);mesh.dispose();}});
  assert(parts.has('head')&&parts.has('reflector')&&parts.has('trim'));
 }
});
