import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceDoorPassageFrame,frozenDoorFade,frozenDoorMovement,frozenDoorCameraProgress} from '../../src/game/FrozenCoreRoomPresentation.js';

for(const [scale,label] of [[.25,'damage slow motion'],[.5,'debug slow motion'],[1,'normal speed']]){
 test('Frozen Core synchronizes actual passage frame at '+label,()=>{
  const duration=1.05,from=0,to=1280;
  let cameraTime=0,playerTime=0,effectsTime=0,frames=0;
  const g={frozenCore:{},doorTransition:{progress:0,duration},player:{x:0},
   camera:{x:from,follow(){assert.fail('ordinary follow during isolated crossing');}},cameraBounds:null,
   updateDoorTransition(step){
    playerTime=Math.min(duration,playerTime+step);
    this.player.x=from+(to-from)*frozenDoorMovement(playerTime/duration);
    if(playerTime>=duration)this.doorTransition=null;
   },
   updateEffects(step){effectsTime+=step;},
   updateRoomCameraBounds(){},
   followDoorCamera(step){cameraTime=Math.min(duration,cameraTime+step);this.camera.x=from+(to-from)*frozenDoorCameraProgress(cameraTime/duration);return true;},
   minimap:{update(){}},input:{flush(){frames++;}}
  };
  let previous=0,previousRatio=0;
  while(g.doorTransition){
   advanceDoorPassageFrame(g,1/60,scale);
   assert.ok(Math.abs(cameraTime-playerTime)<1e-9,'camera and crossing clocks must match');
   const ratio=playerTime/duration;
   if(g.camera.x!==previous){
    assert.ok(ratio>.43&&previousRatio<.70,'camera traveled on a frame entirely outside blackout');
    if(ratio<=.70)assert.equal(frozenDoorFade(ratio),1);
   }
   if(ratio<=.43)assert.equal(g.camera.x,from);
   if(ratio>=.70)assert.equal(g.camera.x,to);
   previous=g.camera.x;previousRatio=ratio;
   assert.ok(frames<300);
  }
  assert.equal(g.camera.x,to);assert.equal(g.player.x,to);assert.ok(effectsTime>=duration);
 });
}
test('legacy passage keeps nonisolated real-time camera behavior',()=>{
 const calls=[];
 advanceDoorPassageFrame({frozenCore:null,player:{},updateDoorTransition:dt=>calls.push(['move',dt]),updateEffects:dt=>calls.push(['fx',dt]),updateRoomCameraBounds(){calls.push(['bounds']);},followDoorCamera(dt){calls.push(['pan',dt]);return false;},camera:{follow(_,dt){calls.push(['follow',dt]);}},minimap:{update(){}},input:{flush(){}}},.08,.25);
 assert.deepEqual(calls,[['move',.02],['fx',.02],['bounds'],['pan',.08],['follow',.08]]);
});
