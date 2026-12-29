import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {buildFrozenRoomPresentation,clipFrozenRoom,frozenRoomForGame,frozenDoorFade,frozenDoorMovement,frozenDoorCameraProgress} from '../../src/game/FrozenCoreRoomPresentation.js';
const world=new World();world.applyData(createFrozenCoreCampaign());
const p=buildFrozenRoomPresentation(world),size=world.tileSize;
test('door rooms exclude every other-room interior and retain adjacent shell and door',()=>{
 const left=p.groupAt(175,25),right=p.groupAt(178,25);assert.notEqual(left,right);
 assert.equal(p.axisBetween(left,right)&1,1);
 assert.equal(p.visible(left,176,25),true);assert.equal(p.visible(left,177,25),true);
 assert.equal(p.visible(left,178,25),false);assert.equal(p.visible(right,176,25),false);
 for(const r of p.rooms.values())for(const run of p.getRoomRuns(r.id)){
  const y=run.y/size;
  for(let x=run.x/size;x<(run.x+run.w)/size;x++){const group=p.groupAt(x,y);assert.ok(group===null||group===r.id,'foreign room visible '+x+','+y);}
 }
});
test('actual gantry astride road door is moved whole into one room, without editing source decals',()=>{
 const d=world.decals.find(x=>x.id==='frozen-core-road-transition-gantry');
 const before=[d.x,d.w];const result=p.placement(d),r=p.rooms.get(result.owner);
 assert.equal(result.owner,p.groupAt(176,25));
 assert.ok(result.placement.x>=r.minX*size);assert.ok(result.placement.x+result.placement.w<=(r.maxX+1)*size);
 assert.equal(result.placement.w,d.w);assert.deepEqual([d.x,d.w],before);
 assert.notEqual(result.owner,p.groupAt(178,25));
 // A ceiling above a room isn't a doorway; retain the full backdrop.
 const core=world.decals.find(x=>x.id==='frozen-core-core');
 assert.equal(p.placement(core).placement.w,core.w);
});
test('one-way connected shaft regions remain visible together rather than flickering on deck landings',()=>{
 const ids=[...Array(world.height)].flatMap((_,y)=>Array.from({length:world.width},(_,x)=>[x,y])).filter(([x,y])=>world.getTileProperties(x,y)?.oneWay).map(([x,y])=>[world.roomAtTile(x,y-1),world.roomAtTile(x,y+1)]).filter(([a,b])=>a!=null&&b!=null&&a!==b);
 assert.ok(ids.length>0);for(const [a,b] of ids)assert.equal(p.groupOf(a),p.groupOf(b));
});
test('clip contains all painter layers while playtest/standalone opt-in leaves editor unaffected',()=>{
 const active=world.roomAtTile(175,25),next=world.roomAtTile(178,25);
 const g={world,state:'playing',frozenCore:{},activeRoomIndex:active};
 const room=frozenRoomForGame(g);assert.equal(room.id,p.groupOf(active));
 const calls=[];const ctx={fillRect(...r){calls.push(['fill',...r])},beginPath(){calls.push(['start'])},rect(...r){calls.push(['rect',...r])},clip(){calls.push(['clip'])}};
 assert.equal(clipFrozenRoom(ctx,room,{x:0,y:0,width:320,height:320}),true);
 assert.equal(calls.at(0)[0],'fill');assert.equal(calls.at(-1)[0],'clip');
 g.activeRoomIndex=next;g.doorTransition={presentationRoom:active};
 assert.equal(frozenRoomForGame(g).id,room.id);
 g.doorTransition.presentationRoom=next;assert.notEqual(frozenRoomForGame(g).id,room.id);
 g.state='editor';assert.equal(frozenRoomForGame(g),null);
});
test('door opens first, opaque interval covers scene/camera change, then smooth reveal',()=>{
 assert.equal(frozenDoorFade(0),0);assert.equal(frozenDoorFade(.1),0);
 assert.equal(frozenDoorMovement(.1),0);assert.equal(frozenDoorFade(.43),1);
 assert.equal(frozenDoorFade(.62),1);assert.equal(frozenDoorMovement(.62),1);
 assert.equal(frozenDoorCameraProgress(.43),0);assert.equal(frozenDoorCameraProgress(.70),1);
 assert.equal(frozenDoorFade(1),0);
});

test('opening room mask retains table, android, Rob and Cait through dialogue and hides beyond the escape threshold',async()=>{
 const {frozenCoreCaitPlacements,frozenCoreStoryPropPlacements}=await import('../../src/game/FrozenCoreRuntime.js');
 const config=world.data.frozenCoreCampaign;
 const active=world.roomAtTile(119,25),g={world,state:'playing',frozenCore:{config,acting:true,breached:false,recruited:false,scene:0},activeRoomIndex:active,player:{x:119*size,y:25*size}};
 const room=frozenRoomForGame(g);assert.equal(p.placement(world.decals.find(x=>x.id==='frozen-core-operating-table')).owner,room.id);
 assert.equal(room.visible(room.id,119,25),true);
 const visible=q=>room.visible(room.id,Math.floor((q.x+q.w/2)/size),Math.floor((q.y+q.h/2)/size));
 for(const t of [0,2,5,7.5,8.9,10,11]){
  g.frozenCore.scene=t;
  assert.ok(frozenCoreStoryPropPlacements(g).every(visible),'table model visible '+t);
  assert.ok(frozenCoreCaitPlacements(g).every(visible),'Cait visible '+t);
 }
 g.frozenCore.scene=12;
 assert.ok(room.visible(room.id,137,25),'exit door shell visible for the escape');
 assert.equal(room.visible(room.id,138,25),false,'next room beyond door never visible');
});
