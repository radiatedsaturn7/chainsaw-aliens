import test from 'node:test';
import assert from 'node:assert/strict';
import ShooterEditor from '../../src/ui/ShooterEditor.js';
import {normalizeLevel,resolveShooterAssets} from '../../src/shooter/shooterData.js';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {stagePalette,stageTimeAt,stagePositionAt,stagePoint,stageModel} from '../../src/shooter/StageAuthoring.js';

function editor(mobile=true,w=390,h=844){
  const game={canvas:{width:w,height:h},isMobile:mobile,deviceIsMobile:mobile,input:{isGamepadConnected:()=>false},audio:{},viewport:{width:w,height:h}};
  const e=new ShooterEditor(game);e.hydrateAssets=async()=>{};
  const ctx=new Proxy({measureText:s=>({width:String(s).length*7})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
  return {e,draw:()=>e.draw(ctx,w,h)};
}
const center=b=>({x:b.x+b.w/2,y:b.y+b.h/2,id:1});

test('palette places enemies, boss, pickups and scenery without a form; undo/redo and JSON retain them',()=>{
  const {e,draw}=editor();e.doodad=normalizeLevel({events:[]});draw();
  for(const asset of stagePalette()){
    e.stage.choose(asset);e.stage.place(7,{x:2,y:-1});const event=e.doodad.events[e.selectedEffect];
    assert.equal(event.type,asset.event.type);assert.equal(event.time,7);assert.equal(event.x,2);assert.equal(event.y,-1);
    const count=e.doodad.events.length;e.undo();assert.equal(e.doodad.events.length,count-1);e.redo();assert.equal(e.doodad.events.length,count);
  }
  const roundtrip=normalizeLevel(JSON.parse(JSON.stringify(e.doodad)));assert.deepEqual(roundtrip,e.doodad);
  const assets=resolveShooterAssets(roundtrip);assert.equal(Object.values(assets.actors).filter(a=>a.boss).length,1);assert.equal(Object.keys(assets.scenery).length,3);
});
test('dragging a palette thumbnail onto the stage creates one positioned object and one history entry',()=>{
  const {e,draw}=editor();e.doodad=normalizeLevel({events:[]});draw();const source=center(e.stage.assetHits[0].bounds),target={...center(e.stage.placement),x:e.stage.placement.x+e.stage.placement.w*.75};
  e.handlePointerDown(source);e.handlePointerMove(target);e.handlePointerUp(target);
  assert.equal(e.doodad.events.length,1);assert.equal(e.doodad.events[0].x,3);assert.equal(e.doodad.events[0].y,0);assert.equal(e.undoItems.length,1);
});
test('stage dragging changes both positions; timeline dragging preserves position and commits one undo',()=>{
  const {e,draw}=editor();e.doodad=normalizeLevel({events:[{id:'a',time:4,x:0,y:0}]});e.stage.time=4;draw();
  const start=center(e.stage.eventHits.find(h=>h.surface==='stage').bounds),target={...start,x:start.x+31,y:start.y-26};
  e.handlePointerDown(start);e.handlePointerMove(target);e.handlePointerUp(target);
  const placed={...e.doodad.events[0]};assert.ok(placed.x>0);assert.ok(placed.y<0);assert.equal(e.undoItems.length,1);draw();
  const card=center(e.stage.eventHits.find(h=>h.surface==='timeline').bounds),later={...card,x:card.x+30};
  e.handlePointerDown(card);e.handlePointerMove(later);e.handlePointerUp(later);
  assert.ok(e.doodad.events[0].time>4);assert.equal(e.doodad.events[0].x,placed.x);assert.equal(e.doodad.events[0].y,placed.y);assert.equal(e.undoItems.length,2);
  e.undo();assert.deepEqual(e.doodad.events[0],placed);
});
test('ruler scrubbing never places an object; overlay menus block stage gestures',()=>{
  const {e,draw}=editor();draw();e.stage.tool='place';const count=e.doodad.events.length,p={x:e.stage.timelineClip.x+40,y:e.stage.timelineBounds.y+10,id:2};
  e.handlePointerDown(p);e.handlePointerMove({...p,x:p.x+50});e.handlePointerUp(p);assert.equal(e.doodad.events.length,count);assert.ok(e.stage.time>0);
  for(const menu of ['mobileMenuOpen','landscapeRootDrawerOpen','gamepadSubmenuOpen']){e[menu]=true;assert.equal(e.stage.down(center(e.stage.placement)),false);e[menu]=false;}
});
test('portrait and landscape retain reachable standard controls and stage/zoom do not overlap',()=>{
  for(const [mobile,w,h] of [[true,390,844],[true,844,390],[false,1280,800]]){
    const {e,draw}=editor(mobile,w,h);draw();assert.ok(e.stage.placement.w>100);assert.ok(e.stage.placement.h>30);
    const zoom=e.sliderRegions[0].bounds;assert.ok(e.stage.timelineBounds.y+e.stage.timelineBounds.h<=zoom.y||e.stage.timelineBounds.x+e.stage.timelineBounds.w<=zoom.x);
    if(mobile&&w>h){const edge=e.panJoystick.center.x+e.panJoystick.radius;assert.ok(e.stage.bounds.x>edge);for(const b of e.buttons.filter(b=>['select','add','duplicate','edit','remove'].includes(b.id)))assert.ok(b.bounds.x>edge);}
    if(mobile&&h>w){const rail=e.buttons.filter(b=>['menu','undo','redo','context'].includes(b.id));assert.deepEqual(rail.map(b=>b.id),['menu','undo','redo','context']);assert.equal(rail[1].disabled,true);assert.ok(e.panJoystick.radius>0);}
  }
});
test('stage coordinates clamp at bounds and preserve upward/downward flight orientation',()=>{
  const bounds={x:10,y:20,w:120,h:80};assert.deepEqual(stagePositionAt({x:70,y:20},bounds),{x:0,y:-4});assert.deepEqual(stagePoint({x:0,y:0},bounds),{x:70,y:60});assert.equal(stageTimeAt({x:200},{x:0,w:100,duration:65}),130);
});
test('decorative meshes resolve custom references and scroll without damage, shots, drops or score',()=>{
  const native=stageModel({type:'scenery',sceneryRef:'Gate'}),level=normalizeLevel({events:[{id:'decor',time:0,type:'scenery',sceneryRef:'Custom gate',x:0,y:0,scale:2}]});
  const assets=resolveShooterAssets(level,(f,n)=>f==='models'&&n==='Custom gate'?{data:native}:null),sim=new ShooterSimulation(level,assets);
  sim.update(.01);assert.equal(sim.entities[0].type,'scenery');assert.equal(sim.entities[0].scale,2);const z=sim.entities[0].z;
  for(let i=0;i<400;i++)sim.update(1/60,{shoot:true});assert.ok(z>0);assert.equal(sim.entities.length,0);assert.equal(sim.player.health,sim.ship.health);assert.equal(sim.score,0);assert.equal(sim.shots.some(s=>s.enemy),false);
  assert.throws(()=>resolveShooterAssets(level),/Missing scenery model/);
});

test('canceling a drag restores the document without consuming an undo step',()=>{
 const {e,draw}=editor();e.doodad=normalizeLevel({events:[{id:'cancel',time:3,x:0,y:0}]});e.stage.time=3;draw();const before=JSON.stringify(e.doodad),start=center(e.stage.eventHits.find(h=>h.surface==='stage').bounds);e.handlePointerDown(start);e.handlePointerMove({...start,x:start.x+40});assert.notEqual(JSON.stringify(e.doodad),before);e.cancel();assert.equal(JSON.stringify(e.doodad),before);assert.equal(e.undoItems.length,0);assert.equal(e.stage.gesture,null);
});
test('controller Assets menu selects a boss stamp and confirm places it without a form',()=>{
 const {e}=editor(true,960,540);e.doodad=normalizeLevel({events:[]});e.game.gamepadConnected=true;
 const boss=e.getMenuItems('assets').find(a=>a.label==='Obsidian Warden');assert.ok(boss);boss.onClick();e.stage.time=12;e.getDesktopActionHandlers()['item-effect-edit']();assert.equal(e.doodad.events.length,1);assert.equal(e.doodad.events[0].actorRef,'Obsidian Warden');assert.equal(e.doodad.events[0].time,12);
});
