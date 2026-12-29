import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import World from '../../src/world/World.js';
import {buildFrozenRoomPresentation} from '../../src/game/FrozenCoreRoomPresentation.js';
import {FrozenCoreRoomAtmosphere,frozenArtStyle,frozenRoomProfile,frozenSkyPixels,ROOM_ART_PALETTES} from '../../src/model3d/FrozenCoreRoomArt.js';
import {LevelTerrain3D,frozenIceShelfGeometry} from '../../src/model3d/LevelTerrain3D.js';
const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);
const p=buildFrozenRoomPresentation(world),size=world.tileSize,roomAt=(x,y)=>({...p,id:p.groupAt(x,y)});
test('all native presentation groups have authored purpose attribution, not the previous uniform background',()=>{
 const styles=new Set();
 for(const r of p.rooms.values()){
  const profile=frozenRoomProfile(world,{...p,id:r.id},{x:0,y:0});
  assert.ok(profile?.name,'unclassified room '+r.id);
  assert.ok(ROOM_ART_PALETTES[profile.style]);
  styles.add(profile.style);
  assert.equal(frozenRoomProfile(world,{...p,id:r.id},{x:world.width*size,y:world.height*size}),profile,'camera movement cannot change the current atmosphere');
 }
 assert.ok(styles.size>=14,'expect distinct purpose palettes across all biomes');
});
test('outdoor skyboxes are explicit; underground same-biome rooms remain enclosed',()=>{
 for(const name of ['High-Rise Radio Tower','East Lookout','Frozen Wasteland','Abandoned Interstate','Frozen Dune Sea','Ice Arch Basin']){
  assert.ok(ROOM_ART_PALETTES[frozenArtStyle(name)].sky,name);
 }
 for(const name of ['Ice Caves','Blue Ice Crevasse','Whiteout Shelter','Subglacial Sea — Black Ice Sea','Snowbound Gas Station','Snowbound Transit — Buried Bus Depot','Research Labs — Research Ward']){
  assert.equal(ROOM_ART_PALETTES[frozenArtStyle(name)].sky,undefined,name);
 }
 const scene=new T.Scene(),a=new T.HemisphereLight(),k=new T.DirectionalLight(),art=new FrozenCoreRoomAtmosphere();
 const center={x:175*size,y:25*size};
 let style=art.apply(scene,center,{world,isolatedRoom:roomAt(175,25)},a,k);
 assert.ok(ROOM_ART_PALETTES[style].sky);assert.equal(scene.background.isTexture,true);
 style=art.apply(scene,center,{world,isolatedRoom:roomAt(119,25)},a,k);
 assert.equal(ROOM_ART_PALETTES[style].sky,undefined);assert.equal(scene.background.isColor,true);assert.equal(art.wall.visible,true);
 style=art.apply(scene,center,{world,isolatedRoom:roomAt(175,25)},a,k);assert.equal(art.wall.visible,false);
 art.dispose();
});
test('four sky atmospheres are opaque nonuniform textures, and not identical to each other',()=>{
 const textures=['high','storm','white','dune'].map(s=>frozenSkyPixels(s,24,16));
 for(const t of textures){assert.equal(t.length,24*16*4);assert.ok(t[0]>t.at(-4),'horizon brighter than zenith');assert.ok(t.every((v,i)=>i%4!==3||v===255));}
 assert.notDeepEqual(textures[0],textures[1]);assert.notDeepEqual(textures[2],textures[3]);
});
test('foreground colliders retain exact ownership and retain default visible geometry if native model is absent',()=>{
 const props=level.frozenCoreCampaign.foregroundProps??[];
 assert.ok(props.length>0);
 for(const d of props){
  const x=Math.round(d.x/size),y=Math.round(d.y/size),cx=Math.floor((d.x+d.w*.5)/size);
  assert.equal(world.getTile(x,y),'#');
  assert.equal(p.placement(d).owner,p.groupAt(cx,y-1));
  assert.equal(p.placement(d).placement,d);
 }
 const d=props[0],x=Math.round(d.x/size),y=Math.round(d.y/size);
 const room=roomAt(x,y-1),scene=new T.Scene(),terrain=new LevelTerrain3D(scene);
 const view={x:d.x-96,y:d.y-128,width:256,height:256};
 const settings={world,tileDepth:160,tileStyle:'lab-blue',isolatedRoom:room};
 terrain.update(world,view,settings);
 const cell=k=>k.startsWith(x+':'+y+':#');
 assert.ok([...terrain.entries.keys()].some(cell));
 terrain.update(world,view,{...settings,propFootprints:new Set([x+':'+y])});
 assert.ok(![...terrain.entries.keys()].some(cell));
 terrain.update(world,view,settings);
 assert.ok([...terrain.entries.keys()].some(cell),'missing native mesh restores solid obstacle');
 terrain.dispose();
});
test('indoor diagonal ramps gain four physical-looking tread nosings and rear rail without modifying any tiles',()=>{
 let example=null;
 for(const r of level.regions){
  const style=frozenArtStyle(r.name);if(/core discard chamber/i.test(r.name)||!['office','archive','industrial','thermal','freight','power'].includes(style))continue;
  const [x,y,w,h]=r.rect;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(['^','v'].includes(world.getTile(xx,yy))){example=[xx,yy];break;}
  if(example)break;
 }
 assert.ok(example);const [x,y]=example,tile=world.getTile(x,y),terrain=new LevelTerrain3D(new T.Scene());
 terrain.update(world,{x:(x-2)*size,y:(y-2)*size,width:size*5,height:size*5},{tileStyle:'lab-blue',tileDepth:160});
 const entry=[...terrain.entries].find(([key])=>key.startsWith(x+':'+y+':'+tile+':'))?.[1];
 assert.ok(entry);
 assert.equal(entry.children.filter(o=>o.userData.frozenStairNosing).length,4);
 assert.ok(entry.children.some(o=>o.userData.frozenStairRail));
 assert.equal(world.getTile(x,y),tile);
 terrain.dispose();
});

test('native shaft and concourse profiles do not inherit unrelated one-way-connected exterior or submerged regions',()=>{
 const native=(x,y)=>({...roomAt(x,y),nativeId:world.roomAtTile(x,y)});
 const tower=frozenRoomProfile(world,native(33,42),{x:33*size,y:42*size});
 const roof=frozenRoomProfile(world,native(52,25),{x:52*size,y:25*size});
 const snowshaft=frozenRoomProfile(world,native(145,42),{x:145*size,y:42*size});
 const concourse=frozenRoomProfile(world,native(357,25),{x:357*size,y:25*size});
 assert.equal(tower.name,'Tower Service Shaft');assert.equal(ROOM_ART_PALETTES[tower.style].sky,undefined);
 assert.equal(roof.name,'High-Rise Radio Tower');assert.ok(ROOM_ART_PALETTES[roof.style].sky);
 assert.equal(snowshaft.name,'Snowfield Maintenance Shaft');assert.equal(ROOM_ART_PALETTES[snowshaft.style].sky,undefined);
 assert.equal(concourse.name,'Freight Concourse');assert.equal(concourse.style,'freight');
 assert.equal(frozenArtStyle('Service Elevation'),'freight');
 assert.equal(frozenArtStyle('Tarred Ice Chimney'),'cavern');
 assert.equal(frozenArtStyle('Snowed-in Transfer Hall'),'rail');
});

test('subglacial named formations choose distinct material families rather than the biome prefix',()=>{
 assert.equal(frozenArtStyle('Subglacial Sea — Ice Cathedral'),'mineral');
 assert.equal(frozenArtStyle('Subglacial Sea — Mineral Spring'),'mineral');
 assert.equal(frozenArtStyle('Subglacial Sea — Split Strata'),'mineral');
 assert.equal(frozenArtStyle('Subglacial Sea — Crevasse Spine'),'cavern');
 assert.equal(frozenArtStyle('Subglacial Sea — Black Ice Sea'),'water');
});
test('native ice-cave platform is a thin textured shelf, exact level top and shared-edge underside',()=>{
 const size=32,a=frozenIceShelfGeometry(5,7,size,90),b=frozenIceShelfGeometry(6,7,size,90);
 const edge=(g,x)=>{const p=g.attributes.position,ys=[];for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<1e-4)ys.push(p.getY(i));return Math.min(...ys);};
 assert.ok(Math.abs(edge(a,size)-edge(b,0))<1e-5);
 a.computeBoundingBox();assert.equal(a.boundingBox.max.y,0);assert.ok(a.boundingBox.min.y<0&&a.boundingBox.min.y> -size*.3);
 a.dispose();b.dispose();
 let example=null;
 for(const r of level.frozenCoreCampaign.rooms){
  if(r.id!=='ice-cave'||!/ice depths|glacial fault|subglacial sea/i.test(r.name||''))continue;
  for(let y=(r.minY??0)/size;y<(r.maxY??r.floorY)/size;y++)for(let x=r.minX/size;x<r.maxX/size;x++)if(world.getTile(x,y)==='='){example=[x,y];break;}
  if(example)break;
 }
 assert.ok(example);const [x,y]=example,terrain=new LevelTerrain3D(new T.Scene());
 terrain.update(world,{x:(x-2)*size,y:(y-2)*size,width:size*5,height:size*5},{tileStyle:'lab-blue',tileDepth:160});
 const entry=[...terrain.entries].find(([key])=>key.startsWith(x+':'+y+':=:'))?.[1];
 assert.ok(entry?.children.some(o=>o.userData.frozenIceShelf));
 assert.ok(entry?.children.some(o=>o.userData.frozenIceShelfCap));
 assert.ok(!entry?.children.some(o=>o.userData.oneWayDeck));
 assert.equal(world.getTile(x,y),'=');assert.equal(world.getTileProperties(x,y).oneWay,true);
 terrain.dispose();
});

test('named glacial transit annexes retain natural floor/shelves while actual transit infrastructure stays rail',()=>{
 for(const name of ['Ice Shelf','Drift Stair','Buried Escarpment','Wind-scoured Bedrock'])assert.equal(frozenArtStyle('Snowbound Transit — '+name),'cavern');
 assert.equal(frozenArtStyle('Snowbound Transit — Frozen Storm Cistern'),'water');
 for(const name of ['Buried Bus Depot','Ice-Walled Terminal','Shattered Platform','Collapsed Track Bed'])assert.equal(frozenArtStyle('Snowbound Transit — '+name),'rail');
});
