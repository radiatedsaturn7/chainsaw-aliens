import {addShaftEnvelope} from './FrozenCoreShaftEnvelope.js';
// The cold storage under the Machine Core creates a second ring below the
// first. The pump switch opens an optional, much shorter cross-shaft route.
// The two shafts remain ordinary native hatches, grates and fall spaces.
export const MACHINE_DEPTH_SPACES=Object.freeze([
 ['west-shaft','Machine Core — Waste Heat Shaft',[786,56,17,24],[795,78]],
 ['coolant','Machine Core — Coolant Exchange',[804,72,20,8],[814,79]],
 ['east-shaft','Machine Core — Condenser Shaft',[825,56,19,24],[834,78]],
 ['service','Machine Core — Service Cache',[804,56,10,8],[810,63]],
 ['control','Machine Core — Isolation Control',[815,56,9,8],[820,63]],
]);
export function addFrozenCoreMachineDepths(level){
 const n=level.tileSize,tiles=level.tiles.map(row=>[...row]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of MACHINE_DEPTH_SPACES)fill(x,x+w,y,y+h);
 for(const [a,b] of [[797,801],[837,841]])fill(a,b,55,56,'D');
 for(const x of [803,824]){
  fill(x,x+1,76,80,'D');fill(x,x+1,60,64,'D');
 }
 // Native switch-operated debris shutter; accessible only from control
 // room on this level, not from either adjacent upper or lower floor.
 fill(814,815,60,64,'U');tiles[63][820]='T';
 for(const y of [58,61,64,67,70,73,76]){
  fill(y===64?793:795,803,y,y+1,'=');
  fill(y===64?825:833,842,y,y+1,'=');
 }
 tiles[63][810]='S';tiles[79][814]='S';
 // A shallow cold-water pocket in the reservoir with a dry overhead
 // walkway. The two entrance landings are on the original solid floor.
 fill(808,813,80,82,'~');fill(808,813,78,79,'=');
 level.enemies.push({type:'husk',x:792,y:78,respawnOnRoomEntry:false},
  {type:'husk',x:818,y:78,respawnOnRoomEntry:false},{type:'husk',x:838,y:78,respawnOnRoomEntry:false});
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'machine-depth-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of MACHINE_DEPTH_SPACES){
  const [x,y,w,h]=rect;
  level.regions.push({id:'frozen-machine-depth-'+id,name,rect:[...rect],color:'#786b80'});
  level.frozenCoreCampaign.rooms.push({id:'machine-core-depth',section:'machine-depth-'+id,name,biome:'machine-core',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[786,17],[825,19]]){
  addShaftEnvelope(level,'machine-depth-shaft-envelope-'+x,x-3,w+6,30,83,-250);
  for(const f of [64,72,80]){
   art('shaft-back-'+x+'-'+f,'Blue Lab — Wall bay',x,w,8,f,-200);
   art('shaft-gantry-'+x+'-'+f,'Frozen Core — Service gantry',x,w,8,f,-115);
   art('shaft-cables-'+x+'-'+f,'Dark Props — Hanging cables',x+1.4,1.2,6.5,f,-80);
   art('shaft-light-'+x+'-'+f,'Dark Props — Caged wall lamp',x+5,1,1.4,f-3,-55);
  }
 }
 art('exchange','Frozen Core — Thermal research lab',804,20,8,80,-165);
 art('coolant-pipe','Blue Lab — Foreground pipe',806,15,1.1,74,-75);
 art('pump','Frozen Core — Copper relay stack',815,5,6,80,-63);
 art('cache-wall','Dark Scenery — Loading dock',804,10,8,64,-150);
 art('cache-crate','Dark Props — Cargo crate',805.5,2,1.6,64,-44);
 art('cache-save','Dark Props — Emergency call box',810,1.25,1.8,64,-45);
 art('control-wall','Frozen Core — Ribbed switchgear bay',815,9,8,64,-155);
 art('control-relay','Frozen Core — Copper relay stack',816,3.5,5,64,-55);
 art('isolator','Dark Props — Emergency call box',820,1.3,1.8,64,-35);
 art('coolant-save','Dark Props — Emergency call box',814,1.1,1.7,80,-35);
 return {...level,tiles:tiles.map(row=>row.join(''))};
}
