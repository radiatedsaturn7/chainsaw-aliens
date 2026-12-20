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
