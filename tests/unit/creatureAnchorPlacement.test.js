import test from 'node:test';import assert from 'node:assert/strict';
import {placeCreatureAnchor} from '../../src/creatures/CreatureAnchorPlacement.js';
const fixture=()=>({world:{tileSize:32,width:30,height:28,isEnemySolid:(x,y)=>y>=21},anchor:{x:300,y:626,width:28,height:38,owner:{anchorY:626}}});
test('anchor rests on the authored floor while its owner position is unchanged',()=>{
 const {world,anchor}=fixture();anchor.owner.x=380;anchor.owner.y=592;
 assert(placeCreatureAnchor(world,null,anchor));assert.equal(anchor.y+anchor.height/2,672);assert.equal(anchor.owner.anchorY,653);assert.equal(anchor.owner.y,592);
 anchor.dead=true;anchor.y=626;assert(placeCreatureAnchor(world,null,anchor));assert.equal(anchor.y,653);
});
test('anchor placement rejects blocked body clearance and distant floors',()=>{
 const {world,anchor}=fixture();world.isEnemySolid=(x,y)=>x===9&&y>=19;
 assert(!placeCreatureAnchor(world,null,anchor));assert.equal(anchor.y,626);
 world.isEnemySolid=(x,y)=>y>=27;assert(!placeCreatureAnchor(world,null,anchor));assert.equal(anchor.y,626);
});
