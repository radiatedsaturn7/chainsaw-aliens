import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {STERILE_WORKS_SPACES} from '../../src/model3d/FrozenCoreSterileWorks.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
const setup=()=>{let l=createFrozenCoreCampaign(),w=new World();w.applyData(l);return {l,w};};
test('25 native sterile works rooms, same-side dry entrances and original cable trench preserved',()=>{
 const {l,w}=setup(),ids=STERILE_WORKS_SPACES.map(s=>w.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,25);
 for(const [x,y,dx,dy] of [[497,27,0,1],[511,27,0,1],[494,61,0,1],[514,61,0,1],[546,61,0,1],[494,93,0,1],[514,93,0,1],[546,93,0,1],...[60,76,92,108,122].flatMap(f=>[500,509,519,541].map(x=>[x,f-2,1,0]))]){
  assert.equal(w.getTile(x,y),'D');let a=GameCore.prototype.findDoorExit.call({world:w,abilities:{}},x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call({world:w,abilities:{}},x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 for(let x=538;x<546;x++)assert.equal(w.getTile(x,40),'e');
 for(let y=44;y<126;y++){assert.equal(w.getTile(489,y),'#');assert.equal(w.getTile(549,y),'#');}
});
test('sterile supply and quarantine switches independently unlock their adjacent doors',()=>{
 const {w}=setup(),g=Object.assign(Object.create(GameCore.prototype),{world:w,player:{x:534.5*32,y:59.45*32},playtestActive:true,audio:{interact(){}},spawnEffect(){}});
 assert.equal(g.handleSwitchInteraction(),true);assert.equal(w.getTile(530,59),'.');assert.equal(w.getTile(530,121),'U');
 g.player={x:534.5*32,y:121.45*32};assert.equal(g.handleSwitchInteraction(),true);assert.equal(w.getTile(530,121),'.');
});
test('medical imager is native, textured, human scale and has finite mesh bounds',async()=>{
 const {builtinSceneryModel}=await import('../../src/model3d/SceneryCatalog.js');
 const m=builtinSceneryModel('Frozen Core — Medical imaging station');
 assert.ok(m.faces.length>100&&m.faces.length<2500);
 assert.ok(m.materials.some(x=>x.texture?.pixels?.length));
 const {l}=setup(),d=l.decals.find(d=>d.id==='sterile-works-imager');assert.ok(d.w<=5*32&&d.h<=4.1*32);
});
test('native ordinary single jumps climb both upper lift shafts to the old threshold hatch',async()=>{
 const {w}=setup(),{default:Player}=await import('../../src/entities/Player.js');
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const x of [517.5,497.5]){
  let p=new Player(x*32,60*32-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,w,{});
  for(let n=0;n<20&&(p.y+17)/32>30.1;n++){let a=p.y;p.update(1/60,{...idle,wasPressed:k=>k==='jump'},w,{});for(let i=0;i<8;i++)p.update(1/60,idle,w,{});for(let i=0;i<120&&!p.onGround;i++)p.update(1/60,idle,w,{});assert.ok(p.y<a);}
  assert.ok((p.y+17)/32<=30.1);assert.equal(p.health,5);
 }
});
