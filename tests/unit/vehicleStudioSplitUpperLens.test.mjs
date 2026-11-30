import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {buildStudioRoster,normalizeStockFrame} from '../../tools/vehicle-validation/build-studio-roster.mjs';
import {decodeStudioRosterPair,encodeStudioRosterPair} from '../../src/model3d/StudioRosterPack.js';

const src=new URL('../../src/ui/vehicleStudio/examples/acura-cl-type-s-us-2003.json',import.meta.url);
const study=()=>loadVehicle(readFileSync(src,'utf8'));
const region=parts=>{
 const rows=new Map();
 for(const p of parts.filter(p=>p.component==='tails')){
  const v=p.geometry.attributes.position;const bins=rows.get(p.material)??{L:[],R:[]};
  for(let i=0;i<v.count;i++) bins[v.getX(i)<0?'L':'R'].push(v.getY(i));
  rows.set(p.material,bins);
 }
 return rows;
};
test('clear upper tail lens contains individual inboard backup and outboard signals above the red chambers',()=>{
 const g=loadVehicle(serializeVehicle(study()));
 assert.equal(g.optics.rear.rearUpperSplitBulbs,1);
 const n=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.deepEqual(n.diagnostics.issues,[]);
  assert.deepEqual(n.diagnostics.warnings,[]);
  const rear=region(n.parts);
  for(const side of ['L','R']){
   const rev=rear.get('opticClear')[side], turn=rear.get('signal'+side)[side], red=rear.get('runningRed')[side];
   assert(rev.length>10&&turn.length>10&&red.length>10);
   assert.equal(rear.get('signal'+side)[side==='R'?'L':'R'].length,0);
   const avg=x=>x.reduce((p,v)=>p+v,0)/x.length;
   assert(avg(rev)>avg(red)&&avg(turn)>avg(red));
  }
  assert(n.parts.some(p=>p.component==='tails'&&p.material==='opticCover'));
  assert.equal(n.aero.outlets.length,2);
  assert(n.aero.outlets.every(o=>o.shape==='oval'));
 }finally{disposeDesign(n);}
});
test('the opt-in does not change rear chamber geometry in existing designs without it',()=>{
 const g=study();delete g.optics.rear.rearUpperSplitBulbs;
 const off=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.equal(region(off.parts).has('signalR'),false);
  assert.equal(loadVehicle(serializeVehicle(g)).optics.rear.rearUpperSplitBulbs,undefined);
 }finally{disposeDesign(off);}
});
test('Apple Clover keeps exact chassis mounts and all optical roles through compact export',()=>{
 const t=JSON.parse(readFileSync(new URL('../../tools/vehicle-validation/studio-roster-hardpoints.json',import.meta.url))).
  find(r=>r.id==='acura-cl-type-s-us-2003');
 const {pair,metrics}=buildStudioRoster(t);
 assert.ok(metrics.triangles<=15000);
 for(const [name,frame] of normalizeStockFrame(t.stockFrame)){
  const match=pair.body.joints.find(j=>j.name===name);
  assert.deepEqual(match.position,frame.position);
  assert.deepEqual(match.rotation,frame.rotation);
 }
 const active=new Set(pair.body.faces.map(f=>f.material));
 for(const role of ['head','brake','running','reverse','signal-left','signal-right'])
  assert(pair.body.materials.some(m=>active.has(m.id)&&m.name.startsWith('[studio9:'+role+']')),role);
 const packed=encodeStudioRosterPair(pair);
 assert.deepEqual(encodeStudioRosterPair(decodeStudioRosterPair(packed)),packed);
});
