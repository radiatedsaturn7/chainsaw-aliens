import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {normalizeCarFx,carFxActive} from '../../src/racing/CarFx.js';
import {normalizeCarGauges} from '../../src/racing/CarGauges.js';
import {cockpitGaugeBounds} from '../../src/racing/CarCockpitLayout.js';
import {catalogAudio} from '../../tools/cars/catalog_audio.mjs';
import RaceEditor from '../../src/ui/RaceEditor.js';
const root='data/server-storage/files/',read=p=>{const d=JSON.parse(fs.readFileSync(p));return d.__chainsawStorage?JSON.parse(gunzipSync(Buffer.from(d.data,'base64'))):d;};
const manifest=read(root+'manifest.json');
const cars=Object.values(manifest.folders.cars).map(p=>read(root+p).car).filter(c=>c.art.fx?.some(f=>f.id==='catalog-tail'));
test('all 84 equipment retrofits retain authored dashboard side, color and independent exterior gauges',()=>{
 assert.equal(cars.length,84);let rhd=0;
 for(const c of cars){
  const config=read('assets/car-catalog/'+c.id+'/import.json'),cal=config.cockpitCalibration,layout=c.art.gauges.interior;
  assert.equal(layout.coordinateSpace,'dashboard');assert.equal(c.art.gauges.exterior.widgets.length,41);
  const speed=layout.widgets.find(g=>g.source==='speed'),rpm=layout.widgets.find(g=>g.source==='rpm');
  assert.equal(speed.color,cal.gaugeColor);assert.equal(speed.textColor,cal.gaugeColor);
  assert.ok(speed.x>=cal.cluster[0]/cal.size[0]&&speed.x+speed.width<=(cal.cluster[0]+cal.cluster[2])/cal.size[0],c.name);if(cal.wheel[0]/cal.size[0]>.5)rhd++; // Some RHD cars deliberately have center-mounted instruments.
  if(rpm){assert.equal(rpm.format,'dial');assert.ok(rpm.tachometer.autoScale&&rpm.tachometer.autoRedline);}
  assert.ok(layout.widgets.length>=(c.tuning.powertrainType==='electric'?16:19));
  for(const g of layout.widgets){assert.ok(g.x>=0&&g.x+g.width<=1&&g.y>=0&&g.y+g.height<=1,`${c.name} ${g.source}`);}
  for(const b of [{x:0,y:0,w:960,h:540},{x:0,y:0,w:390,h:219}]){
   const rect=cockpitGaugeBounds(b,c,{width:cal.size[0],height:cal.size[1]});
   assert.ok(rect.x+speed.x*rect.w>=0);assert.ok(rect.x+(speed.x+speed.width)*rect.w<=b.w);
  }
  assert.deepEqual(config.car.art.gauges.interior,layout);
 }
 assert.equal(rhd,17);
});
test('electric clusters use power and charge rather than fuel or combustion RPM',()=>{
 const ev=cars.filter(c=>c.tuning.powertrainType==='electric');assert.equal(ev.length,4);
 for(const c of ev){const sources=c.art.gauges.interior.widgets.map(g=>g.source);assert.ok(sources.includes('tractionBattery.powerKw'));assert.ok(sources.includes('tractionBattery.percent'));assert.ok(!sources.includes('rpm')&&!sources.includes('fuel')&&!sources.includes('oillight'));assert.equal(c.audio.backfireEnabled,false);assert.equal(c.audio.turboEnabled,false);}
});
test('each light set uses real assets, body-relative views, correct triggers and brighter brakes',()=>{
 for(const c of cars){const fx=normalizeCarFx(c.art.fx);assert.equal(fx.length,8);
  for(const e of fx){assert.equal(e.anchor,'body');assert.ok(e.enabled);assert.ok(manifest.folders.art[e.artRef]);assert.ok(!carFxActive(e,{}));for(const v of Object.values(e.views)){assert.ok(v.placements.length);assert.ok(v.width>0&&v.width<.2);assert.ok(v.height>0&&v.height<.5);for(const p of v.placements)assert.ok(Math.abs(p.x)<=.5&&Math.abs(p.y)<=.5,c.name);}}
  const tail=fx.find(e=>e.id==='catalog-tail'),brake=fx.find(e=>e.id==='catalog-brake'),reverse=fx.find(e=>e.id==='catalog-reverse');
  assert.ok(carFxActive(tail,{headlights:true}));assert.ok(carFxActive(brake,{braking:true}));assert.ok(carFxActive(reverse,{reverse:true}));assert.ok(brake.views.rear.opacity>tail.views.rear.opacity);assert.ok(!tail.views.front);assert.ok(!fx.find(e=>e.id==='catalog-low').views.rear);
  const left=fx.find(e=>e.id==='catalog-left'),right=fx.find(e=>e.id==='catalog-right');assert.ok(left.views.front.placements[0].x>right.views.front.placements[0].x);assert.ok(left.views.rear.placements[0].x<right.views.rear.placements[0].x);
  assert.ok(left.views.frontLeft.placements[0].x<right.views.frontLeft.placements[0].x);
  assert.deepEqual(normalizeCarGauges(c.art.gauges).interior,c.art.gauges.interior);
 }
});
test('sound families resolve to supported engine profiles and preserve EV silence',()=>{
 const editor=new RaceEditor({},{mode:'car'});
 for(const c of cars){const sound=catalogAudio(c);assert.equal(c.audio.engineProfile,sound.profile);if(!sound.profile)continue;assert.equal(editor.normalizeLoadedCarDocument(c).audio.engineProfile,sound.profile);
  if(sound.profile!=='wrx-flat-four-manual')assert.notEqual(editor.getCarEngineSfxNameForProfile(sound.profile),'Engine WRX Manual',c.name);
 }
});
