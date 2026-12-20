import test from 'node:test';
import assert from 'node:assert/strict';
import {ENVIRONMENT_SCENERY,environmentSceneryModel} from '../../src/model3d/EnvironmentSceneryModels.js';
import {buildModelObject,disposeModelObject} from '../../src/model3d/ModelRender.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';

test('expedition scenery remains editable, relief textured and bounded at the original play scale',()=>{
 const refs=['iceCave','destroyedCity','interstate','rooftopSkyline','tundra'];
 for(const key of refs){
  const m=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY[key]));
  assert(m.faces.length>1300&&m.faces.length<9000,key);
  let xmin=Infinity,xmax=-Infinity;
  for(const v of m.vertices){xmin=Math.min(xmin,v.position[0]);xmax=Math.max(xmax,v.position[0]);assert(v.position[2]<.12,key);}
  assert(Math.abs(xmin+8)<.03&&Math.abs(xmax-8)<.03,key);
  const used=new Set(m.faces.map(f=>f.material));
  const textured=m.materials.filter(x=>used.has(x.id)&&x.automotive?.normal);
  assert(textured.length>=3,key);
  for(const x of textured){
   assert.equal(x.texture.width,128);assert.equal(x.automotive.normal.pixels.length,4096);
   assert(new Set(x.texture.pixels).size>30);assert(new Set(x.automotive.normal.pixels).size>20);
  }
  const root=buildModelObject(m);let normals=0;
  root.traverse(o=>{if(o.isMesh&&o.material.normalMap)normals++;});
  assert(normals>0,key+' has no relief in actual renderer');disposeModelObject(root);
 }
});

test('generated far lab scenery culls conservatively while preserving authored transforms',async()=>{
 const {generatedLabSceneryInView}=await import('../../src/model3d/LevelScene3D.js');
 const view={x:0,y:0,width:800,height:600},p={x:3000,y:100,w:700,h:500,depth:-150,model:{ref:'Lab'},labTheme:true};
 assert.equal(generatedLabSceneryInView(p,view,false),false);
 assert.equal(generatedLabSceneryInView({...p,x:700},view,true),true);
 assert.equal(generatedLabSceneryInView({...p,model:{...p.model,position:[-20,0,0]}},view,false),true);
 assert.equal(generatedLabSceneryInView({...p,labTheme:false},view,false),true);
});

test('ice cave has a closed-over vault with editable, shared strata across the entire span',()=>{
 const m=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.iceCave));
 const cap=m.faces.filter(f=>f.material==='concreteCavernSlate');
 const bands=m.faces.filter(f=>f.material==='concreteCavernWetSlate');
 assert.equal(bands.length,192);
 assert.equal(cap.length,384);
 const byId=new Map(m.vertices.map(v=>[v.id,v.position.join(',')]));
 const positions=faces=>new Set(faces.flatMap(f=>f.vertices.map(i=>byId.get(i))));
 const a=positions(cap),b=positions(bands);
 assert.equal([...b].filter(p=>a.has(p)).length,98,'both material edges coincide at every section');
 const roof=[...a].map(p=>p.split(',').map(Number)).filter(p=>Math.abs(p[1]-5.57)<1e-5);
 assert.equal(roof.length,49);
 assert.equal(Math.min(...roof.map(p=>p[0])),-8);
 assert.equal(Math.max(...roof.map(p=>p[0])),8);
 const model=buildModelObject(m);
 assert(model.children.length>0);
 disposeModelObject(model);
});

test('cave drift is grounded behind the play plane with a continuous frost and slate join',()=>{
 const model=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.iceCave));
 const byId=new Map(model.vertices.map(v=>[v.id,v.position]));
 const points=id=>model.faces.filter(f=>f.material===id).flatMap(f=>f.vertices.map(v=>byId.get(v)));
 const slate=points('concreteBankSlate'),frost=points('linenBankSnow');
 assert(slate.length&&frost.length);
 const low=slate.filter(v=>Math.abs(v[1]+.29)<1e-5);
 assert.equal(new Set(low.map(v=>v[0])).size,33,'foundation spans the original cave width');
 const slatePositions=new Set(slate.map(v=>v.join(',')));
 const shared=new Set(frost.filter(v=>slatePositions.has(v.join(','))).map(v=>v[0]));
 assert(shared.size>=20&&shared.size<33,'natural frost pockets share a flush edge with the slate');
 assert([...slate,...frost].every(v=>v[2]<-.08),'scenery stays behind the actor plane');
 assert(Math.max(...frost.map(v=>v[1]))-Math.min(...frost.map(v=>v[1]))>.4,'no straight shelf crest');
});

test('destroyed skyline exposes snapped floors behind the collision lane',()=>{
 const model=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.destroyedCity));
 const ids=new Map(model.vertices.map(v=>[v.id,v.position]));
 const floors=model.faces.filter(f=>f.material==='concreteExposedFloor');
 const floorpoints=floors.flatMap(f=>f.vertices.map(id=>ids.get(id)));
 assert.ok(floors.length>100,'multiple partially exposed floors, not a solid slab');
 assert.ok(floorpoints.every(v=>v[1]>0&&v[2]<-.12),'debris remains behind the player');
 assert.ok(new Set(floorpoints.map(v=>v[1].toFixed(2))).size>15);
 assert.ok(new Set(floorpoints.map(v=>v[2].toFixed(2))).size>20,'fracture lip has depth variation');
 assert.ok(model.materials.find(m=>m.id==='concreteExposedFloor').automotive.normal);
 assert.ok(!environmentSceneryModel(ENVIRONMENT_SCENERY.rooftopSkyline).materials.some(m=>m.id==='concreteExposedFloor'));
});

test('Interstate viaduct exposes open space between three girders without entering the play lane',()=>{
 const model=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.interstate));
 const byId=new Map(model.vertices.map(v=>[v.id,v.position]));
 const girders=model.faces.filter(f=>f.material==='steelOverpass');
 assert.equal(girders.length,288,'three separate flange and web pairs plus two cross-braces per span');
 const points=f=>f.vertices.map(i=>byId.get(i));
 const longFaces=girders.map(points).filter(v=>Math.max(...v.map(p=>p[0]))-Math.min(...v.map(p=>p[0]))>.5);
 assert.equal(longFaces.length,144);
 for(const gap of [-.5964,-.5572])assert.ok(longFaces.every(v=>v.every(p=>p[2]<gap)||v.every(p=>p[2]>gap)));
 assert.ok(girders.every(f=>f.vertices.every(i=>byId.get(i)[2]<-.525)));
 assert.ok(!environmentSceneryModel(ENVIRONMENT_SCENERY.destroyedCity).materials.some(m=>m.id==='steelOverpass'));
});

test('rooftop mechanical equipment remains behind the actor with a rounded, stepped silhouette',()=>{
 const model=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.rooftopSkyline));
 const byId=new Map(model.vertices.map(v=>[v.id,v.position]));
 const faces=model.faces.filter(f=>f.material==='steelRooftopDuct');
 const points=faces.flatMap(f=>f.vertices.map(i=>byId.get(i)));
 assert.ok(faces.length>=500,'louvers, the exhaust elbow and two vertical stacks');
 assert.ok(points.every(p=>p[2]<-.12),'keep mechanical equipment in the background');
 const elbow=points.filter(([x,y])=>x>2.83&&x<3.82&&y>.45);
 assert.ok(Math.max(...elbow.map(p=>p[1]))>1.1);
 assert.ok(Math.max(...elbow.map(p=>p[2]))-Math.min(...elbow.map(p=>p[2]))>.03,'bend has depth');
 assert.ok(!environmentSceneryModel(ENVIRONMENT_SCENERY.interstate).materials.some(m=>m.id==='steelRooftopDuct'));
});

test('Tundra wind apron has a continuous grounded toe behind the playing lane',()=>{
 const m=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.tundra));
 const v=new Map(m.vertices.map(x=>[x.id,x.position]));
 const apron=m.faces.filter(f=>f.material==='linenSnowWindApron');
 assert.equal(apron.length,640);
 const p=apron.flatMap(f=>f.vertices.map(id=>v.get(id)));
 const toe=p.filter(a=>Math.abs(a[1]+.12)<1e-5);
 const x=new Set(toe.map(a=>a[0]));
 assert.equal(x.size,65);assert.equal(Math.min(...x),-8);assert.equal(Math.max(...x),8);
 assert.ok(p.every(a=>a[2]<-.09));
 assert.ok(Math.max(...p.map(a=>a[1]))>.46);
 assert.ok(!environmentSceneryModel(ENVIRONMENT_SCENERY.iceCave).materials.some(q=>q.id==='linenSnowWindApron'));
});

test('destroyed city storefront stays human scale and set back from the walkway',()=>{
 const model=validateModelDocument(environmentSceneryModel(ENVIRONMENT_SCENERY.destroyedCity));
 const points=new Map(model.vertices.map(v=>[v.id,v.position]));
 const trim=model.faces.filter(f=>['paintCityCanopy','concreteCityBrick'].includes(f.material));
 assert.ok(trim.length>40&&trim.length<100);
 const p=trim.flatMap(f=>f.vertices.map(v=>points.get(v)));
 assert.ok(p.every(([x,y,z])=>x>-2&&x<1.6&&y>=-.02&&y<.85&&z<-.34));
 assert.ok(Math.max(...p.map(v=>v[2]))-Math.min(...p.map(v=>v[2]))>.075);
 for(const zone of ['iceCave','interstate','rooftopSkyline','tundra']){
  assert.ok(!environmentSceneryModel(ENVIRONMENT_SCENERY[zone]).materials.some(m=>m.id==='paintCityCanopy'));
 }
});
