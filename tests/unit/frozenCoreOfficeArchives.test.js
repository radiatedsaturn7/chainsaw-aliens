import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {OFFICE_MAIL_SPACES,OFFICE_EVAC_SPACES} from '../../src/model3d/FrozenCoreOfficeArchives.js';
import {builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
test('all nineteen new archive rooms are distinct, with paired entrances and no connection to tower pump',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);const ctx={world:w,abilities:{}};
 assert.equal(new Set([...OFFICE_MAIL_SPACES,...OFFICE_EVAC_SPACES].map(s=>w.roomAtTile(...s[3]))).size,19);
 for(let y=84;y<126;y++)assert.equal(w.getTile(89,y),'#');
 for(const [x,y,dx,dy] of [[80,43,0,1],[95,43,0,1],[78,50,1,0],[82,50,1,0],[91,50,1,0],[100,80,0,1],[113,80,0,1],[170,108,0,1],
  ...[[95,96],[95,110],[95,122],[104,97],[108,97],[104,122],[108,122],[116,94],[116,108],[137,94],[137,108],[148,94],[148,108],[160,108],[116,122],[137,122],[148,122],[160,122]].map(([x,f])=>[x,f-2,1,0])]){
  assert.equal(w.getTile(x,y),'D');const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});assert.ok(a&&b,'door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.y-y),-dy||0);
 }
 // Existing deepworks route, below old mail, and tower region retain their
 // enclosing floor/side walls; only four roof hatch clusters were cut.
 for(let x=63;x<100;x++)assert.equal(w.getTile(x,52),'#');
 for(const [x,y] of [[163,118],[163,121]])assert.equal(w.getTile(x,y),'U');
 assert.equal(w.getTile(166,121),'T');
});
test('archive art includes textured tall atrium and readable human-scale evacuation register',()=>{
 for(const ref of ['Frozen Core — Archive shelving wall','Frozen Core — Corporate glass atrium','Frozen Core — Evacuation register']){
  const m=builtinSceneryModel(ref);assert.ok(m.faces.length>100);assert.ok(m.materials.some(x=>x.texture?.pixels?.length));
 }
});
test('native same-row release clears its four office shutter tiles within stock six-tile radius',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);
 const game=Object.assign(Object.create(GameCore.prototype),{world:w,player:{x:166.5*32,y:121.45*32},playtestActive:true,audio:{interact(){}},spawnEffect(){}});
 assert.equal(game.handleSwitchInteraction(),true);
 for(let y=118;y<122;y++)assert.equal(w.getTile(163,y),'.');
 for(let y=90;y<94;y++)assert.equal(w.getTile(55,y),'U');
});
