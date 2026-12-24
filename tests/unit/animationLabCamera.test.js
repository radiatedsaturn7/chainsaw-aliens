import test from 'node:test';
import assert from 'node:assert/strict';
import {animationLabCamera,cameraWorldToScreen} from '../../src/game/AnimationLabCamera.js';
import {levelSceneCamera,projectLevelSceneRect} from '../../src/model3d/LevelScene3D.js';

const player={x:600,y:645,height:54};
const camera={x:20,y:0,width:1024,height:720};
test('framing leaves regular play and tight portrait viewports unchanged',()=>{
  assert.equal(animationLabCamera(camera,player,false),camera);
  const portrait={...camera,width:393,height:760};
  assert.equal(animationLabCamera(portrait,player,true),portrait);
  const shallow={...camera,height:330};
  assert.equal(animationLabCamera(shallow,player,true),shallow);
});
test('desktop crop magnifies equally, without mutating the original follow view',()=>{
  const input={...camera};
  const view=animationLabCamera(camera,player,true);
  assert.equal(view.opticalZoom,1.52);
  assert.equal(camera.width/input.width,1);
  assert.deepEqual(camera,input);
  assert.ok(Math.abs(view.width*view.opticalZoom-camera.width)<1e-9);
  assert.ok(Math.abs(view.height*view.opticalZoom-camera.height)<1e-9);
  const a=cameraWorldToScreen(view,player.x,player.y);
  const b=cameraWorldToScreen(view,player.x+75,player.y-75);
  assert.ok(Math.abs(b.x-a.x-75*1.52)<1e-9);
  assert.ok(Math.abs(b.y-a.y+75*1.52)<1e-9);
});
test('feet remain inside the cropped frame on ramps and during camera lag',()=>{
  for(const x of [-250,650,1100,1300])for(const y of [-300,110,590,640,720,830]){
    const pose={...player,x,y};
    const view=animationLabCamera(camera,pose,true);
    const f=cameraWorldToScreen(view,x,y+pose.height/2);
    assert.ok(f.y>=.36*camera.height-1e-9 && f.y<=.91*camera.height+1e-9);
    assert.ok(f.x>=.22*camera.width-1e-9 && f.x<=.78*camera.width+1e-9);
  }
});
test('optical crop keeps perspective depth scale while changing focal framing',()=>{
  const focused=animationLabCamera(camera,player,true);
  const normal=levelSceneCamera(camera),zoomed=levelSceneCamera(focused);
  assert.ok(Math.abs(zoomed.distance-normal.distance)<1e-9);
  assert.ok(zoomed.fov<normal.fov);
  for(const depth of [-400,0,30]){
    const rect={x:360,y:400,w:32,h:80,depth};
    const a=projectLevelSceneRect(rect,camera), b=projectLevelSceneRect(rect,focused);
    assert.ok(Math.abs(a.w-b.w)<1e-9 && Math.abs(a.h-b.h)<1e-9);
  }
});
