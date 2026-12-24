import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {GEOTHERMAL_WORKS_SPACES as SPACES} from '../../src/model3d/FrozenCoreGeothermalWorks.js';
import {resetFrozenCore,frozenCoreAction} from '../../src/game/FrozenCoreRuntime.js';
import {respawnCaitSacrifice,caitSacrificeHint} from '../../src/game/FrozenCoreCaitSacrifice.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
const setup=()=>{let l=createFrozenCoreCampaign(),w=new World();w.applyData(l);return {l,w};};
test('nine native thermal work rooms have distinct witnesses, same-side dry roof hatches and bidirectional exits',()=>{
 const {l,w}=setup(),ids=SPACES.map(s=>w.roomAtTile(...s[3]));assert.ok(ids.every(Number.isInteger));assert.equal(new Set(ids).size,9);
 for(const [x,y,dx,dy] of [[673,55,0,1],[684,55,0,1],[609,81,0,1],[673,81,0,1],[655,99,0,1],...[[669,81],[668,99],[680,99],[617,122],[680,122],[603,122]].map(([x,f])=>[x,f-2,1,0])]){
  assert.equal(w.getTile(x,y),'D');let a=GameCore.prototype.findDoorExit.call({world:w,abilities:{}},x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call({world:w,abilities:{}},x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 assert.equal(w.roomAtTile(673,54),w.roomAtTile(684,54));
 for(let y=56;y<126;y++){assert.equal(l.tiles[y][603],y>=118&&y<122?'D':'#');assert.equal(l.tiles[y][688],'#');}
 assert.equal(w.getTile(645,80),'U');assert.equal(w.getTile(644,121),'N');
});
test('native turbine counterweight opens only its local shutter and leaves melt gate independent',()=>{
 const {w}=setup(),g=Object.assign(Object.create(GameCore.prototype),{world:w,player:{x:641.5*32,y:80.45*32},playtestActive:true,audio:{interact(){}},spawnEffect(){}});
 assert.equal(g.handleSwitchInteraction(),true);assert.ok([77,78,79,80].every(y=>w.getTile(645,y)==='.'));assert.equal(w.getTile(644,121),'N');
});
test('the inter-biome passage requires late reinforced arms and preserves the ward and machine locks',()=>{
 const {w}=setup(),n=w.tileSize,player={x:601.5*n,y:122*n-17,height:34,dead:false,health:5,maxHealth:5};
 const c={x:601.7*n,y:player.y,height:34,onGround:true,dead:false,vx:0,vy:0};
 const g={world:w,player,abilities:{},objective:'',weaponSlots:[{id:'chainsaw'},{id:'flamethrower'}],removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){},hit(){}}};
 resetFrozenCore(g);Object.assign(g.frozenCore,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true});g.friendlyCompanion=c;
 assert.ok(w.isDoorLocked(603,121));assert.match(caitSacrificeHint(g),/Reinforced arms/);assert.equal(frozenCoreAction(g),true);assert.ok(w.isDoorLocked(603,121));assert.ok(!c.stationed);
 g.frozenCore.reinforcedArms=true;assert.equal(frozenCoreAction(g),true);assert.ok(!w.isDoorLocked(603,121));assert.ok(w.isDoorLocked(758,37));assert.ok(w.isDoorLocked(785,54));assert.ok(w.isDoorLocked(785,37));
 respawnCaitSacrifice(g);assert.ok(!w.isDoorLocked(603,121));assert.ok(w.isDoorLocked(785,54));
});
test('heavy turbine and heat exchanger are original textured mesh assets with manageable face counts',async()=>{
 const {builtinSceneryModel}=await import('../../src/model3d/SceneryCatalog.js');
 for(const name of ['Frozen Core — Geothermal turbine assembly','Frozen Core — Thermal exchanger bank']){
  const m=builtinSceneryModel(name);assert.ok(m.faces.length>400&&m.faces.length<2200);assert.ok(m.materials.some(x=>x.texture?.pixels?.length));
 }
});
