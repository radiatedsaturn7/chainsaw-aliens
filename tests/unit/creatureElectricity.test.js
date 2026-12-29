import test from 'node:test';import assert from 'node:assert/strict';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {tickCreatureElectricity} from '../../src/creatures/CreatureElectricity.js';
import {creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
import {clipCreatureBeam} from '../../src/creatures/CreatureBeam.js';
function setup(facing=1){
 const e=new CreatureEntity('employee',200,200);e.facing=facing;e.creatureState.phase='active';e.creatureState.attack='discharge';e.attackClock=1.05;
 const start=creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.inspectionModel.emissionSockets.electricity);
 const player={x:start.x+facing*40,y:start.y,hits:0,takeDamage(n){this.hits+=n;}};
 const context={playerCreatureHurtbox:()=>({x:player.x-5,y:player.y-5,w:10,h:10})};
 const window={attack:'discharge',range:90,damage:1,hit:false};return {e,start,player,context,window};
}
test('monitor discharge uses the animated socket and strikes once in both directions',()=>{
 for(const facing of [-1,1]){const {e,start,player,context,window}=setup(facing);
 tickCreatureElectricity(e,window,.016,player,context);assert.equal(player.hits,1);assert.equal(player.creatureReaction.id,'impact');assert.deepEqual(window.electricity.start,start);assert.equal(window.electricity.end.x,start.x+facing*90);
 tickCreatureElectricity(e,window,.016,player,context);assert.equal(player.hits,1);
 }
});
test('jumping above, passing below or standing behind the discharge avoids contact',()=>{
 for(const offset of [{x:0,y:-20},{x:0,y:20},{x:-70,y:0},{x:100,y:0}]){const {e,player,context,window}=setup();player.x+=offset.x;player.y+=offset.y;tickCreatureElectricity(e,window,.1,player,context);assert.equal(player.hits,0);}
});
test('solid cover truncates visible electricity and protects the body at its far side',()=>{
 for(const facing of [-1,1]){const {e,start,player,context,window}=setup(facing),tile=Math.floor((start.x+facing*20)/8);
 context.clipCreatureBeam=(a,b)=>clipCreatureBeam({tileSize:8,isEnemySolid:x=>x===tile},null,a,b);
 player.x=facing>0?(tile+1)*8+5:tile*8-5;
 tickCreatureElectricity(e,window,.1,player,context);assert.equal(player.hits,0);assert(Math.abs(window.electricity.end.x-start.x)<30);
 }
});
test('destroyed cables or power cancel the discharge, including its drawn path',()=>{
 for(const part of ['cables','power']){const {e,player,context,window}=setup();tickCreatureElectricity(e,window,.01,player,context);assert(window.electricity);e.creatureState.components[part].failed=true;window.hit=false;tickCreatureElectricity(e,window,.01,player,context);assert.equal(window.electricity,null);assert.equal(player.hits,1);}
});
