import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleFireLevel} from '../../src/audio/FireCrackle.js';
test('crackling follows visible live fire including stream segments crossing the viewport',()=>{
 const view={x:100,y:100,width:300,height:200};
 assert.equal(visibleFireLevel([{type:'flamethrower-burn',x:200,y:150,alive:true}],view),.25);
 assert.equal(visibleFireLevel([{type:'flamethrower-burn',x:200,y:150,alive:false}],view),0);
 assert.equal(visibleFireLevel([{type:'flamethrower-burn',x:900,y:150}],view),0);
 assert.equal(visibleFireLevel([{type:'damage',x:200,y:150}],view),0);
 assert.ok(visibleFireLevel([{type:'flamethrower-stream',x:0,y:150,path:[{x:0,y:0},{x:200,y:0}]}],view)>0);
 assert.equal(visibleFireLevel(Array.from({length:50},()=>({type:'ignitir-flame',x:200,y:150})),view),1);
});
test('weapon changes sound once, with no cue for the same or unavailable slot',async()=>{
 const previousWindow=globalThis.window;globalThis.window={location:{search:''}};
 const {default:GameCore}=await import('../../src/game/GameCore.js');globalThis.window=previousWindow;
 const game=Object.create(GameCore.prototype),played=[];
 game.weaponSlots=[{id:'chainsaw'},{id:'flamethrower'},{id:'ignitir'}];game.activeWeaponIndex=0;
 game.isWeaponAvailable=slot=>slot.id!=='ignitir';game.audio={weaponSwitch:id=>played.push(id)};
 game.selectWeapon(0);game.selectWeapon(1);game.selectWeapon(1);game.selectWeapon(2);game.selectWeapon(30);
 assert.deepEqual(played,['flamethrower']);assert.equal(game.activeWeaponIndex,1);
});
