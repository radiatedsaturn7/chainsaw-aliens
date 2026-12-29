import MobileControls from '../ui/MobileControls.js';
import {getPortraitHandheldLayout,getLandscapeHandheldLayout} from '../ui/shared/canvasViewportLayout.js';
import {clamp} from './shooterData.js';

// Use the same hardware geometry and pointer ownership as Level/Race playtests.
export class ShooterControls {
  constructor(game){this.game=game;this.mobile=new MobileControls();this.layout=null;this.viewportKey='';this.previous={};}
  reset(){this.mobile.reset();this.previous={};}
  sync(width,height){
    const input=this.game.input;
    const physical=typeof input?.gamepadConnected==='boolean'?input.gamepadConnected:Boolean(input?.isGamepadConnected?.());
    const touch=Boolean(this.game.deviceIsMobile||this.game.isMobile)&&!physical;
    const key=`${width}:${height}:${touch}`;
    if(key===this.viewportKey)return this.layout;
    this.reset();this.viewportKey=key;
    this.layout=touch?(height>=width?getPortraitHandheldLayout(width,height):getLandscapeHandheldLayout(width,height)):null;
    this.mobile.setViewport({width,height,isMobile:touch,controlsBounds:this.layout?.controlsDeck,controlsLayout:this.layout});
    return this.layout;
  }
  read(input){
    const touch=this.mobile.getActions('playing'),pad=input?.getGamepadActions?.()||{},axes=input?.getGamepadAxes?.()||{};
    const key=code=>Boolean(input?.isDownCode?.(code));
    const pressed=code=>Boolean(input?.wasPressedCode?.(code));
    const edge=(id,value)=>{const next=Boolean(value),result=next&&!this.previous[id];this.previous[id]=next;return result;};
    const up=key('ArrowUp')||key('KeyW')||pad.dpadUp||touch.up;
    const down=key('ArrowDown')||key('KeyS')||pad.dpadDown||touch.down;
    const left=key('ArrowLeft')||key('KeyA')||pad.dpadLeft||touch.left;
    const right=key('ArrowRight')||key('KeyD')||pad.dpadRight||touch.right;
    return {
      x:clamp(Number(Boolean(right))-Number(Boolean(left))+(axes.leftX||0),-1,1),
      y:clamp(Number(Boolean(down))-Number(Boolean(up))+(axes.leftY||0),-1,1),
      navUp:pressed('ArrowUp')||pressed('KeyW')||Boolean(input?.wasGamepadPressed?.('dpadUp')),
      navDown:pressed('ArrowDown')||pressed('KeyS')||Boolean(input?.wasGamepadPressed?.('dpadDown')),
      shoot:key('KeyG')||pad.gamepadA||(axes.rightTrigger||0)>.2||(pad.attack&&!pad.gamepadB)||touch.jump||this.mobile.isActionHeld('jump')||false,
      powerup:key('KeyR')||pad.gamepadB||pad.gamepadX||touch.attack||false,
      pause:edge('pause',pad.gamepadStart||pad.pause)||pressed('Escape')||pressed('KeyP')||Boolean(touch.pause),
      exit:edge('exit',pad.gamepadSelect||pad.cancel)||Boolean(touch.nextWeapon),
      confirm:edge('confirm',pad.gamepadA)||pressed('Enter')||pressed('KeyG')||Boolean(touch.jump),
      back:edge('back',pad.gamepadB)||pressed('Backspace')||pressed('KeyR')||edge('touch-back',touch.attack)
    };
  }
  pointerDown(p){return this.mobile.handlePointerDown(p,'playing');}
  pointerMove(p){return this.mobile.handlePointerMove(p);}
  pointerUp(p){return this.mobile.handlePointerUp(p,'playing');}
  draw(ctx){this.mobile.draw(ctx,'playing');}
}
