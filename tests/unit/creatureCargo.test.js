import test from 'node:test';import assert from 'node:assert/strict';
import {moveLoaderCargo,tagCreatureCargo} from '../../src/creatures/CreatureCargo.js';import {tickRosterMotion} from '../../src/creatures/RosterMotion.js';
const source=()=>({creatureId:'loader',x:0,y:0,facing:1,creatureState:{id:'loader',physical:true,phase:'active',attack:'charge',components:{lift:{failed:false},'rear-drive':{failed:false},power:{failed:false}}},componentRects(){return [{component:'lift',x:this.x+10,y:0,w:20,h:8}];}});
const rect=b=>({x:b.x-5,y:b.y-5,w:10,h:10});
test('only explicitly designated crate tiles receive cargo identity',()=>{
 const boxes=[{x:48,y:80},{x:80,y:80}];tagCreatureCargo({tileSize:32,data:{creatureLab:{cargo:[{id:'cargo',x:1,y:2}]}}},boxes);assert.equal(boxes[0].creatureCargoId,'cargo');assert(!boxes[1].creatureCargoId);
});
test('committed forks push cargo only far enough to clear the swept contact',()=>{
 const e=source(),box={x:38,y:4,creatureCargoId:'crate'},context={boxes:[box],boxRect:rect,boxPositionClear:()=>true};
 assert(moveLoaderCargo(e,5,context));assert.equal(box.x,40);
 e.x=5;e.creatureState.phase='idle';assert(!moveLoaderCargo(e,5,context));assert.equal(box.x,40);
});
test('blocked cargo, ordinary crates and disabled forks cannot be pushed',()=>{
 for(const mode of ['wall','ordinary','broken']){const e=source(),box={x:38,y:4,creatureCargoId:'crate'};if(mode==='ordinary')delete box.creatureCargoId;if(mode==='broken')e.creatureState.components.lift.failed=true;
 assert(!moveLoaderCargo(e,5,{boxes:[box],boxRect:rect,boxPositionClear:()=>mode!=='wall'}));assert.equal(box.x,38);}
});
test('cargo contact respects height and direction in both facings',()=>{
 const e=source();e.facing=-1;e.componentRects=()=>[{component:'lift',x:-30,y:0,w:20,h:8}];const box={x:-38,y:4,creatureCargoId:'crate'},context={boxes:[box],boxRect:rect,boxPositionClear:()=>true};assert(moveLoaderCargo(e,-5,context));assert.equal(box.x,-40);
 box.y=-30;assert(moveLoaderCargo(e,-10,context));assert.equal(box.x,-40);box.y=4;box.x=38;assert(moveLoaderCargo(e,-10,context));assert.equal(box.x,38);
});
test('a blocked cargo impact ends the charge in recovery without overlap',()=>{
 const e=source(),box={x:38,y:4,creatureCargoId:'crate'};e.window={};tickRosterMotion(e,.1,{moveCreatureCargo:(actor,dx)=>moveLoaderCargo(actor,dx,{boxes:[box],boxRect:rect,boxPositionClear:()=>false})});assert.equal(e.x,0);assert.equal(e.creatureState.phase,'recovery');assert.equal(e.window,null);assert.equal(box.x,38);
});
const victim=x=>({x,y:4,damage:[],get rect(){return {x:this.x-5,y:-6,w:10,h:20};},takeDamage(n){this.damage.push(n);}});
test('cargo transfers the minimum displacement to Rob and hits once per attack',()=>{
 const e=source(),box={x:38,y:4,creatureCargoId:'crate'},player=victim(48);e.window={damage:2};
 const context={boxes:[box],boxRect:rect,boxPositionClear:()=>true,player,playerPositionClear:()=>true};
 assert(moveLoaderCargo(e,5,context));assert.equal(box.x,40);assert.equal(player.x,50);assert.deepEqual(player.damage,[2]);
 e.x=5;assert(moveLoaderCargo(e,5,context));assert.equal(player.x,55);assert.deepEqual(player.damage,[2]);
});
test('cargo pins against a wall without moving either body and ends the drive',()=>{
 const e=source(),box={x:38,y:4,creatureCargoId:'crate'},player=victim(48);e.window={damage:2};
 tickRosterMotion(e,.1,{moveCreatureCargo:(actor,dx)=>moveLoaderCargo(actor,dx,{boxes:[box],boxRect:rect,boxPositionClear:()=>true,player,playerPositionClear:()=>false})});
 assert.equal(box.x,38);assert.equal(player.x,48);assert.equal(e.x,0);assert.equal(e.creatureState.phase,'recovery');assert.deepEqual(player.damage,[3]);
});
test('cargo pinning respects another crate and does not affect a jumping player',()=>{
 const e=source(),box={x:38,y:4,creatureCargoId:'crate'},player=victim(48);e.window={damage:2};
 const context={boxes:[box,{x:58,y:4}],boxRect:rect,boxPositionClear:()=>true,player,playerPositionClear:()=>true};
 assert(!moveLoaderCargo(e,5,context));assert.equal(player.x,48);assert.deepEqual(player.damage,[3]);
 const airborne={x:48,y:-40,rect:{x:43,y:-50,w:10,h:20},takeDamage(){assert.fail('airborne miss');}};
 assert(moveLoaderCargo(e,5,{...context,player:airborne}));assert.equal(airborne.x,48);
});
test('left-facing cargo impact displaces Rob left without a teleport across the crate',()=>{
 const e=source();e.facing=-1;e.componentRects=()=>[{component:'lift',x:-30,y:0,w:20,h:8}];e.window={damage:2};
 const box={x:-38,y:4,creatureCargoId:'crate'},player=victim(-48);
 assert(moveLoaderCargo(e,-5,{boxes:[box],boxRect:rect,boxPositionClear:()=>true,player,playerPositionClear:()=>true}));assert.equal(player.x,-50);assert.equal(box.x,-40);
});
