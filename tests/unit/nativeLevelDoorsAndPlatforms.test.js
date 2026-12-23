import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {LevelTerrain3D} from '../../src/model3d/LevelTerrain3D.js';
import {LabDoorScene3D} from '../../src/model3d/LabDoorScene3D.js';

test('one-way tiles use thin grated geometry aligned to collision top',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const tiles=['=','s','#','.'];
 const world={tileSize:32,width:4,height:1,getTile:(x,y)=>y===0?(tiles[x]||'.'):'.'};
 terrain.update(world,{x:0,y:0,width:128,height:32},{tileStyle:'lab-blue',tileDepth:160});
 const entries=[...terrain.entries.values()];
 assert.equal(entries.length,3);
 for(const e of entries.slice(0,2)){
  const deck=e.children.find(m=>m.userData.oneWayDeck);assert.ok(deck);
  const bounds=new T.Box3().setFromObject(e);
  assert.ok(bounds.max.y<=1e-6,'top cannot rise above one-way collision');
  assert.ok(bounds.min.y>-14,'deck should not appear as solid tile');
  assert.ok(bounds.max.z-bounds.min.z>50,'deck has visible 3D depth');
 }
 terrain.dispose();assert.equal(scene.children.length,0);
});
test('native vertical and horizontal D clusters animate locked and open leaves with real depth',()=>{
 const scene=new T.Scene(),doors=new LabDoorScene3D(scene);
 const vertical={key:'v',minX:4,minY:2,width:1,height:4,horizontal:false,locked:true,open:0};
 const horizontal={key:'h',minX:8,minY:1,width:4,height:1,horizontal:true,locked:false,open:.5};
 const world={tileSize:32,labDoors:[]},view={x:0,width:500},settings={tileDepth:160,nativeDoors:[vertical,horizontal]};
 doors.update(world,view,settings);
 const v=doors.entries.get('native:v'),h=doors.entries.get('native:h');assert.ok(v&&h);
 assert.equal(v.group.position.x,144);
 assert.equal(v.accent.color.getHexString(),'f04b49');
 assert.ok(v.leaves.every(l=>l.visible));
 assert.equal(h.group.rotation.z,Math.PI/2);
 const leaf=h.leaves[0];assert.equal(leaf.position.y,32);
 assert.ok(new T.Box3().setFromObject(v.leaves[0]).getSize(new T.Vector3()).z>100);
 vertical.locked=false;vertical.open=1;doors.update(world,view,settings);
 assert.ok(v.leaves.every(l=>!l.visible));
 assert.equal(v.accent.color.getHexString(),'79eaff');
 doors.update(world,view,{...settings,nativeDoors:[]});assert.equal(doors.entries.size,0);
 doors.dispose();
});
