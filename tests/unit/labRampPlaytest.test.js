import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombatTestLevel,COMBAT_ARENA_NAME} from '../../src/combat/CombatTestArena.js';
import {addAnimationLabRooms} from '../../src/model3d/AnimationLabRooms.js';
import {ENVIRONMENT_SCENERY as ASSETS} from '../../src/model3d/EnvironmentSceneryModels.js';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import FriendlyCompanion from '../../src/entities/FriendlyCompanion.js';

function towerRamp(level){
 const tower=level.combatTest.rooms.find(room=>room.id==='tower');
 return {start:tower.minX/level.tileSize+21,row:tower.floorY/level.tileSize-1,tower};
}
function sampleMotion(level,left,right,floor,dir,Ctor,{air=false}={}){
 const world=new World();world.applyData(level);
 const p=new Ctor(dir>0?left:right,floor-17-(air?49:0));
 p.onGround=!air;
 const records=[];
 const input={isDown:key=>key===(dir>0?'right':'left'),wasPressed:()=>false,isGamepadDown:()=>false,wasGamepadPressed:()=>false,getGamepadAxes:()=>({leftX:0,leftY:0})};
 // Both the player and FriendlyCompanion use the same gameplay controller /
 // collision path after input dispatch. Hold fixed input here to isolate it
 // from companion pathfinding.
 for(let i=0;i<85;i++){
  Player.prototype.update.call(p,1/60,input,world,{});
  records.push({x:p.x,feet:p.y+p.height/2,ground:p.onGround,wall:p.onWall,vy:p.vy});
  if(dir>0?p.x>right:p.x<left)break;
 }
 return records;
}
function checkMotion(samples,{low,high,dir,right,left}){
 const last=samples.at(-1);
 assert.ok(dir>0?last.x>right:last.x<left,JSON.stringify(last));
 assert.ok(Math.abs(last.feet-low)<1,JSON.stringify(last));
 const contacts=samples.filter(p=>p.ground);
 assert.ok(Math.abs(Math.min(...contacts.map(p=>p.feet))-high)<1,
   'at least one grounded sample must be on the elevated platform');
 assert.ok(!samples.some(p=>p.wall), 'the joined ramp is not a wall');
}
test('stock Tower Yard shows actual tile ramps and they can be walked in both directions',()=>{
 const level=createCombatTestLevel(),size=level.tileSize,{start,row,tower}=towerRamp(level);
 assert.equal(level.tiles[row].slice(start,start+5),'^###v');
 assert.ok(!level.decals.some(p=>p.id.startsWith('lab-room-tower-ramp')||p.id==='lab-room-tower-tile-745'));
 const left=start*size-33,right=(start+5)*size+33;
 for(const Ctor of [Player,FriendlyCompanion])for(const dir of [-1,1])for(const air of [false,true]){
  const samples=sampleMotion(level,left,right,tower.floorY,dir,Ctor,{air});
  checkMotion(samples,{low:tower.floorY,high:tower.floorY-size,dir,left,right});
 }
});
test('authored Ramp Up and Down tiles climb and descend, preserving continuous floor contact',()=>{
 const size=32,high=6*size,low=8*size,left=3.8*size,right=11.2*size;
 const rows=Array.from({length:11},(_,y)=>Array.from({length:16},(_,x)=>y>=8||x===0||x===15?'#':'.'));
 rows[7][5]='^';rows[6][6]='^';rows[7][6]='#';
 for(let x=7;x<=8;x++){rows[6][x]='#';rows[7][x]='#';}
 rows[6][9]='v';rows[7][9]='#';rows[7][10]='v';
 const level={name:COMBAT_ARENA_NAME,tileSize:size,width:16,height:11,spawn:{x:2,y:6},tiles:rows.map(r=>r.join(''))};
 for(const Ctor of [Player,FriendlyCompanion])for(const dir of [-1,1]){
  const samples=sampleMotion(level,left,right,low,dir,Ctor);
  const bounded=samples.filter(p=>p.x>left&&p.x<right);
  assert.ok(bounded.every(p=>p.ground),'grounded traversal must not turn into a fall');
  assert.ok(bounded.some(p=>p.feet>high+1&&p.feet<low-1),'must follow the diagonal surface instead of stair-stepping');
  checkMotion(samples,{low,high,dir,left,right});
 }
});
function oldTower({editTile=false,moveDecal=false}={}){
 const level=createCombatTestLevel(),{start,row,tower}=towerRamp(level);
 level.tiles[row]=level.tiles[row].slice(0,start)+(editTile?'..#..':'.....')+level.tiles[row].slice(start+5);
 for(const [kind,offset] of [['rampUp',685],['tile',745],['rampDown',805]]){
  const ref=ASSETS[kind];level.decals.push({id:'lab-room-tower-'+kind+'-'+offset,name:ref,model:{ref},
   x:tower.minX+offset+(moveDecal&&kind==='rampUp'?2:0),y:tower.floorY-65,w:65,h:65,baseW:65,baseH:65,depth:-50,rotation:0,anchor:'bottom',labTheme:true});
 }
 return {level,start,row};
}
test('loading a saved stock lab upgrades the untouched display; painted tiles and moved scenery stay authored',()=>{
 const {level,start,row}=oldTower();
 addAnimationLabRooms(level);assert.equal(level.tiles[row].slice(start,start+5),'^###v');
 assert.ok(!level.decals.some(p=>p.id==='lab-room-tower-rampUp-685'));
 const saved=JSON.stringify(level);addAnimationLabRooms(level);assert.equal(JSON.stringify(level),saved,'migration is one-time');
 for(const edit of [{editTile:true},{moveDecal:true}]){
  const {level}=oldTower(edit),before=JSON.stringify(level);
  addAnimationLabRooms(level);assert.equal(JSON.stringify(level),before,'never overwrite edited authored tiles or placements');
 }
});

test('autonomous companion reaches the other side of the Tower ramps and does not get stuck',async()=>{
 const level=createCombatTestLevel(),size=level.tileSize,{start,tower}=towerRamp(level);
 const world=new World();world.applyData(level);
 for(const dir of [-1,1]){
  const from=dir>0?start*size-48:(start+5)*size+48;
  const to=dir>0?(start+5)*size+82:start*size-82;
  const player=new Player(to,tower.floorY-17),companion=new FriendlyCompanion(from,tower.floorY-17);
  player.onGround=companion.onGround=true;
  let frame=0,highestGround=tower.floorY;
  companion.getNowMs=()=>frame*1000/60;
  for(;frame<170;frame++){
   companion.update(1/60,world,{},{player,enemies:[],elevatorPlatforms:[]});
   await Promise.resolve(); // scheduled autonomous path planning
   if(companion.onGround)highestGround=Math.min(highestGround,companion.y+companion.height/2);
  }
  assert.ok(dir>0?companion.x>(start+5)*size:companion.x<start*size,'companion crosses both ramps');
  assert.ok(highestGround<=tower.floorY-size+.1,'companion gets grounded on elevated platform');
  assert.ok(companion.onGround);
 }
});
