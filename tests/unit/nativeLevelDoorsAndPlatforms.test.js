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
 assert.ok(v.clippingPlanes.every(p=>p.distanceToPoint(new T.Vector3(144,-128,0))>=0));
 assert.ok(v.clippingPlanes.some(p=>p.distanceToPoint(new T.Vector3(144,-55,0))<0));
 assert.ok(v.clippingPlanes.some(p=>p.distanceToPoint(new T.Vector3(144,-200,0))<0));
 assert.ok(h.clippingPlanes.every(p=>p.distanceToPoint(new T.Vector3(320,-48,0))>=0));
 assert.ok(h.clippingPlanes.some(p=>p.distanceToPoint(new T.Vector3(240,-48,0))<0));
 assert.ok(h.clippingPlanes.some(p=>p.distanceToPoint(new T.Vector3(400,-48,0))<0));
 assert.equal(v.leaves[0].children[0].material.clippingPlanes,v.clippingPlanes);
 assert.equal(v.group.children[0].material.clippingPlanes,null);

 vertical.locked=false;vertical.open=1;doors.update(world,view,settings);
 assert.ok(v.leaves.every(l=>!l.visible));
 assert.equal(v.accent.color.getHexString(),'79eaff');
 doors.update(world,view,{...settings,nativeDoors:[]});assert.equal(doors.entries.size,0);
 doors.dispose();
});
test('switch shutters have textured full-depth plates and disappear when the native U tile clears',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const tiles=['U','U','.'];const world={tileSize:32,width:1,height:3,getTile:(x,y)=>x===0?tiles[y]||'.':'.'};
 const view={x:0,y:0,width:32,height:96},settings={tileStyle:'lab-blue',tileDepth:160};
 terrain.update(world,view,settings);assert.equal(terrain.entries.size,2);
 for(const entry of terrain.entries.values()){
  assert.equal(entry.userData.heavyShutter,true);
  assert.equal(entry.children.filter(m=>m.userData.shutterPlate).length,2);
  assert.ok(entry.children.some(m=>m.userData.shutterWarning&&m.material.emissiveIntensity>0));
  const b=new T.Box3().setFromObject(entry);assert.ok(b.max.z-b.min.z>125);assert.ok(b.max.x-b.min.x<=32.1);
 }
 tiles[0]=tiles[1]='.';terrain.update(world,view,settings);assert.equal(terrain.entries.size,0);
 tiles[0]='U';terrain.update(world,view,{...settings,tileStyle:'classic'});assert.equal(terrain.entries.size,0);assert.equal(terrain.group.visible,false);
 terrain.dispose();
});
test('meltable ice is textured crystalline full-depth native geometry with continuous shared edges',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const tiles=['N','N','.'];const world={tileSize:32,width:1,height:3,getTile:(x,y)=>x===0?tiles[y]||'.':'.'};
 const view={x:0,y:0,width:32,height:96},settings={tileStyle:'lab-blue',tileDepth:160};
 terrain.update(world,view,settings);assert.equal(terrain.entries.size,2);
 const [a,b]=terrain.entries.values();
 for(const e of [a,b]){
  assert.equal(e.userData.iceObstruction,true);assert.ok(e.children.filter(m=>m.userData.iceCrystalFace).every(m=>m.material.map&&m.geometry.attributes.position.count===25));assert.equal(e.children.filter(m=>m.userData.iceCrystalFace).length,2);
  const bounds=new T.Box3().setFromObject(e);assert.ok(bounds.max.z-bounds.min.z>140);assert.ok(bounds.max.x-bounds.min.x<=32.01);
 }
 const first=a.children.find(m=>m.userData.iceCrystalFace),second=b.children.find(m=>m.userData.iceCrystalFace);
 for(let i=0;i<=4;i++)assert.ok(Math.abs(first.geometry.attributes.position.getZ(20+i)-second.geometry.attributes.position.getZ(i))<1e-5);
 tiles[0]=tiles[1]='.';terrain.update(world,view,settings);assert.equal(terrain.entries.size,0);
 tiles[0]='N';terrain.update(world,view,{...settings,tileStyle:'classic'});assert.equal(terrain.entries.size,0);assert.equal(terrain.group.visible,false);terrain.dispose();
});
test('native lab-blue water and acid have textured depth and only exposed surfaces get a meniscus',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const cells=[['A','~'],['A','~']];const w={tileSize:32,width:2,height:2,getTile:(x,y)=>cells[y]?.[x]??'.'};
 const view={x:0,y:0,width:64,height:64},settings={tileStyle:'lab-blue',tileDepth:160};
 terrain.update(w,view,settings);assert.equal(terrain.entries.size,4);
 const groups=[...terrain.entries.values()];assert.equal(groups.filter(g=>g.children.some(m=>m.userData.fluidSurface)).length,2);
 for(const g of groups){assert.ok(['A','~'].includes(g.userData.nativeFluid));assert.ok(g.children.every(m=>m.material.map&&m.material.transparent));const b=new T.Box3().setFromObject(g);assert.ok(b.max.z-b.min.z>150);assert.ok(b.max.y<=g.position.y+1e-5);}
 terrain.update(w,view,{...settings,tileStyle:'classic'});assert.equal(terrain.entries.size,0);terrain.dispose();
});
test('adjacent acid cells share a continuous surface without interior transparent walls',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const w={tileSize:32,width:3,height:1,getTile:(x,y)=>y===0&&x>=0&&x<3?'A':'.'};
 terrain.update(w,{x:0,y:0,width:96,height:32},{tileStyle:'lab-blue',tileDepth:160});
 const bodies=[...terrain.entries.values()].map(g=>g.children.find(x=>x.userData.fluidOuterBody));
 assert.equal(bodies.length,3);assert.ok(bodies[1].geometry.index.count<bodies[0].geometry.index.count);assert.equal(bodies[0].geometry.index.count,bodies[2].geometry.index.count);
 terrain.dispose();
});
