import test from 'node:test';
import assert from 'node:assert/strict';
import {labFootSupport} from '../../src/model3d/LabFootSupport.js';

const tiles=['........','..^#v...','########'];
const world={tileSize:32,getTile:(x,y)=>tiles[y]?.[x]??'.'};
test('ramp support uses exact incline, crest and flat landing heights',()=>{
 const up=labFootSupport(world,81,46);
 assert.equal(up(80),-2);
 assert.equal(up(96),14);
 const down=labFootSupport(world,143,47);
 assert.equal(down(144),-1);
 assert.equal(down(128),15);
 assert.equal(down(160),-17);
});
test('seam heights are continuous at both ends of either profile',()=>{
 const left=labFootSupport(world,73,53),right=labFootSupport(world,153,57);
 for(const [ground,x] of [[left,64],[left,96],[right,128],[right,160]]){
  assert.ok(Math.abs(ground(x-.005)-ground(x+.005))<.02);
 }
});
test('flat rooms and other nearby slabs do not request a foot adjustment',()=>{
 assert.equal(labFootSupport({...world,getTile:(_,y)=>y>=2?'#':'.'},80,64),null);
 assert.equal(labFootSupport(world,240,64),null);
 assert.equal(labFootSupport(world,73,53)(Number.NaN),0);
});
test('uphill anticipation grows before contact, eases before the crest, and eases out',()=>{
 const isolated={tileSize:32,getTile:(x,y)=>y===1&&x===2?'^':y===2?'#':'.'};
 const at=(x,feet=64)=>labFootSupport(isolated,x,feet,1)?.uphillLead??0;
 assert.equal(at(-42),0);
 assert.ok(at(15)>at(-15)&&at(15)<1);
 assert.equal(at(58),1);
 assert.ok(at(96,32)>.7&&at(96,32)<at(84,44));
 assert.ok(at(128,32)>0&&at(128,32)<1);
 assert.equal(at(160,32),0);
 assert.ok(Math.abs(at(56-.005)-at(56+.005))<.001);
});
test('uphill lead is mirrored, direction-aware, and filters out upper-story ramps',()=>{
 const mirrored={tileSize:32,getTile:(x,y)=>y===1&&x===2?'v':y===2?'#':'.'};
 assert.equal(labFootSupport(mirrored,102,64,-1).uphillLead,1);
 assert.equal(labFootSupport(mirrored,100,64,1).uphillLead,0);
 assert.equal(labFootSupport(mirrored,102,94,-1)?.uphillLead??0,0);
 assert.ok(labFootSupport(mirrored,60,32,-1).uphillLead>.65);
});
