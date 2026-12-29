import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
const jump={...idle,wasPressed:key=>key==='jump'};
function climb(x,ys){
 const world=new World();world.applyData(createFrozenCoreCampaign());
 const n=world.tileSize,p=new Player((x+.5)*n,ys[0]*n-17-.01);p.caitBoostReplacesAirJump=true;
 for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
 assert.ok(p.onGround,'initial support');
 const target=ys.at(-1);
 for(let i=0;i<ys.length+3&&p.y+17>target*n+6;i++){
  const before=p.y;
  p.update(1/60,jump,world,{});
  for(let f=0;f<100&&!p.onGround;f++)p.update(1/60,idle,world,{});
  assert.ok(p.onGround,'landing');assert.ok(p.y<before-8,'climb makes progress at '+x+' foot '+(p.y+17)/n);
 }
 assert.ok(p.y+17<=target*n+6,'reaches top '+target+' actual '+(p.y+17)/n);
 assert.equal(p.health,5);
}
test('recovered frozen desert ascent on both grates uses only single native jumps',()=>{
 climb(166,[66,63,60,57,54,51,48,45,42,39,36,33,30,27]);
 climb(216,[66,65,62,59,56,53,50,47,44,41,38,35,32,29,26]);
});
test('recovered tower shaft and freight store accept native 4-tile single jump',()=>{
 climb(26,[61,57,54,51,48,45]);
 climb(38,[80,76,73,70,67,64]);
});
test('recovered upper office stair and elevation traverse native platforms',()=>{
 climb(67,[16,13,10,8]);climb(85,[16,13,10,8]);
});

test('down-jump recognizes a grate supporting feet slightly above its native tile edge',()=>{
 const world=new World();world.applyData(createFrozenCoreCampaign());
 const p=new Player(166.5*32,27*32-17-3);p.caitBoostReplacesAirJump=true;p.onGround=true;
 p.update(1/60,{...idle,isDown:k=>k==='down',wasPressed:k=>k==='jump'},world,{});
 assert.ok(p.dropTimer>0);assert.ok(p.vy>0);assert.ok(!p.onGround);
 const solid=new Player(115.5*32,27*32-17-3);solid.onGround=true;solid.caitBoostReplacesAirJump=true;
 solid.update(1/60,{...idle,isDown:k=>k==='down',wasPressed:k=>k==='jump'},world,{});
 assert.equal(solid.dropTimer,0);assert.ok(solid.vy<0);
});
