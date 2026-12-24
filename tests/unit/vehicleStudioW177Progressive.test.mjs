import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';

const load=()=>loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/mercedes-a200-w177-2018-eu.json',import.meta.url),'utf8'));
const chart=(u,v)=>[1.796*(u-.5),.92-.77*v,2.20];
const extent=(p,i)=>Math.max(...p.map(x=>x[i]))-Math.min(...p.map(x=>x[i]));

test('W177 uses one satin grille blade, mirrored ducts, and passive lens guides',()=>{
 const g=load();
 assert.deepEqual(loadVehicle(serializeVehicle(g)),g);
 assert.equal(createVehicle().optics.front.frontBentGuide,undefined);
 const front=makeOpenings({end:'front',g,face:chart});
 const ducts=front.filter(x=>x.id.startsWith('raked-corner-duct'));
 assert.equal(ducts.length,2);
 for(let i=0;i<ducts[0].outline.length;i++){
  const [x,y]=ducts[0].outline[i],[u,v]=ducts[1].outline[i];
  assert.ok(Math.abs(x+u-1)<1e-10);
  assert.equal(y,v);
 }
 const grille=front.find(o=>o.id==='upper-grille');
 assert.equal(grille.style,'single-satin-blade');
 const scan=o=>{
  const part=new Map();
  emitOpenings({end:'front',openings:[o],surface:chart,compact:2,put:(_component,material,mesh)=>{
   part.set(material,{triangles:mesh.index.count/3,verts:mesh.attributes.position.count});
   mesh.dispose();
  }});
  return part;
 };
 assert.deepEqual(scan(grille).get('opticSilver'),{triangles:12,verts:9});
 for(const x of front.filter(x=>x.kind==='lamp')){
  const result=scan(x);
  assert.ok(result.get('guideMilk').triangles>=16);
  assert.ok(result.get('projector').triangles>0);
  assert.ok(result.get(x.side<0?'signalL':'signalR').triangles>0);
  assert.ok(!result.has(x.side<0?'signalR':'signalL'));
 }
});

test('W177 lenses continue across the quarter, use real liftgate apertures, and retain all powered channels',()=>{
 const g=load(),d=generateVehicle(g);
 try{
  assert.deepEqual(d.diagnostics.issues,[]);
  assert.deepEqual(d.diagnostics.warnings,[]);
  for(const f of Object.values(d.fascia)){
   assert.equal(f.trimArea.unmatched,0);
   assert.ok(Math.abs(f.trimArea.mesh-f.trimArea.expected)<1e-8);
  }
  for(const side of ['L','R']){
   assert.ok(extent(d.features.find(f=>f.id==='front-lamp-'+side).points,2)>.15);
   assert.ok(extent(d.features.find(f=>f.id==='rear-lamp-'+side).points,2)>.19);
   assert.ok(extent(d.features.find(f=>f.id==='liftgate-lens-'+side.toLowerCase()).points,0)>.26);
  }
  const e=exportVehicle(g,{quality:'drive'});
  assert.ok(e.metrics.carTriangles<=15000);
  const body=Object.values(e.models).find(m=>m.joints.some(j=>j.name.startsWith('WheelMount_')));
  const used=new Set(body.faces.map(f=>f.material));
  const passive=body.materials.find(m=>m.id==='studio-mat-guideMilk');
  assert.ok(used.has(passive.id)&&!passive.name.startsWith('[studio9:'));
  for(const role of ['head','running','brake','reverse','signal-left','signal-right']){
   assert.ok(body.materials.some(m=>m.name.startsWith('[studio9:'+role+']')&&used.has(m.id)),role);
  }
 }finally{disposeDesign(d);}
});
