import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {buildFrozenRoomPresentation} from '../../src/game/FrozenCoreRoomPresentation.js';
import {frozenCoreRoomCamera,animationLabCamera} from '../../src/game/AnimationLabCamera.js';
const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);const p=buildFrozenRoomPresentation(w);
test('each purpose-built foreground object is a real accessible single-jump obstacle with a safe doorway buffer',()=>{
 const props=l.frozenCoreCampaign.foregroundProps;
 assert.ok(props.length>=60);assert.equal(new Set(props.map(d=>d.id)).size,props.length);
 assert.ok(props.some(d=>d.ref.endsWith('Hospital bed')));
 assert.ok(props.some(d=>d.ref.endsWith('Desk and terminal')));
 assert.ok(props.some(d=>d.ref.endsWith('Waiting bench')));
 for(const d of props){
  const x=d.x/32,y=d.y/32,span=d.w/32;
  assert.equal(d.h,32);assert.ok(d.model.ref);
  assert.equal(l.decals.find(q=>q.id===d.id).w,d.w);
  for(let i=0;i<span;i++){
   assert.equal(l.tiles[y][x+i],'#');
   assert.equal(w.isSolid(x+i,y,{}),true);
   for(let yy=y-3;yy<y;yy++)assert.equal(w.isSolid(x+i,yy,{}),false);
   for(let yy=y-3;yy<=y;yy++)for(let dx=-2;dx<=2;dx++)assert.notEqual(l.tiles[yy][x+i+dx],'D');
  }
 }
});
test('all 262 authored labels are inspected; room groups have bounded cameras at phone and desktop dimensions',()=>{
 assert.equal(l.regions.length,262);
 for(const [width,height] of [[393,240],[1280,720]])for(const room of p.rooms.values()){
  const player={x:(room.minX+.5)*32,y:(room.minY+.5)*32,height:34};
  const camera={x:player.x-width/2,y:player.y-height/2,width,height};
  const view=frozenCoreRoomCamera(camera,player,{...p,id:room.id},animationLabCamera(camera,player,true));
  assert.ok(Number.isFinite(view.x)&&Number.isFinite(view.y)&&view.opticalZoom>=1&&view.opticalZoom<=4.5);
  assert.equal(Math.round(view.width*view.opticalZoom),width);
  assert.equal(Math.round(view.height*view.opticalZoom),height);
  // Where both dimensions fit within the clamped optical range, the
  // entire viewport is backed by the room rather than by its neighbors.
  const left=Math.max(0,(room.minX-1)*32),right=Math.min(w.width*32,(room.maxX+2)*32);
  const top=Math.max(0,(room.minY-1)*32),bottom=Math.min(w.height*32,(room.maxY+2)*32);
  if(view.width<=right-left+1e-6){assert.ok(view.x>=left-1e-6);assert.ok(view.x+view.width<=right+1e-6);}
  if(view.height<=bottom-top+1e-6){assert.ok(view.y>=top-1e-6);assert.ok(view.y+view.height<=bottom+1e-6);}
 }
});

test('the authored doorway landing chooses safe standing-body clearance rather than clipping into a platform',async()=>{
 const {frozenDoorArrival}=await import('../../src/game/FrozenCoreDoorArrival.js');
 const world=new World();world.applyData({width:14,height:9,tileSize:32,tiles:[
 '##############','#.....#......#','#.....#......#','#.....D......#','#.....D......#','#.....D=.....#','#.....D......#','##############','##############']});
 // 34px Rob cannot occupy the exact center of the bottom tile (his feet
 // would be one pixel into the floor). A neighboring platform also blocks
 // the head if he approaches too high.
 const player={x:5.7*32,y:6.5*32,width:22,height:34};
 assert.equal(frozenDoorArrival(world,player,{x:7,y:6},{dx:1,dy:0}),null);
 world.setTile(7,5,'.',{persist:false});
 const pos=frozenDoorArrival(world,player,{x:7,y:6},{dx:1,dy:0});
 assert.ok(pos);assert.ok(pos.y+17<=7*32);
});
test('every actual side of each native door cluster has at least one body-safe arrival',async()=>{
 const {frozenDoorArrival}=await import('../../src/game/FrozenCoreDoorArrival.js');
 const seen=new Set();let sides=0;
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let y=0;y<l.height;y++)for(let x=0;x<l.width;x++){
  if(w.getTile(x,y)!=='D'||seen.has(x+','+y))continue;
  const q=[[x,y]];seen.add(x+','+y);
  for(let i=0;i<q.length;i++)for(const [dx,dy] of dirs){
   const [a,b]=q[i],nx=a+dx,ny=b+dy,k=nx+','+ny;
   if(nx>=0&&ny>=0&&nx<l.width&&ny<l.height&&!seen.has(k)&&w.getTile(nx,ny)==='D'){q.push([nx,ny]);seen.add(k);}
  }
  const dx=Math.max(...q.map(p=>p[0]))-Math.min(...q.map(p=>p[0]))<Math.max(...q.map(p=>p[1]))-Math.min(...q.map(p=>p[1]))?1:0,dy=1-dx;
  for(const sign of [-1,1]){
   let ok=false,real=0;
   for(const [a,b] of q){
    let tx=a+dx*sign,ty=b+dy*sign;
    while(w.getTile(tx,ty)==='D'){tx+=dx*sign;ty+=dy*sign;}
    if(w.roomAtTile(tx,ty)==null)continue;
    real++;
    if(frozenDoorArrival(w,{x:(a+.5)*32,y:(b+.5)*32,width:22,height:34},{x:tx,y:ty},{dx:dx*sign,dy:dy*sign}))ok=true;
   }
   if(real){sides++;assert.ok(ok,'blocked door arrival '+x+','+y+' side '+sign);}
  }
 }
 assert.ok(sides>=640);
});
test('Rob can clear the new beds, consoles and crates in both directions using actual single-jump collision',async()=>{
 const {default:Player}=await import('../../src/entities/Player.js');
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const d of l.frozenCoreCampaign.foregroundProps)for(const dir of [-1,1]){
  const start=dir>0?d.x-48:d.x+d.w+48,target=dir>0?d.x+d.w+42:d.x-42;
  const player=new Player(start,d.y+32-17-.01);
  player.caitBoostReplacesAirJump=true;
  for(let i=0;i<7;i++)player.update(1/60,idle,w,{});
  assert.ok(player.onGround,d.id+' start '+dir);
  const move=dir>0?'right':'left';
  player.update(1/60,{...idle,isDown:k=>k===move,wasPressed:k=>k==='jump'},w,{});
  for(let i=0;i<120;i++){
   const dx=target-player.x,go=dx*dir>12;
   player.update(1/60,{...idle,isDown:k=>go&&k===move},w,{});
   if(i>10&&player.onGround&&dir*(player.x-target)>-12)break;
  }
  assert.ok(dir*(player.x-target)>-12&&player.onGround,d.id+' '+dir+' pos '+player.x+' intended '+target);
  assert.equal(player.health,5);
 }
});
test('an obstructed aperture uses the nearest safe location on the far side rather than bouncing',async()=>{
 const {findFrozenDoorPassage}=await import('../../src/game/FrozenCoreDoorArrival.js');
 const world=new World();world.applyData({width:14,height:9,tileSize:32,tiles:[
 '##############','#.....#......#','#.....#......#','#.....D......#','#.....D......#','#.....D=.....#','#.....D......#','##############','##############']});
 const source=world.roomAtTile(5,6);
 const got=findFrozenDoorPassage(world,{x:5.7*32,y:6.5*32,width:22,height:34},
 {horizontal:false,tiles:[3,4,5,6].map(y=>({x:6,y}))},{x:6,y:6},{dx:1,dy:0},source);
 assert.ok(got);assert.equal(got.exitDir.dx,1);assert.equal(got.deferredAlignment,true);
 assert.notEqual(world.roomAtTile(got.target.x,got.target.y),source);
});
