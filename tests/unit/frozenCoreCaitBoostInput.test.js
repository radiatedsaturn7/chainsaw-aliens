import test from 'node:test';
import assert from 'node:assert/strict';
import Input from '../../src/game/Input.js';
import MobileControls from '../../src/ui/MobileControls.js';

globalThis.window=new EventTarget();
let pad=null;
Object.defineProperty(globalThis.navigator,'getGamepads',{configurable:true,value:()=>pad?[pad]:[]});
const samplePad=({stick=false,dpad=false}={})=>({index:0,connected:true,mapping:'standard',
 axes:[0,stick?-1:0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:dpad&&i===12,value:dpad&&i===12?1:0}))});
test('real keyboard, standard Xbox left stick and D-pad, and simulated touchscreen stick all feed the same continuous UP action',()=>{
 const input=new Input();
 const mobile=new MobileControls();
 const update=()=>{
  input.updateGamepad();
  input.setVirtual(input.combineActions(mobile.getActions('playing'),input.getGamepadActions()));
 };
 try{
  const key=(type,code)=>{const e=new Event(type);Object.defineProperty(e,'code',{value:code});window.dispatchEvent(e);};
  key('keydown','ArrowUp');update();assert.ok(input.isDown('up'));
  key('keyup','ArrowUp');update();assert.ok(!input.isDown('up'));
  for(const mode of [{stick:true},{dpad:true}]){
   pad=samplePad(mode);input.gamepadIndex=0;
   for(let i=0;i<240;i++){update();assert.ok(input.isDown('up'));input.flush();}
   pad=samplePad();update();assert.ok(!input.isDown('up'));
  }
  pad=null;mobile.setViewport({width:960,height:540,isMobile:true});
  const {center,radius}=mobile.joystick;
  assert.ok(mobile.handlePointerDown({id:1,x:center.x,y:center.y},'playing'));
  assert.ok(mobile.handlePointerMove({id:1,x:center.x,y:center.y-radius}));
  for(let i=0;i<240;i++){update();assert.ok(input.isDown('up'));input.flush();}
  mobile.handlePointerUp({id:1,x:center.x,y:center.y-radius},'playing');
  update();assert.ok(!input.isDown('up'));
 }finally{input.destroy();mobile.reset();}
});
