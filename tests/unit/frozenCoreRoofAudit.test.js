import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
// These seven legacy region overlays are not independent camera rooms:
// their tops intentionally share an authored vertical access, landing or
// one-way grate with the room directly above. Do not seal the traversal.
const intentionalOpenTop={
 'frozen-region-flooded-caves':4,
 'frozen-region-thermal-vault':22,
 'east-works-coolant-pump':5,
 'viaduct-live-trench':5,
 'frozen-boiler-return-riser':10,
 'frozen-undercroft-tower-shaft':9,
 'frozen-undercroft-snow-shaft':10,
};
test('all 262 region overlays have a roof or an explicitly authored vertical access',()=>{
 const l=createFrozenCoreCampaign();const rooms=l.regions.filter(r=>r.rect[2]<=100);
 assert.equal(rooms.length,262);
 const gaps={};
 for(const r of rooms){
  const [x,y,w]=r.rect;const roof=l.tiles[y-1].slice(x,x+w);
  const holes=[...roof].filter(v=>v==='.').length;
  if(holes)gaps[r.id]=holes;
 }
 assert.deepEqual(gaps,intentionalOpenTop);
 // The whole map remains bounded so exposed rooftops cannot escape.
 assert.ok(l.tiles[0].split('').every(v=>v==='#'));
});
