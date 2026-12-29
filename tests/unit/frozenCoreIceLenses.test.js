import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {ICE_LENS_SPACES} from '../../src/model3d/FrozenCoreIceLenses.js';
import {builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
test('four ice lens rooms have paired native doors and the old desert floor stays solid',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);const ctx={world:w,abilities:{}};
 assert.equal(new Set(ICE_LENS_SPACES.map(s=>w.roomAtTile(...s[3]))).size,4);
 for(let x=177;x<221;x++)assert.equal(w.getTile(x,83),'#');
 for(const [x,y] of [[221,92],[198,92],[186,113],[198,120],[221,120]]){
  assert.equal(w.getTile(x,y),'D');const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:1,dy:0}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-1,dy:0});assert.ok(a&&b);assert.ok(a.x>x&&b.x<x);
 }
 const model=builtinSceneryModel('Expedition — Fossil ice lens');assert.ok(model.faces.length>1000);assert.ok(model.materials.some(m=>m.texture?.pixels?.length));
});
