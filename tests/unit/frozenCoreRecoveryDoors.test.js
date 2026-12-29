import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
test('recovered doorways have valid exits on opposite sides of all seventeen new rooms',()=>{
 const world=new World();world.applyData(createFrozenCoreCampaign());
 const ctx={world,abilities:{}};
 for(const [x,y,dx,dy] of [[72,5,1,0],[81,5,1,0],[72,14,1,0],[90,14,1,0],
 [75,16,0,1],[94,16,0,1],[172,64,1,0],[191,64,1,0],[211,64,1,0],[191,78,1,0],
 [28,43,0,1],[31,43,0,1],[21,59,1,0],[10,61,0,1],[21,78,1,0],[33,78,1,0],[40,61,0,1]]){
  assert.equal(world.getTile(x,y),'D',x+','+y);
  const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'door exits exist');
  assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);
  assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
