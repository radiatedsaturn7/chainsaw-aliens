import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:World}=await import('../../src/world/World.js');
const {default:Player}=await import('../../src/entities/Player.js');
const {default:FriendlyCompanion}=await import('../../src/entities/FriendlyCompanion.js');
const {configureCaitBoost,resetCaitBoost,cancelInterruptedCaitBoost,tickCaitBoost,CAIT_BOOST_HOLD_SECONDS,caitBoostHeight}=await import('../../src/game/FrozenCoreCaitBoost.js');

function fixture({opt=true,ledge=true,companionOffset=-64,wall=false,lowCeiling=false}={}){
 const width=30,height=22;
 const tiles=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>
  y===0||y>=19||x===0||x===width-1||wall&&x===12||lowCeiling&&y===17&&x>=12&&x<=18?'#':ledge&&y===11&&x>=10&&x<=20?'=':'.').join(''));
 const world=new World();
 world.applyData({schemaVersion:1,tileSize:32,width,height,tiles,regions:[{id:'boost',name:'Boost',rect:[0,0,width,height]}],spawn:{x:15,y:18}});
 const p=new Player(15.5*32,19*32-17),c=new FriendlyCompanion(p.x+companionOffset,p.y);
 p.onGround=c.onGround=true;
 const hold=new Set(),pressed=new Set();
 const input={isDown:a=>hold.has(a),isGamepadDown:()=>false,wasPressed:a=>pressed.has(a)};
 const game={world,player:p,friendlyCompanion:c,state:'playing',abilities:{},frozenCore:{config:{caitBoostReplacesAirJump:opt},recruited:true,closed:{}},input};
 configureCaitBoost(game);
 let launches=0,minY=p.y;
 function frame(){
  cancelInterruptedCaitBoost(game);
  if(game.state!=='playing'||p.dead)return;
  p.update(1/60,input,world,game.abilities);
  c.update(1/60,world,game.abilities,{player:p});
  if(tickCaitBoost(game,1/60))launches++;
  minY=Math.min(minY,p.y);
  pressed.clear();
 }
 function step(n){for(let i=0;i<n;i++)frame();}
 return {game,p,c,world,hold,pressed,frame,step,get launches(){return launches},get minY(){return minY}};
}

test('held UP brings Cait physically alongside, braces, launches Rob at 3 seconds, crosses a high ledge and latches until release',()=>{
 const f=fixture();
 const {game,p,c,hold}=f,initialX=c.x,groundY=p.y;
 hold.add('up');
 f.step(120);assert.equal(f.launches,0);assert.ok(c.x>initialX+25,'Cait must walk toward Rob without snapping');
 f.step(37);assert.equal(game.frozenCore.caitBoost.phase,'bracing');
 assert.equal(c.caitBoostPose.role,'cait');assert.equal(p.caitBoostPose.role,'rob');
 f.step(22);assert.equal(f.launches,0);
 f.step(2);assert.equal(f.launches,1);assert.ok(p.vy<-950);assert.equal(p.jumpsRemaining,0);
 assert.equal(game.frozenCore.caitBoost.phase,'toss');
 f.step(140);assert.ok(p.onGround);assert.ok(Math.abs((p.y+17)-11*32)<1.5,'must land on high one-way ledge');
 assert.ok(groundY-f.minY>9*32,'boost should exceed the old single jump height');
 f.step(350);assert.equal(f.launches,1,'one boost per continuous input hold, even after landing');
 hold.clear();f.frame();assert.equal(game.frozenCore.caitBoost.requireRelease,false);
});
test('short release, movement and pause cancel partial charges; a fresh hold is required',()=>{
 const f=fixture({ledge:false});
 f.hold.add('up');f.step(145);assert.equal(f.launches,0);
 f.hold.clear();f.frame();assert.equal(f.game.frozenCore.caitBoost.heldFor,0);
 assert.equal(f.c.caitBoostPose,undefined);
 f.hold.add('up');f.step(100);
 f.hold.add('right');f.frame();f.hold.delete('right');f.step(260);assert.equal(f.launches,0);
 f.hold.clear();f.frame();f.hold.add('up');f.step(120);
 f.game.state='pause';f.frame();assert.equal(f.game.frozenCore.caitBoost.heldFor,0);
 f.game.state='playing';f.step(240);assert.equal(f.launches,0);
 f.hold.clear();f.frame();f.hold.add('up');f.step(190);assert.equal(f.launches,1);
});
test('unrecruited, dead, stationed or sacrificing Cait cannot boost; walls cannot be crossed by the call',()=>{
 for(const mutate of [g=>g.frozenCore.recruited=false,g=>g.friendlyCompanion.dead=true,g=>g.friendlyCompanion.stationed=true,g=>g.frozenCore.sacrifice={holding:true}]){
  const f=fixture();mutate(f.game);f.hold.add('up');f.step(220);assert.equal(f.launches,0);
 }
 const f=fixture({wall:true,companionOffset:-5*32});f.hold.add('up');f.step(400);
 assert.equal(f.launches,0);assert.ok(f.c.x<12*32);
});
test('sacrifice or death during bracing cancels the assist and clears actor poses',()=>{
 for(const mutate of [g=>g.frozenCore.sacrifice={active:true},g=>g.friendlyCompanion.dead=true]){
  const f=fixture();f.hold.add('up');f.step(157);
  assert.equal(f.game.frozenCore.caitBoost.phase,'bracing');
  mutate(f.game);f.step(50);assert.equal(f.launches,0);
  assert.equal(f.p.caitBoostPose,undefined);assert.equal(f.c.caitBoostPose,undefined);
 }
});
test('launch and normal jump use ordinary collision; an unsafe low roof does not charge',()=>{
 const f=fixture({lowCeiling:true});f.hold.add('up');f.step(240);
 assert.equal(f.launches,0);
 assert.ok(caitBoostHeight()>300);
});
test('only the explicitly opted-in Frozen Core player loses the ordinary air jump; Cait and legacy levels keep it',()=>{
 for(const opt of [false,true]){
  const f=fixture({opt,ledge:false});f.pressed.add('jump');f.hold.add('jump');f.frame();
  f.hold.clear();f.step(27);assert.ok(!f.p.onGround);
  const before=f.p.vy;f.pressed.add('jump');f.hold.add('jump');f.frame();
  assert.equal(f.p.justJumped,!opt);assert.equal(f.p.jumpsRemaining,0);
  assert.ok(opt?f.p.vy>=before:f.p.vy<-500);
  assert.ok(!f.c.caitBoostReplacesAirJump);
 }
});

test('the real Deepworks shaft admits a single Cait boost onto its row-70 authored grate',async()=>{
 const {createFrozenCoreCampaign}=await import('../../src/model3d/FrozenCoreCampaign.js');
 const world=new World();world.applyData(createFrozenCoreCampaign());
 const p=new Player(49.5*32,80*32-17),c=new FriendlyCompanion(47.5*32,p.y);
 p.onGround=c.onGround=true;
 const hold=new Set(['up']),input={isDown:id=>hold.has(id),wasPressed:()=>false,isGamepadDown:()=>false};
 const game={world,player:p,friendlyCompanion:c,state:'playing',input,abilities:{},frozenCore:{recruited:true,closed:{},config:{caitBoostReplacesAirJump:true}}};
 configureCaitBoost(game);
 let launches=0,apex=p.y;
 for(let i=0;i<480;i++){
  p.update(1/60,input,world,game.abilities);
  c.update(1/60,world,game.abilities,{player:p});
  if(tickCaitBoost(game,1/60))launches++;
  apex=Math.min(apex,p.y);
 }
 assert.equal(launches,1);
 assert.ok(p.onGround);
 assert.equal(world.getTile(49,70),'=');
 assert.ok(Math.abs((p.y+p.height/2)-70*32)<1.5);
 assert.ok(80*32-17-apex>9*32);
});
test('starting the boost clears only the boost tutorial subtitle, keeping story cues intact',()=>{
 const f=fixture({ledge:false});
 f.step(1);assert.match(f.game.frozenCore.subtitle.text,/Need a boost/);
 f.hold.add('up');f.step(1);assert.equal(f.game.frozenCore.subtitle,null);
 const story={speaker:'CAIT',text:'Stand back.',seconds:2};
 f.game.frozenCore.subtitle=story;f.step(1);
 assert.equal(f.game.frozenCore.subtitle,story);
});
