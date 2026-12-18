import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanCargo,applyCreatureCargoProgress} from '../../src/creatures/CreatureCargoProgress.js';
import {captureCreatureProgress,restoreCreatureProgress,archiveCreatureProgress} from '../../src/creatures/CreatureProgress.js';
function fixture(scope='cargo-room'){
 const data={creatureProgressScope:scope,creatureLab:{cargo:[{id:'crate',x:2,y:2}]}};
 return {world:{data,tileSize:32,width:20,height:20,boxes:[{x:80,y:80,creatureCargoId:'crate'}],isSolid:()=>false,getTile:()=>'K'},boxes:[{x:80,y:80,hp:1,creatureCargoId:'crate'}],creatureCargoWorld:data,creatureEncounterStates:new Map()};
}
test('cargo position and health survive serialized saves into a fresh room',()=>{
 const g=fixture();Object.assign(g.boxes[0],{x:180,y:112,hp:.4});
 const saved=JSON.parse(JSON.stringify(captureCreatureProgress(g))), loaded=fixture();restoreCreatureProgress(loaded,saved);
 assert.equal(loaded.world.boxes[0].x,180);assert.equal(loaded.boxes[0].y,112);assert.equal(loaded.boxes[0].hp,.4);
});
test('destroyed cargo stays absent on room restore',()=>{
 const g=fixture();g.boxes=[];const saved=captureCreatureProgress(g),loaded=fixture();restoreCreatureProgress(loaded,saved);
 assert.equal(loaded.boxes.length,0);assert.equal(loaded.world.boxes.length,0);
});
test('unscoped labs and stale runtime cargo are not archived',()=>{
 const g=fixture('');assert.deepEqual(captureCreatureProgress(g).cargo,[]);
 g.world.data.creatureProgressScope='new';g.creatureCargoWorld={};archiveCreatureProgress(g);assert.equal(g.creatureCargoProgress.size,0);
});
test('cargo snapshots cannot move crates into walls, outside the map, or other crates',()=>{
 for(const mode of ['wall','bounds','crate']){
  const g=fixture();if(mode==='wall')g.world.isSolid=()=>true;if(mode==='crate')g.world.boxes.push({x:180,y:112});
  applyCreatureCargoProgress(g,[{id:'crate',x:mode==='bounds'?-20:180,y:112,hp:1}]);assert.equal(g.boxes[0].x,80);
 }
});
test('only authored IDs restore and nonboolean destruction does not destroy cargo',()=>{
 const g=fixture();applyCreatureCargoProgress(g,[{id:'unknown',destroyed:true}]);assert.equal(g.boxes.length,1);
 assert.equal(cleanCargo([{id:'crate',destroyed:'false',x:80,y:80,hp:1}])[0].destroyed,false);
 assert.deepEqual(cleanCargo([{id:'',destroyed:true},{id:'crate',x:NaN,y:1,hp:1}]),[]);
});

test('switching save slots restores destroyed cargo and legacy slots start at authored positions',()=>{
 const g=fixture();g.boxes[0].x=180;const alive=captureCreatureProgress(g);
 g.boxes=[];g.world.boxes=[];const dead=captureCreatureProgress(g);
 restoreCreatureProgress(g,alive);assert.equal(g.boxes[0].x,180);
 restoreCreatureProgress(g,dead);assert.equal(g.boxes.length,0);
 restoreCreatureProgress(g,undefined);assert.equal(g.boxes[0].x,80);assert.equal(g.boxes[0].hp,1);
});
