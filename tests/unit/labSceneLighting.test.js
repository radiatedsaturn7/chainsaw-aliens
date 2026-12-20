import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {LabSceneLighting} from '../../src/model3d/LabSceneLighting.js';
import {LevelTerrain3D,levelTileProfile} from '../../src/model3d/LevelTerrain3D.js';
const world={width:80,height:24,tileSize:32,getTile:(x,y)=>y===21?'#':'.',
 data:{combatTest:{rooms:[
  {id:'dock',minX:0,maxX:1024},
  {id:'ice-cave',minX:1024,maxX:2048}
 ]}}};
const settings={world,tileStyle:'lab-blue',tileDepth:160,background:'#091723',light:.85};
test('lighting fixtures stay world-anchored with a bounded number of local lights',()=>{
 const scene=new T.Scene(), ambient=new T.HemisphereLight(), key=new T.DirectionalLight();
 const lighting=new LabSceneLighting(scene), c={x:260,distance:500};
 lighting.update(c,settings,ambient,key);
 const positions=lighting.fixtures.map(x=>x.group.position.x);
 assert.ok(lighting.fixtures.some(x=>x.group.visible));
 assert.ok(lighting.bounces.some(x=>x.intensity>0));assert.equal(lighting.bounces.length,2);
 assert.ok(scene.fog.near>c.distance);
 lighting.update({...c,x:320},settings,ambient,key);
 assert.deepEqual(lighting.fixtures.map(x=>x.group.position.x),positions);
 lighting.update({...c,x:1650},settings,ambient,key);
 assert.equal(ambient.color.getHex(),0xa3d9ff);
 assert.ok(lighting.fixtures.every(({group})=>!group.visible||group.position.x<1024||group.position.x>=2048));
 lighting.update(c,{...settings,tileStyle:'artwork'},ambient,key);
 assert.equal(scene.fog,null);
 assert.ok(lighting.bounces.every(x=>!x.intensity));
 lighting.dispose();assert.equal(scene.children.length,0);
});
test('worn material and trim keep the original ramp collision profile',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 terrain.update(world,{x:32,y:560,width:420,height:200},settings);
 const map=terrain.panel.map;
 assert.equal(map.image.width,128);
 assert.ok(new Set(map.image.data).size>18);
 assert.ok([...terrain.entries.values()].some(x=>x.children.length>=4));
 assert.deepEqual(levelTileProfile('^'),[[0,-32],[32,-32],[32,0]]);
 assert.deepEqual(levelTileProfile('v'),[[0,0],[0,-32],[32,-32]]);
 terrain.dispose();assert.equal(scene.children.length,0);
});

test('cliff slices share edges without extending into the 4-tile door aperture',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const cave={...world,getTile:(x,y)=>y===21||x===4&&y<17?'#':'.',data:{combatTest:{rooms:[{id:'ice-cave',minX:128,maxX:2048}]}}};
 terrain.update(cave,{x:60,y:250,width:500,height:470},{...settings,world:cave});
 const get=y=>terrain.geometries.get('expedition-cliff:32:160:'+y)?.attributes.position;
 const low=get(14),high=get(15);
 assert.ok(low&&high);assert.equal(get(16),undefined);
 for(let i=0;i<6;i++){
  assert.equal(low.getX(18+i),high.getX(i));
  assert.equal(low.getZ(18+i),high.getZ(i));
  assert.equal(14*32-low.getY(18+i),15*32-high.getY(i));
 }
 terrain.dispose();
});
test('default outdoor sky gets varied haze without replacing an authored background',()=>{
 const s=new T.Scene(),l=new LabSceneLighting(s),ambient=new T.HemisphereLight(),key=new T.DirectionalLight();
 const w={...world,data:{combatTest:{rooms:[{id:'tundra',minX:0,maxX:1000}]}}};
 const c={x:400,y:400,distance:600};
 const conf={...settings,world:w,background:'#091723'};
 l.update(c,conf,ambient,key);
 assert(s.background.isDataTexture);assert(new Set(s.background.image.data).size>20);
 const sky=s.background;l.update(c,conf,ambient,key);assert.equal(s.background,sky);
 l.update(c,{...conf,background:'#802a5f'},ambient,key);
 assert(s.background.isColor);assert.equal(s.background.getHexString(),'802a5f');
 l.dispose();
});
