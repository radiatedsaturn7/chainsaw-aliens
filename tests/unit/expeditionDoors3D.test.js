import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {LabDoorScene3D} from '../../src/model3d/LabDoorScene3D.js';
import Editor from '../../src/ui/LevelEditorCore.js';
import {getEditorMenuSection} from '../../src/ui/shared/editorMenuSpec.js';

test('doors share terrain alignment and translate unchanged leaves into the wall and ground',()=>{
 const scene=new T.Scene(), renderer=new LabDoorScene3D(scene);
 const d={id:'ice-cave',x:10,y:17,h:4,progress:0,accent:'#88ddff'};
 const world={tileSize:32,labDoors:[d]}, view={x:200,y:0,width:600,height:800},settings={tileDepth:160};
 renderer.update(world,view,settings);
 const e=renderer.entries.get(d.id);
 assert.deepEqual(e.group.position.toArray(),[336,-544,0]);
 assert.equal(e.depth,160);assert.equal(e.accent.color.getHexString(),'88ddff');
 const leaf=e.leaves.map(l=>({y:l.position.y,scale:l.scale.toArray(),z:l.position.z}));
 assert.deepEqual(leaf.map(l=>l.y),[0,-128]);
 assert(leaf.every(l=>l.z<80));
 d.progress=.5;renderer.update(world,view,settings);
 assert.deepEqual(e.leaves.map(l=>l.position.y),[32,-160]);
 assert.deepEqual(e.leaves.map(l=>l.scale.toArray()),leaf.map(l=>l.scale));
 d.progress=1;renderer.update(world,view,settings);assert(e.leaves.every(l=>!l.visible));
 d.progress=0;d.accent='#cc3311';renderer.update(world,view,settings);
 assert(e.leaves.every(l=>l.visible));assert.equal(e.accent.color.getHexString(),'cc3311');
 renderer.update(world,view,{...settings,showDoors:false});assert.equal(renderer.entries.size,0);
 assert.equal(scene.children.length,0);renderer.dispose();
});
test('shared Graphics menu and actual editor expose door overrides only for levels with doors',()=>{
 let called=0;
 const e={game:{world:{regions:[{labDoor:{}}]}},getSelectedDecal:()=>null,editExpeditionDoor:()=>called++};
 const menu=Editor.prototype.getScene3DMenuItems.call(e);
 const doors=menu.find(x=>x.id==='graphics-expedition-doors');
 assert.equal(doors.label,'Expedition Doors');doors.onClick();assert.equal(called,1);
 assert(getEditorMenuSection('level','graphics').actions.includes(doors.id));
 e.game.world.regions=[];
 assert(!Editor.prototype.getScene3DMenuItems.call(e).some(x=>x.id===doors.id));
});
