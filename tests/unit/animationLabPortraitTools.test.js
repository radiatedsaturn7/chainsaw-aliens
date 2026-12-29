import test from 'node:test';
import assert from 'node:assert/strict';
import {getPortraitHandheldLayout} from '../../src/ui/shared/canvasViewportLayout.js';
import {animationLabPortraitTools,animationLabPortraitToolAt} from '../../src/ui/AnimationLabPortraitTools.js';

const weapons=[{label:'Chainsaw',available:true},{label:'Flamethrower',available:true}];
test('portrait Lab has tappable tools in the unused bezel without covering game or D-pad',()=>{
 for(const [w,h] of [[320,568],[360,640],[390,780],[412,915]]){
  const layout=getPortraitHandheldLayout(w,h);
  const buttons=animationLabPortraitTools(layout,weapons);
  assert(buttons);
  for(const [i,b] of buttons.entries()){
   assert(b.h>=44&&b.w>=44);
   assert(b.y>=layout.screen.y+layout.screen.h&&b.y+b.h<layout.controlsDeck.y);
   assert(b.x>=layout.screen.x&&b.x+b.w<=layout.screen.x+layout.screen.w);
   assert(!i||b.x>buttons[i-1].x+buttons[i-1].w);
   assert.equal(animationLabPortraitToolAt(buttons,b.x+b.w/2,b.y+b.h/2),b);
  }
  assert.equal(animationLabPortraitToolAt(buttons,layout.screen.x+3,layout.screen.y+3),null);
  assert.equal(animationLabPortraitToolAt(buttons,layout.dpad.x+3,layout.dpad.y+3),null);
 }
});
test('insufficient space and unavailable weapons do not expose dead touch controls',()=>{
 assert.equal(animationLabPortraitTools(getPortraitHandheldLayout(320,415),weapons),null);
 const b=animationLabPortraitTools(getPortraitHandheldLayout(390,780),[weapons[0],{...weapons[1],available:false}]);
 assert.equal(animationLabPortraitToolAt(b,b[1].x+10,b[1].y+10),null);
 assert.equal(animationLabPortraitToolAt(b,b[2].x+20,b[2].y+20).id,'stop');
 assert.equal(animationLabPortraitTools(null,weapons),null);
});
