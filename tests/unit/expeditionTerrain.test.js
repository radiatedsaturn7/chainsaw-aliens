import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import World from '../../src/world/World.js';
import {addAnimationLabRooms} from '../../src/model3d/AnimationLabRooms.js';
import {LevelTerrain3D} from '../../src/model3d/LevelTerrain3D.js';

test('expedition terrain uses room-specific materials and keeps cliff geometry above the door',()=>{
 const level=addAnimationLabRooms({width:160,height:24,tileSize:32,
 tiles:Array.from({length:24},(_,y)=>y===0||y>=21?'#'.repeat(160):'#'+'.'.repeat(158)+'#'),
 decals:[],regions:[],combatTest:{}});
 const w=new World();w.applyData(level);const saved=[...w.tiles],terrain=new LevelTerrain3D(new T.Scene());
 const colors=new Set();
 for(const room of w.data.combatTest.rooms.filter(r=>terrain.biomes.has(r.id))){
  terrain.update(w,{x:room.minX-32,y:32,width:96,height:700},{tileStyle:'lab-blue',tileDepth:160});
  const x=room.minX/32;
  const floor=[...terrain.entries].find(([k])=>k.startsWith(x+':21:'))?.[1];
  assert(floor);assert.equal(floor.children[1].material,terrain.biomes.get(room.id)[1]);
  assert(floor.children[1].material.map?.isDataTexture);
  colors.add(floor.children[0].material.color.getHex());
  const crags=[...terrain.entries].filter(([k])=>k.startsWith(x+':')).flatMap(([,g])=>g.children.filter(c=>c.userData.expeditionCliff===true));
  assert.equal(crags.length>0,['ice-cave','tundra'].includes(room.id));
  for(const crag of crags){
   crag.updateWorldMatrix(true,false);const b=new T.Box3().setFromObject(crag);
   assert(b.min.y>=-17*32,'cliff must not occlude entrance');assert(crag.material.map?.isDataTexture);assert(crag.geometry.attributes.uv);
  }
  // Adjacent slices share exact contour endpoints, not separate beads.
  for(let i=1;i<crags.length;i++){
   const a=crags[i-1],b=crags[i],pa=a.geometry.attributes.position,pb=b.geometry.attributes.position;
   for(let j=0;j<6;j++)assert(Math.abs(pa.getX(pa.count-6+j)-pb.getX(j))<1e-4);
  }
  for(let y=17;y<21;y++)assert.equal(w.getTile(x,y),'.');
 }
 assert.equal(colors.size,5);assert.deepEqual(w.tiles,saved);terrain.dispose();
});
