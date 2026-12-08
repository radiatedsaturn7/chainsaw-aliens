import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {buildStudioRoster,normalizeStockFrame} from '../../tools/vehicle-validation/build-studio-roster.mjs';
import {decodeStudioRosterPair,encodeStudioRosterPair} from '../../src/model3d/StudioRosterPack.js';
const id='toyota-solara-se-v6-convertible-2005-us';
const study=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/'+id+'.json',import.meta.url),'utf8'));
const section=(m,role)=>m.parts.filter(p=>p.geometry.userData.constructionRole===role);
test('open four-seater has an independent enclosed folded-roof boot, narrow deck lip and two rear seating positions',()=>{
 const g=loadVehicle(serializeVehicle(study()));
 assert.equal(g.components.roof.type,'roadster open');
 const a=generateVehicle(g,{quality:'drive',compact:2});
 const old=structuredClone(g);delete old.construction.cabin.openRoofBoot;delete old.construction.wing.deckLipRise;old.construction.cabin.layout='bench';
 const b=generateVehicle(old,{quality:'drive',compact:2});
 try{
  assert.deepEqual(a.diagnostics.issues,[]);assert.deepEqual(a.diagnostics.warnings,[]);
  assert.deepEqual(a.cabin.rows.map(r=>r.count),[2,2]);
  assert.deepEqual(b.cabin.rows.map(r=>r.count),[2,3]);
  assert.equal(section(a,'folded fabric roof boot').length,1);
  assert.equal(section(a,'folded roof boot end return').length,2);
  assert.equal(section(a,'folded roof boot edge return').length,2);
  assert.equal(section(b,'folded fabric roof boot').length,0);
  assert.equal(section(a,'flush deck lip').length,1);
  assert.equal(section(b,'flush deck lip').length,0);
  assert.equal(a.aero.outlets.length,1);
 }finally{disposeDesign(a);disposeDesign(b);}
});
test('round front bumper fog apertures have equal projected width and height without filling the grille opening',()=>{
 const g=study(),m=generateVehicle(g,{quality:'export'});
 try{
  assert.equal(m.fascia.front.trimArea.unmatched,0);
  const holes=m.features.filter(f=>f.end==='front'&&f.component==='fogs'&&f.id.startsWith('fog-'));
  assert.equal(holes.length,2);
  for(const {points:p} of holes){
   const [w,h]=[0,1].map(k=>Math.max(...p.map(v=>v[k]))-Math.min(...p.map(v=>v[k])));
   assert(w>.078&&h>.078,[w,h].join(','));
   assert(Math.abs(w-h)<.003,[w,h].join(','));
  }
  assert(m.fascia.front.openings.some(s=>s.id==='upper-grille'));
  assert(m.fascia.front.openings.some(s=>s.id==='lower-duct'));
 }finally{disposeDesign(m);}
});
test('Solara routes all six light roles and keeps exact axle and optical clocking under gameplay budget',()=>{
 const row=JSON.parse(readFileSync(new URL('../../tools/vehicle-validation/studio-roster-hardpoints.json',import.meta.url))).find(x=>x.id===id);
 const {pair,metrics}=buildStudioRoster(row);
 assert(metrics.triangles<=15000);
 for(const [name,frame] of normalizeStockFrame(row.stockFrame)){
  const joint=pair.body.joints.find(j=>j.name===name);
  assert.deepEqual(joint.position,frame.position);assert.deepEqual(joint.rotation,frame.rotation);
 }
 const body=pair.body,used=new Set(body.faces.map(f=>f.material));
 for(const r of ['head','running','brake','reverse','signal-left','signal-right'])
  assert(body.materials.some(m=>used.has(m.id)&&m.name.startsWith('[studio9:'+r+']')),r);
 const p=encodeStudioRosterPair(pair);
 assert.deepEqual(encodeStudioRosterPair(decodeStudioRosterPair(p)),p);
});
