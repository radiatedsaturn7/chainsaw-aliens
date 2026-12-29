import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {STORY_SCENES,cutsceneDirection,menuDirection,sceneForAsset,replacesMenuIllustration} from '../../src/cinematics/SceneDirection.js';
import {CINEMATIC_ANIMATIONS,performanceSample,speechEnvelope} from '../../src/cinematics/CharacterPerformance.js';
const manifest=JSON.parse(fs.readFileSync(new URL('../../data/server-storage/files/manifest.json',import.meta.url))).folders;
const read=path=>{const b=fs.readFileSync(new URL('../../data/server-storage/files/'+path,import.meta.url));return JSON.parse(b[0]===31?gunzipSync(b):b);};
test('every installed cutscene has direction for every illustrated shot',()=>{
 assert.equal(Object.keys(manifest.cutscenes).length,20);
 for(const [name,path] of Object.entries(manifest.cutscenes)){assert(STORY_SCENES[name],name);const doc=read(path);for(const clip of doc.clips.filter(c=>c.type==='image')){const direction=cutsceneDirection(doc,clip.startMs+clip.durationMs/2);assert(direction,name+':'+clip.id);assert(direction.cast.every(name=>['rob','cait'].includes(name)));assert(direction.setting);}}
});
test('all game menu screens receive scenery without replacing controls or maps',()=>{
 const doc=read(manifest.menus['Game Menu']);assert(doc.screens.length>=115);
 for(const s of doc.screens){assert(menuDirection(doc,s));for(const e of s.elements)if(['world-map','button','garage-tuner','garage-browser','car-showroom'].includes(e.type))assert.equal(replacesMenuIllustration(e),false);}
 assert.equal(menuDirection({name:'Custom menu'},doc.screens[0]),null);
 assert.equal(menuDirection(doc,{id:'splash'}).setting,'providence-garage');
});
test('speaker changes and reaction holds follow existing subtitle times',()=>{
 const doc=read(manifest.cutscenes['r1-blue-hills-exit']);
 for(const c of doc.clips.filter(c=>c.type==='text')){const d=cutsceneDirection(doc,c.startMs+100);assert.equal(d.speaker,c.text.split(':')[0].toLowerCase());assert.equal(d.lineTime,.1);assert.equal(d.lineDuration,c.durationMs/1000);}
 assert.equal(cutsceneDirection(doc,0).speaker,undefined);
 assert.equal(cutsceneDirection({...doc,cinematic:{enabled:false}},1000),null);
 assert.equal(sceneForAsset('paper-map-insert.jpg','road'),'road');
});
test('new performance states breathe, listen, talk and sit deterministically',()=>{
 assert.equal(CINEMATIC_ANIMATIONS.length,8);assert.equal(speechEnvelope(0,4),0);assert.equal(speechEnvelope(4,4),0);
 const d={time:1.2,lineTime:1.2,lineDuration:4,speaker:'cait',performance:'explain',setting:'garage',seated:false};
 const talking=performanceSample(d,'cait'),listening=performanceSample(d,'rob');assert.equal(talking.animation,'talk_calm');assert.equal(listening.animation,'listen_attentive');assert.equal(listening.jaw,0);assert(talking.speechWeight>0);assert.deepEqual(performanceSample(d,'cait'),talking);
 assert.equal(performanceSample({...d,seated:true},'cait').animation,'sit_talk');assert.equal(performanceSample({...d,seated:true},'rob').animation,'sit_idle');
});
test('classic cinematic export retains the complete shared animation rig',()=>{
 const bytes=fs.readFileSync(new URL('../../src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url));const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString().trim());assert.equal(gltf.animations.length,14);assert.equal(gltf.skins[0].joints.length,163);assert(gltf.meshes.length>0);
});

test('every scenery location contains finite geometry and disposes its surfaces',async()=>{
 const {buildScenery,disposeScenery}=await import('../../src/cinematics/SceneScenery.js');
 for(const setting of ['providence-garage','garage','lab','house','forest','camp','summit','road','city','speedway','music-shop','radio','substation','tunnel','oilfield','snow']){
  const scene=buildScenery(setting);scene.updateMatrixWorld(true);let meshes=0;
  scene.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite),setting);if(o.geometry){meshes++;assert(Array.from(o.geometry.attributes.position.array).every(Number.isFinite),setting);}});assert(meshes>=(setting==='providence-garage'?8:11),setting);
  let disposed=false;(scene.userData.grain||scene.userData.textures[0]).addEventListener('dispose',()=>disposed=true);disposeScenery(scene);assert(disposed);
 }
});
test('narrated opening uses cutaways and ends with Rob walking alone in snow',()=>{
 for(const name of ['c1','c2','c3']){const doc=read(manifest.cutscenes[name]);assert.equal(cutsceneDirection(doc,20000).setting,'substation');assert.deepEqual(cutsceneDirection(doc,20000).cast,[]);const end=cutsceneDirection(doc,84000);assert.equal(end.setting,'snow');assert.equal(end.activity,'walk');assert.deepEqual(end.cast,['rob']);assert.equal(end.vehicle,'none');}
});

test('garage snowfall remains outside the doorway as time advances',async()=>{
 const {buildScenery,disposeScenery}=await import('../../src/cinematics/SceneScenery.js');const scene=buildScenery('providence-garage');const snow=scene.children.find(o=>o.isPoints);assert(snow);
 for(const time of [0,3,30,300]){scene.userData.animate(time);const p=snow.geometry.attributes.position;for(let i=0;i<p.count;i++){assert(p.getZ(i)<-5.6);assert(Number.isFinite(p.getY(i)));}}
 disposeScenery(scene);
});
test('opening uses the authored RTG-001 vehicle meshes',()=>{
 for(const part of ['body','wheel']){const model=JSON.parse(gunzipSync(fs.readFileSync(new URL('../../src/cinematics/assets/RTG-001-'+part+'.pack',import.meta.url))));assert.equal(model.name,'RTG-001-'+part);assert(model.faces.length>100);}
});
test('idling exhaust stays attached behind the RTG and fades as it expands',async()=>{
 const {createGarageExhaust}=await import('../../src/cinematics/GarageExhaust.js');const root=createGarageExhaust();root.userData.animate(1);const puffs=root.children.filter(o=>o.isSprite);assert.equal(puffs.length,44);const before=puffs.map(o=>o.position.z);
 for(const puff of puffs){assert(puff.position.z<-2.4);assert(puff.material.opacity>=0&&puff.material.opacity<.5);assert.equal(puff.material.depthWrite,false);}
 root.userData.animate(2);assert(puffs.some((o,i)=>o.position.z!==before[i]));root.userData.dispose();
});
test('save-slot screens and their copy/clear confirmations use the map table',()=>{
 for(const id of ['saves-start','saves-copy','saves-clear','saves-destination','saves-confirm'])assert.equal(menuDirection({name:'Game Menu'},{id}).setting,'map-table');
 assert.equal(menuDirection({name:'Game Menu'},{id:'loading'}).setting,'road');
});
test('menu animation clock preserves real-time idle speed under capped game updates',async()=>{
 const {MenuAnimationClock}=await import('../../src/cinematics/MenuAnimationClock.js');const clock=new MenuAnimationClock(),screen={};
 assert.equal(clock.sample(screen,0,0),0);assert.equal(clock.sample(screen,.033,1000),1);assert.equal(clock.sample(screen,.066,2000),2);
 assert.equal(clock.sample(screen,.066,2500),2); // paused menu
 assert.equal(clock.sample(screen,.099,3000,true),2);assert.equal(clock.sample(screen,.132,10000,false),2); // resume without hidden-tab debt
 assert.equal(clock.sample(screen,.165,11000),3);assert.equal(clock.sample({},0,12000),0);
});
test('garage idles transfer weight between distinct holds with independent breathing',async()=>{
 const {garageIdleSample}=await import('../../src/cinematics/CharacterPerformance.js');
 assert(garageIdleSample(1,'rob').hipX<0);assert(garageIdleSample(25,'rob').hipX>0);assert(garageIdleSample(60,'rob').hipX<0);
 assert.notEqual(garageIdleSample(2,'rob').breath,garageIdleSample(2,'cait').breath);
});

test('garage stance changes lift one foot, land and retain the new placement',async()=>{
 const {garageFootSample}=await import('../../src/cinematics/CharacterPerformance.js');
 const lift=garageFootSample(18.21,'rob','L'),land=garageFootSample(19,'rob','L');assert(lift.y>.01&&lift.y<.02);assert.equal(land.y,0);assert(Math.abs(land.z)<.03);assert.equal(garageFootSample(54,'rob','L').z,0);
 for(const name of ['rob','cait']){let moving=0;for(let t=0;t<72;t+=.05){const l=garageFootSample(t,name,'L'),r=garageFootSample(t,name,'R');assert(!(l.stepping&&r.stepping));if(l.stepping||r.stepping)moving+=.05;}assert(moving<1);}
 for(const side of ['L','R']){const a=garageFootSample(0,'rob',side),b=garageFootSample(72,'rob',side);assert.deepEqual(a,b);}

});
test('both characters cycle through twelve distinct smoothly blended idle behaviors',async()=>{
 const {GARAGE_IDLE_ACTIONS,garageActionSample}=await import('../../src/cinematics/CharacterPerformance.js');assert.equal(new Set(GARAGE_IDLE_ACTIONS.map(a=>a.id)).size,12);
 for(const name of ['rob','cait']){const seen=new Set();for(let t=0;t<140;t+=.1){const a=garageActionSample(t,name);seen.add(a.id);assert(a.weight>=0&&a.weight<=1);if(a.time>.5&&a.time<a.duration-.5)assert(a.weight>.18,'no dead interval between gestures');}assert.equal(seen.size,12);}
 assert.notEqual(garageActionSample(1,'rob').id,garageActionSample(1,'cait').id);assert.equal(garageActionSample(10,'rob').weight,0);assert.equal(garageActionSample(2,'rob').weight,1);assert.equal(garageActionSample(4,'rob').weight,1);assert.equal(garageActionSample(7,'rob').weight,1);
});

test('settled garage poses keep small continuous balance and torso movement',async()=>{
 const {garageIdleSample}=await import('../../src/cinematics/CharacterPerformance.js');
 for(const name of ['rob','cait']){
  const samples=Array.from({length:80},(_,i)=>garageIdleSample(26+i*.1-(name==='cait'?19:0),name));
  for(const field of ['hipX','hipZ','hipDrop','torsoYaw','torsoRoll','shoulder']){
   assert(samples.every(s=>Number.isFinite(s[field])));
   assert(Math.max(...samples.map(s=>s[field]))-Math.min(...samples.map(s=>s[field]))>.0005,`${name} ${field} should not freeze during a hold`);
   for(let i=1;i<samples.length;i++)assert(Math.abs(samples[i][field]-samples[i-1][field])<.003,`${name} ${field} must stay subtle and continuous`);
  }
 }
});
test('the garage forecourt ends close to the doorway to open the city view',async()=>{
 const {buildScenery,disposeScenery}=await import('../../src/cinematics/SceneScenery.js');const scene=buildScenery('providence-garage');
 assert.equal(scene.userData.forecourt.start,-5);assert.equal(scene.userData.forecourt.end,-7.5);disposeScenery(scene);
});
