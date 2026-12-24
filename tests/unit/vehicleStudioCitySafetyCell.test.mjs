import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const source=new URL('../../src/ui/vehicleStudio/examples/smart-fortwo-pure-2009-us.json',import.meta.url);
const study=()=>loadVehicle(readFileSync(source,'utf8'));
test('city-car cell and two-seat cabin survive editing and keep shared side surfaces',()=>{
 const g=study(),off=study();
 assert.equal(loadVehicle(serializeVehicle(g)).construction.cabin.citySafetyCell,1);
 assert.equal(g.construction.cabin.layout,'front-only');
 assert.equal(g.construction.cabin.roofGlazing,0);
 assert.equal(g.components.wheels.type,'fine rim-slot steel cover');
 off.construction.cabin.citySafetyCell=0;
 const model=generateVehicle(g,{quality:'drive',compact:2}),base=generateVehicle(off,{quality:'drive',compact:2});
 try{
  assert.deepEqual(model.diagnostics.issues,[]);
  assert.deepEqual(model.diagnostics.warnings,[]);
  assert.equal(model.cabin.seats.length,2);
  assert(model.cabin.seats.every(s=>s.row===0));
  assert.equal(model.fascia.front.trimArea.unmatched,0);
  assert.equal(model.fascia.rear.trimArea.unmatched,0);
  const skin=(m,k)=>m.parts.filter(p=>p.component===k&&p.geometry.userData.constructionRole==='swept safety-cell quarter rail');
  for(const panel of ['rearFenders','doors']){
   assert.equal(skin(model,panel).length,2);
   assert.equal(skin(base,panel).length,0);
   assert(skin(model,panel).every(p=>p.material==='roofPaint'&&p.geometry.attributes.position.array.every(Number.isFinite)));
  }
 }finally{disposeDesign(model);disposeDesign(base);}
 assert.ok(exportVehicle(g,{quality:'drive'}).metrics.carTriangles<=15000);
});
test('stacked rear optics keep the red multifunction unit above an independent clear backup',()=>{
 const g=study();
 const openings=makeOpenings({end:'rear',g}).filter(o=>o.kind==='lamp');
 assert.equal(openings.length,4);
 const surface=(u,v)=>[(u-.5)*1.55,1.22-v*.79,-1.59];
 for(const s of [-1,1]){
  const [top,bottom]=openings.filter(o=>o.side===s);
  assert(top.opt.rearStacked&&bottom.opt.rearStacked);
  assert(!top.opt.secondaryLamp&&bottom.opt.secondaryLamp);
  assert(Math.max(...top.outline.map(([,v])=>v))+.02<Math.min(...bottom.outline.map(([,v])=>v)));
  const channel=o=>{
   const m=new Set();emitOpenings({end:'rear',openings:[o],surface,compact:2,put:(_,name,mesh)=>{m.add(name);mesh.dispose();}});return m;
  };
  const hi=channel(top),lo=channel(bottom),indicator=s>0?'rearSignalR':'rearSignalL';
  assert(hi.has('opticRed')&&hi.has('runningRed')&&hi.has(indicator)&&!hi.has('opticClear'));
  assert(lo.has('opticClear')&&!lo.has('opticRed')&&!lo.has(indicator));
 }
 assert.equal(makeOpenings({end:'front',g}).find(o=>o.id==='upper-grille').style,'woven black mesh');
 assert.equal(makeOpenings({end:'front',g}).filter(o=>o.kind==='lamp').length,2);
});
