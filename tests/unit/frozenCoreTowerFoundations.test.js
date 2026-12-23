import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {TOWER_FOUNDATION_SPACES} from '../../src/model3d/FrozenCoreTowerFoundations.js';
import {builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
test('thirteen distinct foundation rooms and original vault floor hatches remain native',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);const ctx={world:w,abilities:{}};
 assert.equal(new Set(TOWER_FOUNDATION_SPACES.map(s=>w.roomAtTile(...s[3]))).size,13);
 for(const [x,y,dx,dy] of [[13,80,0,1],[42,80,0,1],[51,94,0,1],[75,120,1,0],...[94,108,122].flatMap(f=>[10,21,35,45,63].map(x=>[x,f-2,1,0]))]){
  assert.equal(w.getTile(x,y),'D');const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});assert.ok(a&&b,'door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
test('upper concourse shutter and alternate route stay separate; three original stock art modules',()=>{
 const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);
 assert.equal(w.getTile(59,93),'T');for(let y=90;y<94;y++)assert.equal(w.getTile(55,y),'U');
 assert.ok(l.tiles[126-1].split('').every(t=>t==='#'));
 for(const name of ['Frozen Core — Elevator cable wall','Frozen Core — Parking garage bay','Frozen Core — Metro service platform']){
  const m=builtinSceneryModel(name);assert.ok(m.faces.length>100);assert.ok(m.materials.some(x=>x.texture?.pixels?.length));
 }
});
