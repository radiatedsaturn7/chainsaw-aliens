import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {makeOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
const study=()=> loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/subaru-forester-base-2024-us.json',import.meta.url),'utf8'));
const saved=g=>loadVehicle(serializeVehicle(g));
test('quarter hooks and broad clear lower hatch wedges are independent shell apertures',()=>{
 const g=saved(study()), open=makeOpenings({end:'rear',g});
 for(const side of [-1,1]){
  const q=open.find(o=>o.side===side&&o.kind==='lamp'),w=open.find(o=>o.side===side&&o.kind==='liftgate-lens');
  assert(q&&w&&w.opt.clearWedge);
  assert(w.width/q.width>.55);
  assert(w.center[1]>q.center[1]);
  assert(w.outline.every(([x,y])=>x>0&&x<1&&y>0&&y<.58));
 }
 const model=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert.deepEqual(model.diagnostics.issues,[]);
  for(const k of ['runningRed','opticRed','opticClear','opticCover','signalR','signalL'])
   assert(model.parts.some(p=>p.component==='tails'&&p.material===k),k);
 }finally{disposeDesign(model);}
});
test('low red bumper reflectors are dark by default and do not tap into live tail lights',()=>{
 const g=study(),p=makeOpenings({end:'rear',g});
 assert.equal(p.filter(o=>o.kind==='bumper-reflector').length,2);
 const n=generateVehicle(g,{quality:'drive',compact:2});
 try{
  assert(n.parts.some(p=>p.component==='rearBumper'&&p.material==='tail'));
  const active=new Set(['opticRed','opticClear','runningRed','signalL','signalR','rearSignalL','rearSignalR']);
  assert(!n.parts.some(p=>p.component==='rearBumper'&&active.has(p.material)));
 }finally{disposeDesign(n);}
 delete g.fascia.rear.lowerCornerReflectors;delete g.optics.rear.rearCornerHook;
 const fallback=makeOpenings({end:'rear',g:saved(g)});
 assert(!fallback.some(o=>o.kind==='bumper-reflector'||o.opt.clearWedge));
});
test('short black slats use a genuine upper aperture above the independent lower opening',()=>{
 const g=saved(study());
 for(const mode of [1,0]){
  g.fascia.front.wideHexGrille=mode;
  const p=makeOpenings({end:'front',g});
  assert.equal(p.find(o=>o.id==='upper-grille').style,'short-black-slats');
  assert(p.some(o=>o.id==='lower-duct'));
  assert.equal(p.filter(o=>o.id.startsWith('raked-corner-duct-')).length,2);
 }
 const e=exportVehicle(saved(study()),{quality:'drive'});
 assert(e.metrics.carTriangles<=15000);
 const used=new Set(Object.values(e.models)[0].materials.map(m=>m.name.match(/^\[studio9:([^\]]+)\]/)?.[1]));
 for(const r of ['head','brake','running','reverse','signal-left','signal-right'])assert(used.has(r),r);
});
