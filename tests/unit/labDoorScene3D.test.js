import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {LevelScene3D} from '../../src/model3d/LevelScene3D.js';
import {LevelTerrain3D} from '../../src/model3d/LevelTerrain3D.js';
import {LabDoorScene3D} from '../../src/model3d/LabDoorScene3D.js';
import {getEditorMenuSection} from '../../src/ui/shared/editorMenuSpec.js';

test('native scene uses one tile-aligned 3D door and slides full-size leaves into wall pockets',()=>{
 const result=new LevelScene3D(), calls=[];
 result.scene=new T.Scene();result.terrain=new LevelTerrain3D(result.scene);
 result.labDoorScene=new LabDoorScene3D(result.scene);
 result.ambient=new T.HemisphereLight();
 result.key=new T.DirectionalLight();
 result.renderer={setSize(){},render(scene,camera){scene.updateMatrixWorld(true);calls.push(camera.type);},domElement:{},dispose(){}};
 const door={id:'cave',x:4,y:17,h:4,progress:0,accent:'#637ace'};
 const world={tileSize:32,width:20,height:24,labDoors:[door],getTile:(x,y)=>y>=21||x===4&&y<17?'#':'.'};
 const settings={world,tileStyle:'lab-blue',tileDepth:160,light:1,perspective:true,background:'#0b1421'};
 const view={x:0,y:425,width:500,height:340}, ctx={drawImage(){}};
 result.draw(ctx,view,settings,[]);
 const e=result.labDoorScene.entries.get('cave');assert.ok(ctx.labDoors3D);
 assert.deepEqual(e.group.position.toArray(),[144,-544,0]);
 assert.equal(e.meshes[0].geometry.parameters.depth,160);
 assert.deepEqual(e.leaves.map(l=>l.position.y),[0,-128]);
 door.progress=.5;result.draw(ctx,view,settings,[]);
 assert.deepEqual(e.leaves.map(l=>l.position.y),[32,-160]);
 assert.ok(e.leaves.every(l=>l.visible&&l.scale.y===1&&l.position.z===68));
 door.progress=1;door.accent='#af7731';result.draw(ctx,view,{...settings,perspective:false},[]);
 assert.ok(e.leaves.every(l=>!l.visible));assert.equal(e.accent.color.getHexString(),'af7731');
 result.draw(ctx,view,{...settings,showDoors:false},[]);
 assert.equal(ctx.labDoors3D,false);assert.equal(result.labDoorScene.entries.size,0);
 assert.deepEqual(calls,['PerspectiveCamera','PerspectiveCamera','OrthographicCamera','PerspectiveCamera']);
 result.dispose();assert.equal(result.labDoorScene,null);
});

test('shared Graphics catalog advertises the scoped expedition door settings ID',()=>{
 const section=getEditorMenuSection('level','graphics');
 assert.match(JSON.stringify(section),/"graphics-expedition-doors"/);
});
