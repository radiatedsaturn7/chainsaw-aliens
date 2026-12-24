import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const natural=g=>loadVehicle(serializeVehicle(g));
const study=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/subaru-impreza-rs-2024-us.json',import.meta.url),'utf8'));
const design=g=>generateVehicle(natural(g),{quality:'drive',compact:2});
const lamps=(d,name)=>d.parts.filter(p=>p.component===name).map(p=>p.material);
const sorted=a=>a.map(p=>p.outline.map(q=>q.map(n=>n.toFixed(5)).join(':')).sort().join(','));
const edges=(o)=>o.outline.map(([u])=>u);
test('wide hexagonal grille and outboard round fog lenses use separate real openings',()=>{
 const g=study(),d=design(g);
 try{
  const front=d.fascia.front.openings;
  const [left,right]=front.filter(p=>p.id.startsWith('hooked-fog-'));
  const grille=front.find(p=>p.id==='upper-grille'),lower=front.find(p=>p.id==='lower-duct');
  assert(left&&right&&grille&&lower);
  assert(Math.max(...edges(grille))-Math.min(...edges(grille))>.37);
  assert.deepEqual(sorted([left]),sorted([{outline:right.outline.map(([u,v])=>[1-u,v])}]));
  assert(Math.max(...edges(left))<Math.min(...edges(lower)));
  assert(Math.max(...edges(lower))<Math.min(...edges(right)));
  assert(lamps(d,'fogs').includes('head'));
  assert.deepEqual(d.diagnostics.issues,[]);
 }finally{disposeDesign(d);}
});
test('split hook preserves stock lens mounts and puts every reversing face on the inboard half',()=>{
 const g=study(),d=design(g);
 g.optics.rear.rearSplitHook=0;
 const old=design(g);
 try{
  assert.deepEqual(d.lampMounts,old.lampMounts);
  const halves=d.fascia.rear.openings.filter(o=>o.id.startsWith('liftgate-lens-'));
  const both=d.fascia.rear.openings.filter(o=>o.id.startsWith('tail-'));
  for(const h of halves){
   const rank=([u])=>Math.abs(u-.5);
   const side=o=>Math.sign(edges(o).reduce((sum,v)=>sum+v-.5,0));
   const o=both.find(o=>side(o)===side(h));
   assert(o);
   assert(Math.max(...h.outline.map(rank))<Math.min(...o.outline.map(rank))+.007);
  }
  assert.equal(halves.length,2);
  const positions=materials=>d.parts.filter(p=>materials.includes(p.material)&&p.component==='tails').flatMap(p=>{
   const a=p.geometry.getAttribute('position');
   return Array.from({length:a.count},(_,i)=>Math.abs(a.getX(i)));
  });
  const reverse=positions(['opticClear']),turn=positions(['signalL','signalR']);
  assert(reverse.length>0&&turn.length>0&&Math.max(...reverse)<Math.min(...turn));
  const {models,metrics}=exportVehicle(natural(study()),{quality:'drive'});
  assert(metrics.carTriangles<=15000);
  const roles=Object.values(models)[0].materials.map(m=>m.name);
  for(const role of ['head','reverse','signal-left','signal-right','running','brake'])assert(roles.some(m=>m?.includes('[studio9:'+role+']')),role);
  assert.deepEqual(d.diagnostics.issues,[]);
 }finally{disposeDesign(old);disposeDesign(d);}
});
test('new fascia and optic controls do not modify legacy normalizations',()=>{
 const base=natural(createVehicle('sedan'));
 assert.equal(base.fascia.front.wideHexGrille,undefined);
 assert.equal(base.fascia.front.cornerFogPockets,undefined);
 assert.equal(base.optics.rear.rearSplitHook,undefined);
 assert.deepEqual(natural(study()),study());
});
