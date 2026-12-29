import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {SNOWBOUND_TRANSIT_SPACES as SPACES} from '../../src/model3d/FrozenCoreSnowboundTransit.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
const setup=()=>{let l=createFrozenCoreCampaign(),w=new World();w.applyData(l);return {l,w};};
test('eighteen distinct native transit rooms with same-side hatches and all bidirectional door exits',()=>{
 const {l,w}=setup(),ids=SPACES.map(s=>w.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,18);
 for(const [x,y,dx,dy] of [[556,41,0,1],[571,41,0,1],[571,57,0,1],[596,57,0,1],[556,74,0,1],[584,91,0,1],[556,100,0,1],[596,100,0,1],[584,113,0,1],...[[559,57],[568,57],[576,57],[591,57],[559,74],[580,74],[591,74],[564,98],[579,91],[591,91],[579,98],[591,100],[563,122],[591,113],[591,122]].map(([x,f])=>[x,f-2,1,0])]){
  assert.equal(w.getTile(x,y),'D');let a=GameCore.prototype.findDoorExit.call({world:w,abilities:{}},x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call({world:w,abilities:{}},x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'door '+x+','+y);assert.equal(Math.sign(a.x-x),dx,'a x '+x+','+y);assert.equal(Math.sign(b.x-x),-dx||0,'b x '+x+','+y);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 assert.equal(w.roomAtTile(556,40),w.roomAtTile(571,40));
 for(let y=42;y<126;y++){assert.equal(l.tiles[y][549],'#');assert.equal(l.tiles[y][603],y>=118&&y<122?'D':'#');}
 assert.equal(w.getTile(584,56),'U');assert.equal(w.getTile(578,121),'N');
});
test('native signal switch unlocks only its local shutter and preserves the lower melt gate',()=>{
 const {w}=setup(),g=Object.assign(Object.create(GameCore.prototype),{world:w,player:{x:588.5*32,y:56.45*32},playtestActive:true,audio:{interact(){}},spawnEffect(){}});
 assert.equal(g.handleSwitchInteraction(),true);assert.ok([53,54,55,56].every(y=>w.getTile(584,y)==='.'));assert.equal(w.getTile(578,121),'N');
});
test('snowbound tram is an original textured editable native carriage with bounded face count',async()=>{
 const {builtinSceneryModel}=await import('../../src/model3d/SceneryCatalog.js');const m=builtinSceneryModel('Frozen Core — Snowbound tram carriage');
 assert.ok(m.faces.length>200&&m.faces.length<1800);assert.ok(m.materials.some(x=>x.texture?.pixels?.length));
});
test('ordinary native jumps climb both access shafts without a double jump',async()=>{
 const {w}=setup(),{default:Player}=await import('../../src/entities/Player.js');
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const [x,f] of [[553.5,74],[574.5,57]]){
  let p=new Player(x*32,f*32-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,w,{});
  for(let n=0;n<20&&(p.y+17)/32>44.2;n++){let a=p.y;p.update(1/60,{...idle,wasPressed:k=>k==='jump'},w,{});for(let i=0;i<8;i++)p.update(1/60,idle,w,{});for(let i=0;i<120&&!p.onGround;i++)p.update(1/60,idle,w,{});assert.ok(p.y<a);}
  assert.ok((p.y+17)/32<=44.2);assert.equal(p.health,5);
 }
});
