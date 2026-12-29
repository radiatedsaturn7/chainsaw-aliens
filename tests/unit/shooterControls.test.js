import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterControls} from '../../src/shooter/ShooterControls.js';
import ShooterEditor from '../../src/ui/ShooterEditor.js';
import MobileControls from '../../src/ui/MobileControls.js';
import {getPortraitHandheldLayout,getLandscapeHandheldLayout} from '../../src/ui/shared/canvasViewportLayout.js';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {sampleLevel} from '../../src/shooter/shooterData.js';
const input=()=>({gamepadConnected:false,getGamepadActions:()=>({}),getGamepadAxes:()=>({})});
for(const [w,h] of [[390,844],[844,390]]){
 test(`${w}x${h} uses exact shared handheld screen, D-pad, action buttons and Start/Select`,()=>{
  const c=new ShooterControls({deviceIsMobile:true,input:input()});const layout=c.sync(w,h),expected=h>w?getPortraitHandheldLayout(w,h):getLandscapeHandheldLayout(w,h);
  assert.deepEqual(layout,expected);const reference=new MobileControls();reference.setViewport({width:w,height:h,isMobile:true,controlsLayout:expected,controlsBounds:expected.controlsDeck});
  for(const field of ['dpadBounds','attackPad','bButton','startButton','selectButton'])assert.deepEqual(c.mobile[field],reference[field]);
  assert.deepEqual(c.mobile.buttons.map(b=>b.label),['R','G','SELECT','START']);c.reset();
 });
 test(`${w}x${h} simultaneous D-pad, G and R steer, shoot and equip without sticking`,()=>{
  const game={deviceIsMobile:true,input:input()},c=new ShooterControls(game);c.sync(w,h);const m=c.mobile;
  c.pointerDown({id:1,x:m.joystick.center.x+m.joystick.radius*.7,y:m.joystick.center.y-m.joystick.radius*.7,touchCount:1});
  c.pointerDown({id:2,x:m.attackPad.x,y:m.attackPad.y,touchCount:2});c.pointerDown({id:3,x:m.bButton.x,y:m.bButton.y,touchCount:3});
  const sim=new ShooterSimulation(sampleLevel());sim.power.meter=1;const action=c.read(game.input);assert.equal(action.x,1);assert.equal(action.y,-1);assert.equal(action.shoot,true);assert.equal(action.powerup,true);sim.update(1/60,action);assert.equal(sim.power.speed,1);assert.equal(sim.shots.length,2);
  assert.equal(c.read(game.input).powerup,true);sim.update(.2,c.read(game.input));assert.equal(sim.power.speed,1);
  for(const id of [1,2,3])c.pointerUp({id,x:0,y:0});const released=c.read(game.input);assert.equal(released.x,0);assert.equal(released.y,0);assert.equal(released.shoot,false);assert.equal(released.powerup,false);c.reset();
 });
}
test('desktop and physical gamepad hide touch; disconnect and rotation reset pointer ownership',()=>{
 const game={deviceIsMobile:false,input:input()},c=new ShooterControls(game);assert.equal(c.sync(1280,800),null);assert.equal(c.mobile.enabled,false);
 game.deviceIsMobile=true;c.sync(390,844);c.pointerDown({id:1,...c.mobile.attackPad});game.input.gamepadConnected=true;assert.equal(c.sync(390,844),null);assert.equal(c.mobile.attackHold.id,null);
 game.input.gamepadConnected=false;assert.ok(c.sync(390,844));c.pointerDown({id:2,...c.mobile.bButton});c.sync(844,390);assert.equal(c.mobile.pointerButtonMap.size,0);assert.equal(c.read(game.input).powerup,false);
});
test('keyboard, physical D-pad, analog stick and face buttons share flight actions',()=>{
 const i=input(),c=new ShooterControls({input:i});i.isDownCode=k=>['KeyG','KeyR','ArrowLeft'].includes(k);assert.equal(c.read(i).x,-1);assert.equal(c.read(i).shoot,true);assert.equal(c.read(i).powerup,true);
 i.isDownCode=()=>false;i.getGamepadActions=()=>({dpadRight:true,dpadUp:true,gamepadB:true,gamepadA:true});const a=c.read(i);assert.deepEqual([a.x,a.y,a.shoot,a.powerup],[1,-1,true,true]);
 i.getGamepadActions=()=>({attack:true,gamepadX:true});i.getGamepadAxes=()=>({leftX:.3,leftY:-.6});const b=c.read(i);assert.deepEqual([b.x,b.y,b.shoot,b.powerup],[.3,-.6,true,true]);
});
test('Start pauses once, menu D-pad navigates and G confirms Return to Editor',()=>{
 const i=input(),g={input:i,deviceIsMobile:true,viewport:{width:390,height:844}},e=new ShooterEditor(g);e.sim=new ShooterSimulation(sampleLevel());e.syncPlaytestControls();const m=e.playControls.mobile;
 const tap=(id,point)=>{e.playControls.pointerDown({id,x:point.x+2,y:point.y+2});e.playControls.pointerUp({id,x:point.x+2,y:point.y+2});};
 tap(1,m.startButton);e.update(i,.016);assert.equal(e.sim.paused,true);e.update(i,.016);assert.equal(e.sim.paused,true);
 i.getGamepadActions=()=>({dpadDown:true});e.update(i,.016);i.getGamepadActions=()=>({});e.update(i,.016);i.getGamepadActions=()=>({dpadDown:true});e.update(i,.016);assert.equal(e.pauseSelection,2);
 i.getGamepadActions=()=>({});tap(2,m.bButton);e.update(i,.016);assert.equal(e.sim,null);assert.equal(m.pointerButtonMap.size,0);
});
test('held confirm does not equip an upgrade when resuming and select returns to authoring',()=>{
 const i=input(),g={input:i,viewport:{width:960,height:540}},e=new ShooterEditor(g);e.sim=new ShooterSimulation(sampleLevel());e.sim.power.meter=1;e.sim.paused=true;i.getGamepadActions=()=>({gamepadA:true});e.update(i,.016);assert.equal(e.sim.paused,false);e.update(i,.016);assert.equal(e.sim.power.speed,0);
 i.getGamepadActions=()=>({});e.update(i,.016);i.getGamepadActions=()=>({gamepadB:true});e.update(i,.016);assert.equal(e.sim.power.speed,1);
 i.getGamepadActions=()=>({gamepadSelect:true});e.update(i,.016);assert.equal(e.sim,null);
});

for(const [w,h] of [[390,844],[844,390]])test(`${w}x${h} lower G fires continuously; upper R only equips`,()=>{
 const i=input(),c=new ShooterControls({deviceIsMobile:true,input:i});c.sync(w,h);
 const g=c.mobile.buttons.find(b=>b.label==='G'),r=c.mobile.buttons.find(b=>b.label==='R');assert.ok(g.y>r.y);
 c.pointerDown({id:1,x:g.x,y:g.y});for(let j=0;j<3;j++){const a=c.read(i);assert.equal(a.shoot,true);assert.equal(a.powerup,false);}c.pointerUp({id:1});assert.equal(c.read(i).shoot,false);
 c.pointerDown({id:2,x:r.x,y:r.y});const a=c.read(i);assert.equal(a.powerup,true);assert.equal(a.shoot,false);c.pointerUp({id:2});c.reset();
});
test('physical A fires and B equips without firing; G confirms and R goes back',()=>{
 const i=input(),c=new ShooterControls({input:i});i.getGamepadActions=()=>({gamepadA:true});assert.equal(c.read(i).shoot,true);assert.equal(c.read(i).powerup,false);
 i.getGamepadActions=()=>({gamepadB:true,attack:true});assert.equal(c.read(i).shoot,false);assert.equal(c.read(i).powerup,true);
 i.getGamepadActions=()=>({});i.wasPressedCode=k=>k==='KeyG';assert.equal(c.read(i).confirm,true);assert.equal(c.read(i).back,false);i.wasPressedCode=k=>k==='KeyR';assert.equal(c.read(i).back,true);assert.equal(c.read(i).confirm,false);
});
