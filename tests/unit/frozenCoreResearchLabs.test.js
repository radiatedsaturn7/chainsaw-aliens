import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {RESEARCH_LAB_SPACES} from '../../src/model3d/FrozenCoreResearchLabs.js';
import {builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
const setup=()=>{const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);return {l,w};};
test('twenty separate labs connect only to the existing pump hall through dry native doors',()=>{
 const {l,w}=setup();const ids=RESEARCH_LAB_SPACES.map(s=>w.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,20);
 const ctx={world:w,abilities:{}};
 for(const [x,y,dx,dy] of [[357,41,0,1],[385,41,0,1],[463,102,0,1],...[61,82,102].flatMap(f=>[354,366,379,390,419,431,451,477].map(x=>[x,f-2,1,0])),...[390,419,431,477].map(x=>[x,120,1,0])]){
  assert.equal(w.getTile(x,y),'D');const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});assert.ok(a&&b,'door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 for(let x=360;x<376;x++)assert.equal(w.getTile(x,39),'~');
 for(let y=42;y<126;y++){assert.equal(w.getTile(343,y),'#');assert.equal(w.getTile(489,y),'#');}
 assert.equal(w.getTile(441,102),'A');assert.equal(w.getTile(405,122),'A');assert.equal(w.getTile(441,104),'#');
});
test('the two independent native research switches are within stock range and cannot clear each other',()=>{
 const {w}=setup(),g=Object.assign(Object.create(GameCore.prototype),{world:w,player:{x:465.5*32,y:60.45*32},playtestActive:true,audio:{interact(){}},spawnEffect(){}});
 assert.equal(g.handleSwitchInteraction(),true);
 assert.ok([57,58,59,60].every(y=>w.getTile(462,y)==='.'));assert.ok([118,119,120,121].every(y=>w.getTile(450,y)==='U'));
 g.player={x:454.5*32,y:121.45*32};assert.equal(g.handleSwitchInteraction(),true);assert.ok([118,119,120,121].every(y=>w.getTile(450,y)==='.'));
});
test('original lab scenery is textured and low enough in poly count for repeated native placement',()=>{
 for(const ref of ['Frozen Core — Decontamination bay','Frozen Core — Observation laboratory','Frozen Core — Containment tank wall']){
  const m=builtinSceneryModel(ref);assert.ok(m.faces.length>100&&m.faces.length<=2000);assert.ok(m.materials.some(x=>x.texture?.pixels?.length));
 }
});
test('all four deep shafts climb with stock single jumps and acid bridge entries avoid damage',async()=>{
 const {w}=setup(),{default:Player}=await import('../../src/entities/Player.js');
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const [x,f,t] of [[384.5,122,44],[425.5,122,61],[483.5,122,61],[360.5,102,44]]){
  const p=new Player(x*32,f*32-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,w,{});
  for(let n=0;n<40&&(p.y+17)/32>t+.2;n++){const prev=p.y;p.update(1/60,{...idle,wasPressed:k=>k==='jump'},w,{});for(let i=0;i<8;i++)p.update(1/60,idle,w,{});for(let i=0;i<120&&!p.onGround;i++)p.update(1/60,idle,w,{});assert.ok(p.y<prev-4);}
  assert.ok((p.y+17)/32<=t+.2);assert.equal(p.health,5);
 }
 for(const [x,f,k] of [[436.4,102,'right'],[410.5,122,'left']]){
  const p=new Player(x*32,f*32-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,w,{});
  p.update(1/60,{...idle,isDown:a=>a===k||a==='jump',wasPressed:a=>a==='jump'},w,{});
  for(let i=0;i<50;i++)p.update(1/60,{...idle,isDown:a=>a===k},w,{});for(let i=0;i<20;i++)p.update(1/60,idle,w,{});
  assert.equal(p.health,5);assert.ok(p.onGround);assert.ok((p.y+17)/32<f-1.5);
 }
});
