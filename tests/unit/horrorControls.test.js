import test from 'node:test';import assert from 'node:assert/strict';
import {GAMEPLAY_WEAPONS,restoreGameplayWeapon} from '../../src/combat/GameplayWeapons.js';
import MobileControls from '../../src/ui/MobileControls.js';
import {KEYMAP} from '../../src/game/Input.js';
const old=globalThis.window;globalThis.window={};const {default:Game}=await import('../../src/game/GameCore.js');if(old===undefined)delete globalThis.window;else globalThis.window=old;
test('exactly chainsaw/flamethrower, with legacy inventory migration by identity',()=>{
 assert.deepEqual(GAMEPLAY_WEAPONS.map(w=>w.id),['chainsaw','flamethrower']);assert(GAMEPLAY_WEAPONS.every(w=>w.ability===null));
 assert.equal(restoreGameplayWeapon({activeWeaponIndex:1}),0);assert.equal(restoreGameplayWeapon({activeWeaponIndex:2}),1);assert.equal(restoreGameplayWeapon({activeWeaponIndex:0}),0);
 assert.equal(restoreGameplayWeapon({activeWeaponId:'chainsaw',activeWeaponIndex:1}),0);assert.equal(restoreGameplayWeapon({activeWeaponId:'flamethrower',activeWeaponIndex:0}),1);
});
test('Select switches once and direction buttons never select weapons',()=>{
 const game=Object.create(Game.prototype);game.weaponSlots=GAMEPLAY_WEAPONS;game.activeWeaponIndex=0;game.recordFeedback=()=>{};game.audio={weaponSwitch(){}};
 const input={wasPressedCode:()=>false,wasGamepadPressed:k=>k==='gamepadSelect',wasPressed:()=>false};game.updateWeaponSelection(input);assert.equal(game.getActiveWeapon().id,'flamethrower');game.updateWeaponSelection(input);assert.equal(game.getActiveWeapon().id,'chainsaw');
 input.wasGamepadPressed=k=>k==='dpadLeft'||k==='aimUp';game.updateWeaponSelection(input);assert.equal(game.activeWeaponIndex,0);
});
test('touch rail preserves G/R labels for jump/attack plus Select/Start; tapping attack cannot toggle fire',()=>{
 const c=new MobileControls();c.setViewport({width:390,height:844,isMobile:true});c.setEnabled(true);assert.deepEqual(c.buttons.map(b=>[b.label,b.action]),[['R','attack'],['G','jump'],['SELECT','nextWeapon'],['START','pause']]);
 c.flameToggleEnabled=true;c.joystick.dx=1;c.facing=1;c.beginAttackHold('test',performance.now());c.endAttackHold(performance.now()+50);const actions=c.getActions('playing',1);assert(actions.attack);assert(!actions.flame);
 c.handleSwipeGesture({startX:0,startY:0,startTime:0},100,0,10,'playing');assert(!c.getActions('playing').dash);c.reset();
 assert(!KEYMAP.jump.includes('ArrowUp'));assert(KEYMAP.nextWeapon.includes('Tab'));
});
