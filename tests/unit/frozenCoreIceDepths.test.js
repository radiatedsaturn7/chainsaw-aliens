import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {ICE_DEPTH_SPACES} from '../../src/model3d/FrozenCoreIceDepths.js';
import {builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
function setup(){const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);return {level,world};}
test('deep cave has nine different native playable rooms and safe opposite-side door exits',()=>{
 const {level,world}=setup(),ctx={world,abilities:{}};
 const ids=ICE_DEPTH_SPACES.map(s=>world.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,9);
 for(const [,,[x,y,w]] of ICE_DEPTH_SPACES)assert.ok(level.tiles[y-1].slice(x,x+w).split('').every(t=>t==='#'||t==='D'));
 for(const [x,y,dx,dy] of [[226,41,0,1],[266,41,0,1],[239,53,0,1],[252,66,0,1],[233,51,1,0],[245,51,1,0],[258,51,1,0],[233,64,1,0],[245,64,1,0],[258,64,1,0],[233,78,1,0],[245,78,1,0],[258,78,1,0],[270,78,1,0]]){
  assert.equal(world.getTile(x,y),'D');
  const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx,'door '+x+','+y);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0,'return '+x+','+y);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
test('the optional sealed cache does not prevent the original west-east cave route',()=>{
 const {world}=setup();
 const reach=target=>{
  const q=[[226,40]],seen=new Set(['226,40']);
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===target[0]&&y===target[1])return true;
   for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const k=a+','+b;if(a<222||a>281||b<38||b>=world.height||seen.has(k))continue;
    if(world.isSolid(a,b,{}, {ignoreOneWay:true})&&world.getTile(a,b)!=='W')continue;
    q.push([a,b]);seen.add(k);
   }
  }return false;
 };
 assert.equal(world.getTile(274,79),'N');assert.equal(reach([276,79]),false);assert.equal(reach([265,77]),true);
 for(let y=76;y<80;y++)world.setTile(274,y,'.',{persist:false});assert.equal(reach([276,79]),true);
});
test('single jumps climb both fissures and native water jumping escapes each shallow pool',()=>{
 const {world}=setup(),n=world.tileSize;
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]},jump={...idle,wasPressed:k=>k==='jump'};
 for(const x of [226.5,265.5]){
  const p=new Player(x*n,80*n-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
  for(let i=0;i<20&&(p.y+17)/n>44.2;i++){const before=p.y;p.update(1/60,jump,world,{});for(let f=0;f<100&&!p.onGround;f++)p.update(1/60,idle,world,{});assert.ok(p.onGround);assert.ok(p.y<before-8,'fissure '+x);}
  assert.ok((p.y+17)/n<=44.2);assert.equal(p.health,5);
 }
 for(const x of [241.55,254.55]){
  const p=new Player(x*n,82*n-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,world,{});
  p.update(1/60,{...jump,isDown:k=>k==='right'},world,{});
  for(let i=0;i<50;i++)p.update(1/60,{...idle,isDown:k=>k==='right'},world,{});
  assert.ok(p.x/n>x+.8);assert.ok(p.onGround);assert.ok((p.y+17)/n<=80.2);assert.equal(p.health,5);
 }
});
test('new natural cave relief models have original textured faces and finite bounds',()=>{
 for(const name of ['Expedition — Layered ice fissure','Expedition — Ice needle chamber','Expedition — Frozen cascade','Expedition — Tall glacial vault']){
  const model=builtinSceneryModel(name);assert.ok(model?.faces.length>1000);assert.ok(model.materials.some(m=>m.texture?.pixels?.length));
  assert.ok(model.vertices.every(v=>v.position.every(Number.isFinite)));
 }
});
