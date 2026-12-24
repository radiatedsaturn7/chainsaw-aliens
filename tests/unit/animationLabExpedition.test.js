import test from 'node:test';
import assert from 'node:assert/strict';
import {addAnimationLabRooms} from '../../src/model3d/AnimationLabRooms.js';
import {labDoorSpecs,tickLabDoors,labDoorBlocks} from '../../src/model3d/AnimationLabDoors.js';

const levelFixture=(overrides={})=>({
 width:160,height:24,tileSize:32,
 tiles:Array.from({length:24},(_,y)=>y===0||y>=21?'#'.repeat(160):'#'+'.'.repeat(158)+'#'),
 decals:[],regions:[],combatTest:{doorOverrides:overrides}
});
test('expedition appends five 64-tile stops and keeps the route continuous',()=>{
 const l=addAnimationLabRooms(levelFixture());
 const rooms=l.combatTest.rooms.slice(5);
 assert.deepEqual(rooms.map(r=>r.id),['ice-cave','destroyed-city','interstate','rooftop-skyline','tundra']);
 assert.equal(l.width,608);
 const towerStart=l.combatTest.rooms.find(r=>r.id==='tower').minX/32;
 assert.equal(l.tiles[20].slice(159,towerStart+21),'.'.repeat(towerStart+21-159));
 assert.equal(l.tiles[20].slice(towerStart+21,towerStart+26),'^###v');
 assert.equal(l.tiles[20].slice(towerStart+26,-1),'.'.repeat(l.width-1-(towerStart+26)));
 assert.equal(l.tiles[21].slice(159),'#'.repeat(449));
 for(const room of rooms){
  assert.equal(room.maxX-room.minX,2048);
  const [vista,...extra]=l.decals.filter(p=>p.id.startsWith('lab-expedition-'+room.id));
  assert.equal(extra.length,0);
  assert.equal(vista.id,'lab-expedition-'+room.id);
  assert.equal(vista.x-room.minX,80);
  assert.equal(room.maxX-vista.x-vista.w,80);
  assert.equal(vista.depth,-55);
  assert.equal(vista.y+vista.h,room.floorY);
  assert.equal(l.tiles[18][room.visitX/32],'.');
 }
 assert.equal(addAnimationLabRooms(l).combatTest.rooms.length,10);
});

test('doors open from either side, stay clear under the actor, and close on exit',()=>{
 const l=addAnimationLabRooms(levelFixture({'ice-cave':{accent:'#33ffaa',openSeconds:.5,closeSeconds:1,sensorTiles:6}}));
 const world={tileSize:32,labDoors:labDoorSpecs(JSON.parse(JSON.stringify(l.regions)),32).map(d=>({...d,progress:0}))};
 const d=world.labDoors[0], cx=(d.x+.5)*32, y=(d.y+2)*32;
 assert.deepEqual([d.accent,d.openSeconds,d.closeSeconds,d.sensor],['#33ffaa',.5,1,192]);
 assert.equal(labDoorBlocks(world.labDoors,d.x,d.y),true);
 tickLabDoors(world,{x:cx-130,y},.3);
 assert.equal(labDoorBlocks(world.labDoors,d.x,d.y),true);
 tickLabDoors(world,{x:cx,y},.2);
 assert.equal(labDoorBlocks(world.labDoors,d.x,d.y),false);
 tickLabDoors(world,{x:cx+130,y},1);
 assert.equal(d.progress,1);
 tickLabDoors(world,{x:cx+240,y},1);
 assert.equal(labDoorBlocks(world.labDoors,d.x,d.y),true);
});

test('legacy four-room saves extend without moving rooms or replacing art',()=>{
 const l=addAnimationLabRooms(levelFixture());
 l.width-=320;
 l.tiles=l.tiles.map((row,y)=>row.slice(0,l.width-1)+'#');
 l.combatTest.rooms=l.combatTest.rooms.slice(0,5);
 l.decals=l.decals.filter(d=>!d.id.startsWith('lab-expedition-'));
 l.regions=l.regions.filter(r=>!r.labDoor);
 const saved=JSON.parse(JSON.stringify(l));
 assert.deepEqual(addAnimationLabRooms(l).combatTest.rooms.slice(0,5),saved.combatTest.rooms);
 assert.deepEqual(l.decals.slice(0,saved.decals.length),saved.decals);
 assert.equal(l.width,608);
 assert.equal(l.tiles[20][287],'.');
 assert.equal(addAnimationLabRooms(l).combatTest.rooms.length,10);
});

test('overrides on one saved door do not leak to another door',()=>{
 const l=addAnimationLabRooms(levelFixture({'ice-cave':{normallyOpen:true,accent:'#fefdff',openSeconds:.8}}));
 const [a,b]=labDoorSpecs(JSON.parse(JSON.stringify(l.regions)),32);
 assert.deepEqual([a.normallyOpen,a.accent,a.openSeconds],[true,'#fefdff',.8]);
 assert.deepEqual([b.normallyOpen,b.accent,b.openSeconds],[false,'#ff995c',.32]);
});


test('reopening stock repeated backgrounds joins them without replacing hand-edited placements',()=>{
 const l=addAnimationLabRooms(levelFixture());
 for(const room of l.combatTest.rooms.slice(5)){
  const i=l.decals.findIndex(p=>p.id==='lab-expedition-'+room.id),old=l.decals[i];
  const w=(room.maxX-room.minX)/2,h=w*.60;
  l.decals.splice(i,1,...[0,1].map(k=>({...old,id:old.id+'-'+k,x:room.minX+k*w,y:room.floorY-h,w,h,baseW:w,baseH:h,depth:-140})));
 }
 const customized=l.decals.find(p=>p.id==='lab-expedition-tundra-1');customized.y-=8;
 const originalTiles=[...l.tiles],originalDoors=structuredClone(l.regions);
 addAnimationLabRooms(l);
 assert.equal(l.decals.filter(p=>p.id.startsWith('lab-expedition-')).length,6);
 assert.equal(l.decals.find(p=>p.id===customized.id),customized);
 assert.deepEqual(l.tiles,originalTiles);assert.deepEqual(l.regions,originalDoors);
 const reopened=structuredClone(l);assert.deepEqual(addAnimationLabRooms(l),reopened);
});

test('stock enclosed rooms fill their bay without overwriting adjusted authored placements',()=>{
 const l=addAnimationLabRooms(levelFixture());
 for(const room of l.combatTest.rooms.filter(r=>['dock','office','hospital'].includes(r.id))){
  const p=l.decals.find(p=>p.id==='lab-room-'+room.id+'-'+room.id+'-62');
  assert.equal(p.x,room.minX+31);assert.equal(p.w,962);assert.equal(p.h,620);
  // An exact old generated wall upgrades, but an edited one does not.
  Object.assign(p,{x:room.minX+62,y:room.floorY-560,w:900,h:560,baseW:900,baseH:560});
  if(room.id==='office')p.rotation=2;
 }
 addAnimationLabRooms(l);
 for(const room of l.combatTest.rooms.filter(r=>['dock','office','hospital'].includes(r.id))){
  const p=l.decals.find(p=>p.id==='lab-room-'+room.id+'-'+room.id+'-62');
  assert.equal(p.w,room.id==='office'?900:962);
 }
 const saved=structuredClone(l);assert.deepEqual(addAnimationLabRooms(l),saved);
});

test('stock radio tower yard gains an editable distant backdrop without recreating a deleted placement',()=>{
 const l=addAnimationLabRooms(levelFixture());
 const yard=l.decals.find(p=>p.id==='lab-room-tower-yard');
 assert(yard&&yard.depth< -210&&yard.model.ref.includes('Snowbound service yard'));
 assert(l.combatTest.serviceYardDressed);
 l.decals=l.decals.filter(p=>p.id!==yard.id);addAnimationLabRooms(l);
 assert(!l.decals.some(p=>p.id===yard.id));
 // Existing saved stock labs migrate once, but a hand-shifted radio tower stays untouched.
 delete l.combatTest.serviceYardDressed;const tower=l.decals.find(p=>p.id==='lab-room-tower-tower-220');
 tower.x+=1;addAnimationLabRooms(l);assert(!l.decals.some(p=>p.id===yard.id));
 tower.x-=1;addAnimationLabRooms(l);assert(l.decals.some(p=>p.id===yard.id));
});

test('old floating tower wiring is retired without deleting a customized placement or changing tiles',()=>{
 const level=addAnimationLabRooms(levelFixture());
 const tower=level.combatTest.rooms.find(r=>r.id==='tower'),name='Dark Props — Hanging cables';
 const id='lab-room-tower-cables-830';
 const old={id,name,model:{ref:name},x:tower.minX+830,y:100,w:130,h:220,baseW:130,baseH:220,depth:-90,rotation:0,anchor:'bottom',labTheme:true};
 const tiles=structuredClone(level.tiles),regions=structuredClone(level.regions);
 assert(!level.decals.some(p=>p.id===id));
 level.decals.push(structuredClone(old));addAnimationLabRooms(level);
 assert(!level.decals.some(p=>p.id===id));
 level.decals.push({...old,model:{ref:name,position:[1,0,0]}});
 addAnimationLabRooms(level);assert(level.decals.some(p=>p.id===id));
 assert.deepEqual(level.tiles,tiles);assert.deepEqual(level.regions,regions);
});

test('stock creature gallery is editable scenery only and does not revive removed or customized placements',async()=>{
 const {createCombatTestLevel}=await import('../../src/combat/CombatTestArena.js');
 const {LAB_SCENERY,labSceneryModel}=await import('../../src/model3d/LabSceneryModels.js');
 const level=createCombatTestLevel();
 const modules=level.decals.filter(p=>p.id.startsWith('lab-gallery-'));
 assert.equal(modules.length,12);
 assert.deepEqual([...new Set(modules.map(p=>p.model.ref))],[LAB_SCENERY.containment,LAB_SCENERY.transfer,LAB_SCENERY.maintenance]);
 assert.equal(modules.at(0).x,60*32);
 assert.equal(modules.at(-1).x+modules.at(-1).w,432*32);
 assert(modules.every((p,i)=>p.depth===-150&&p.y+p.h===672&&(!i||p.x===modules[i-1].x+modules[i-1].w)));
 for(const ref of new Set(modules.map(p=>p.model.ref))){
  const m=labSceneryModel(ref);
  assert(m.faces.length>100&&m.faces.length<640);
  assert(m.materials.some(x=>x.texture));
 }
 const physical=structuredClone({tiles:level.tiles,enemies:level.enemies,regions:level.regions,creatureLab:level.creatureLab});
 level.decals=level.decals.filter(p=>p.id!==modules[0].id);
 modules[1].rotation=5;
 const reopen=structuredClone(level);
 assert.deepEqual(addAnimationLabRooms(reopen),level);
 assert.deepEqual({tiles:level.tiles,enemies:level.enemies,regions:level.regions,creatureLab:level.creatureLab},physical);
 const earlier=structuredClone(level);
 earlier.decals=earlier.decals.filter(p=>!p.id.startsWith('lab-gallery-'));
 delete earlier.combatTest.creatureGalleryDressed;
 earlier.decals.push({id:'custom-background',x:2420,w:100});
 addAnimationLabRooms(earlier);
 assert(!earlier.decals.some(p=>p.id.startsWith('lab-gallery-')));
 earlier.decals.pop();
 addAnimationLabRooms(earlier);
 assert.equal(earlier.decals.filter(p=>p.id.startsWith('lab-gallery-')).length,12);
});
