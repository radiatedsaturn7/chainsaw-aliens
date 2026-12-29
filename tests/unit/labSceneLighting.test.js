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

test('industrial ceiling bays and downlights stay attached to the level and clear of the player plane',()=>{
 const scene=new T.Scene(),lighting=new LabSceneLighting(scene),ambient=new T.HemisphereLight(),key=new T.DirectionalLight();
 const w={...world,data:{combatTest:{rooms:[
  {id:'dock',minX:0,maxX:1024,floorY:21*32},
  {id:'ice-cave',minX:1024,maxX:2048,floorY:21*32}
 ]}}};
 const snapshot=JSON.stringify(w.data),c={x:432,y:445,width:800,distance:800};
 const config={...settings,world:w};
 lighting.update(c,config,ambient,key);
 const visible=()=>lighting.ceilings.bays.filter(b=>b.group.visible);
 const positions=()=>visible().map(b=>b.group.position.x).sort((a,b)=>a-b);
 const initial=positions();
 assert(initial.length>0&&initial.length<=7);
 const spot=lighting.downlights[0];
 assert(spot.isSpotLight&&spot.intensity>0);
 const spotPosition=spot.position.toArray();
 assert.equal(key.target.position.x,c.x);
 assert(visible().every(b=>b.group.position.z<0&&b.group.position.y>-320));
 lighting.update({...c,x:442},config,ambient,key);
 assert.deepEqual(positions(),initial);
 assert.deepEqual(spot.position.toArray(),spotPosition);
 assert.equal(key.target.position.x,442);
 lighting.update({...c,x:1850},config,ambient,key);
 assert.equal(visible().length,0);
 assert(lighting.downlights.every(l=>l.intensity===0));
 assert.equal(key.target.position.lengthSq(),0);
 lighting.update(c,{...config,tileStyle:'artwork'},ambient,key);
 assert.equal(lighting.root.visible,false);
 assert(lighting.downlights.every(l=>l.intensity===0));
 assert.equal(JSON.stringify(w.data),snapshot);
 lighting.dispose();
 assert.equal(scene.children.length,0);
});

test('grated deck is restricted to stock reactor and dock flat floors',()=>{
 const scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const w={...world,getTile:(x,y)=>y===21?(x===5?'^':'#'):'.'};
 terrain.update(w,{x:0,y:520,width:1360,height:210},{...settings,world:w});
 const deck=(x,tile)=>[...terrain.entries].find(([k])=>k.startsWith(x+':21:'+tile+':'))?.[1];
 assert(deck(4,'#').children.some(x=>x.material===terrain.serviceDeck));
 assert(deck(5,'^').children.filter(x=>x.material===terrain.serviceDeck).every(x=>x.userData.labRampTread));
 assert(deck(33,'#').children.every(x=>x.material!==terrain.serviceDeck));
 const map=terrain.serviceDeck.map;
 assert.equal(map.image.width,64);
 assert(new Set(map.image.data).size>55);
 terrain.dispose();
 assert.equal(scene.children.length,0);
});

test('incline tread and leading edge follow both ramp profiles without changing tiles',()=>{
 const s=new T.Scene(), terrain=new LevelTerrain3D(s);
 const w={...world,getTile:(x,y)=>y===21?(['#','^','v'][x]??'#'):'.'};
 terrain.update(w,{x:0,y:600,width:256,height:120},{...settings,world:w});
 for(const [x,tile,sign] of [[1,'^',1],[2,'v',-1]]){
  const group=[...terrain.entries].find(([k])=>k.startsWith(x+':21:'+tile+':'))[1];
  const tread=group.children.find(c=>c.userData.labRampTread),edge=group.children.find(c=>c.userData.labRampEdge);
  assert.equal(tread.rotation.z,sign*Math.PI/4);
  assert.equal(edge.rotation.z,tread.rotation.z);
  assert.equal(tread.position.y,-16+.91);
  assert(edge.position.z>settings.tileDepth/2);
  assert.equal(w.getTile(x,21),tile);
 }
 terrain.dispose();
});

test('ice bounce is low, fixed in world coordinates, fades out and reuses the industrial pool',()=>{
 const scene=new T.Scene(),ambient=new T.HemisphereLight(),key=new T.DirectionalLight(),l=new LabSceneLighting(scene);
 const read=x=>{l.update({x,distance:600},settings,ambient,key);return l.bounces.filter(p=>p.intensity>0).map(p=>({position:p.position.toArray(),intensity:p.intensity,distance:p.distance}));};
 const yard=read(768),entrance=read(1024),faint=read(1032),full=read(1250),next=read(1305);
 assert.equal(l.bounces.length,2);
 assert(yard.every(p=>p.distance===330));
 assert.deepEqual(entrance,[]);
 assert.equal(faint.length,1);
 assert(faint[0].intensity<full[0].intensity/10);
 assert.deepEqual(full[0].position,next[0].position);
 assert.deepEqual(full[0].position.slice(0,2),[1280,-616]);
 assert(Math.abs(full[0].position[2]-76.8)<1e-8);
 assert.equal(full[0].distance,256);
 assert(read(1440).length===2);
 assert.deepEqual(read(768),yard);
 l.dispose();
});

test('rooftop work light stays in world coordinates and leaves adjoining biomes unchanged',()=>{
 const scene=new T.Scene(),ambient=new T.HemisphereLight(),key=new T.DirectionalLight(),l=new LabSceneLighting(scene);
 const w={...world,data:{combatTest:{rooms:[
  {id:'interstate',minX:0,maxX:2048,floorY:672},{id:'rooftop-skyline',minX:2048,maxX:4096,floorY:672},
  {id:'tundra',minX:4096,maxX:6144,floorY:672}
 ]}}};
 const conf={...settings,world:w};
 const read=x=>{l.update({x,distance:600},conf,ambient,key);return l.bounces.filter(p=>p.intensity>0).map(p=>({position:p.position.toArray(),intensity:p.intensity,distance:p.distance}));};
 assert.equal(l.bounces.length,2);assert.deepEqual(read(2047),[]);assert.deepEqual(read(2048),[]);
 const at=2048+2048*.32, first=read(at), next=read(at+20);
 assert.equal(first.length,1);assert.equal(first[0].distance,320);
 assert.deepEqual(first[0].position,next[0].position);
 assert(first[0].intensity>read(at+300)[0].intensity);
 assert.deepEqual(read(4095),[]);assert.deepEqual(read(4096),[]);
 l.dispose();
});
