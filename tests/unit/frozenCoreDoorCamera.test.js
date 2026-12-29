import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = Object.assign(new EventTarget(), { location: { search: '' } });
const { default: GameCore } = await import('../../src/game/GameCore.js');
const { default: Camera } = await import('../../src/game/Camera.js');

function fixture({frozen = true, reverse = false} = {}) {
  const camera = new Camera(320, 320);
  camera.x = reverse ? 336 : 0;
  camera.y = 0;
  const game = Object.assign(Object.create(GameCore.prototype), {
    player: {x: (reverse ? 12.6 : 9.4) * 32, y: 5.5 * 32, vx: reverse ? -240 : 240, vy: 0, speed: 240},
    camera, abilities: {}, doorCooldown: 0, frozenCore: frozen ? {} : null,
    world: {
      width: 30, height: 16, tileSize: 32,
      getTile(x, y) { return x === 10 || x === 11 ? 'D' : '.'; },
      isSolid() { return false; }, isDoorLocked() { return false; },
      roomAtTile(x) { return x < 10 ? 0 : x > 11 ? 1 : null; },
      getRoomBounds(id) { return id === 0 ? {minX: 1, maxX:9,minY:1,maxY:9} : id === 1 ? {minX:12,maxX:20,minY:1,maxY:9} : null; }
    },
    getRoomDoorTiles: () => [{x:10,y:5},{x:11,y:5}],
  });
  const input = {isDown: name => name === (reverse ? 'left' : 'right')};
  return {game, input};
}

for (const reverse of [false,true]) {
  test('native room passage arrives continuously at destination clamp (' + (reverse ? 'west' : 'east') + ')', () => {
    const {game,input} = fixture({reverse});
    assert.equal(game.startDoorTransition(reverse?11:10,5,input),true);
    const passage = game.doorTransition;
    assert.ok(passage.cameraPassage);
    const from = passage.cameraPassage.from.x, to = passage.cameraPassage.to.x;
    assert.notEqual(from,to);
    const cameraHistory = [];
    for(let i=0;i<120 && (game.doorTransition || game.roomCameraPassage);i++){
      game.updateDoorTransition(1/60);
      assert.equal(game.followDoorCamera(1/60),true);
      cameraHistory.push(game.camera.x);
    }
    assert.equal(game.doorTransition,null);
    assert.equal(game.camera.x,to);
    assert.ok(cameraHistory.every((x,i) => i === 0 || (reverse ? x <= cameraHistory[i-1] : x >= cameraHistory[i-1])));
    assert.ok(Math.abs(cameraHistory[0]-from)<Math.abs(to-from)*.04);
    const dest = game.getRoomCameraBounds(reverse?0:1);
    assert.ok(game.camera.x>=dest.minX && game.camera.x<=dest.maxX);
    assert.equal(game.player.x,passage.to.x);
  });
}
test('legacy levels retain the normal door camera', () => {
  const {game,input} = fixture({frozen:false});
  assert.equal(game.startDoorTransition(10,5,input),true);
  assert.equal(game.followDoorCamera(1/60),false);
});

test('a screen-wide camera move is completely masked by the door fade',async()=>{
 const {frozenDoorFade}=await import('../../src/game/FrozenCoreRoomPresentation.js');
 const {game,input}=fixture();
 game.camera.x=-832; // 1184 pixels to the next clamp
 assert.equal(game.startDoorTransition(10,5,input),true);
 const p=game.doorTransition;
 assert.ok(game.roomCameraPassage.duration>.8);
 assert.equal(p.duration,game.roomCameraPassage.duration, "full door transition includes an opening beat and camera settle");
 let previous=game.camera.x, visibleMotion=0;
 while(game.doorTransition||game.roomCameraPassage){
   game.updateDoorTransition(1/60);
   game.followDoorCamera(1/60);
   if(frozenDoorFade(Math.min(1,p.progress/p.duration))<.999)visibleMotion=Math.max(visibleMotion,Math.abs(game.camera.x-previous));
   previous=game.camera.x;
 }
 assert.ok(visibleMotion<4, 'visible camera step '+visibleMotion);
});

test('cutscene framing includes all opening characters and pans to the breach', async () => {
 const {frozenCoreCinematicCamera,cameraWorldToScreen}=await import('../../src/game/AnimationLabCamera.js');
 const world={width:786,height:58,tileSize:32};
 const chapter={scene:2,config:{points:{table:{x:119,y:25},cait:{x:125,y:24}},gates:{exit:{x:136,w:1}}}};
 for(const camera of [{width:1280,height:760},{width:393,height:760}]){
   const v=frozenCoreCinematicCamera(camera,chapter,world);
   const rob=cameraWorldToScreen(v,(118.15)*32,26.5*32);
   const cait=cameraWorldToScreen(v,126*32,25*32);
   assert.ok(rob.x>0&&rob.x<camera.width);
   assert.ok(cait.x>0&&cait.x<camera.width);
   assert.ok(rob.y<camera.height*.70);
   chapter.scene=11.9;
   const late=frozenCoreCinematicCamera(camera,chapter,world);
   const breach=cameraWorldToScreen(late,137*32,25*32);
   assert.ok(breach.x>0&&breach.x<camera.width);
   chapter.scene=2;
 }
});

test('native shutter reaches fully open before the crossing, remains open, then closes and respects locks',()=>{
 const player={x:3.2*32,y:4.5*32},world={
  width:12,height:8,tileSize:32,scene3d:{enabled:true,tileStyle:'lab-blue'},
  getTile(x,y){return x===5&&y>=2&&y<=5?'D':'.';},isDoorLocked(){return this.locked===true;}
 };
 const game=Object.assign(Object.create(GameCore.prototype),{player,world,frozenCore:{},doorVisualStates:new Map(),doorTransition:null});
 const key=game.getDoorClusterAtTile(5,4).key;
 for(let i=0;i<10;i++)game.updateDoorVisualStates(1/60);
 assert.equal(game.getDoorVisualState(key).open,0);
 player.x=4*32;
 for(let i=0;i<10;i++)game.updateDoorVisualStates(1/60);
 assert.equal(game.getDoorVisualState(key).open,1);
 game.doorTransition={clusterKey:key};player.x=10*32;
 for(let i=0;i<20;i++)game.updateDoorVisualStates(1/60);
 assert.equal(game.getDoorVisualState(key).open,1);
 game.doorTransition=null;
 for(let i=0;i<20;i++)game.updateDoorVisualStates(1/60);
 assert.equal(game.getDoorVisualState(key).open,0);
 world.locked=true;player.x=4*32;
 for(let i=0;i<20;i++)game.updateDoorVisualStates(1/60);
 assert.equal(game.getDoorVisualState(key).open,0);
});

// Actual GameCore start/transition/follow methods through the production
// frame coordinator, including a damage/debug slow-motion window.
for(const scale of [.25,.5,1]){
 test('frozen native passage camera remains masked at simulation scale '+scale,async()=>{
  const {advanceDoorPassageFrame,frozenDoorFade}=await import('../../src/game/FrozenCoreRoomPresentation.js');
  const {game,input}=fixture();
  game.camera.x=-832;
  assert.equal(game.startDoorTransition(10,5,input),true);
  const passage=game.doorTransition;
  game.updateEffects=()=>{};game.updateRoomCameraBounds=()=>{};
  game.minimap={update(){}};game.input={flush(){}};
  let previous=game.camera.x;
  for(let i=0;i<500&&game.doorTransition;i++){
   advanceDoorPassageFrame(game,1/60,scale);
   const ratio=passage.progress/passage.duration;
   // Boundary frames may span the precise .70 reveal onset by one dt;
   // any resulting displacement must be subpixel, not a screen-wide pan.
   if(frozenDoorFade(ratio)<.999)assert.ok(Math.abs(game.camera.x-previous)<4,'visible camera moved '+(game.camera.x-previous));
   if(game.roomCameraPassage)assert.equal(game.roomCameraPassage.elapsed,passage.progress);
   previous=game.camera.x;
  }
  assert.equal(game.doorTransition,null);
  assert.equal(game.roomCameraPassage,null);
  assert.equal(game.camera.x,passage.cameraPassage.to.x);
  assert.equal(game.player.x,passage.to.x);
 });
}
