// Render-only room partition, independent from gameplay locks, spawns and
// collisions. Merge across passable one-way platforms, never across D doors.
const cache=new WeakMap();
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const smooth=v=>{const k=clamp(v,0,1);return k*k*(3-2*k);};
export function frozenDoorFade(t){
 if(t<.18)return 0;
 if(t<.43)return smooth((t-.18)/.25);
 if(t<.70)return 1;
 return 1-smooth((t-.70)/.30);
}
export function frozenDoorMovement(t){return smooth((t-.18)/.44);}
export function frozenDoorCameraProgress(t){return smooth((t-.43)/.27);}
export function buildFrozenRoomPresentation(world){
 const topology=world?.roomIndexByTile;if(!topology?.length)return null;
 if(cache.has(topology))return cache.get(topology);
 const {width,height}=world,size=world.tileSize||32;
 const parent=world.rooms.map((_,i)=>i);
 const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
 const join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a;};
 // A deck may divide enemy-spawn regions without being a room wall.
 const seen=new Set();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(!world.getTileProperties?.(x,y)?.oneWay||seen.has(y*width+x))continue;
  const q=[[x,y]],ids=new Set();seen.add(y*width+x);
  for(let i=0;i<q.length;i++)for(const [dx,dy] of dirs){
   const nx=q[i][0]+dx,ny=q[i][1]+dy;
   if(nx<0||ny<0||nx>=width||ny>=height)continue;
   const id=world.roomAtTile(nx,ny);
   if(id!=null)ids.add(id);
   else if(world.getTileProperties?.(nx,ny)?.oneWay&&!seen.has(ny*width+nx)){seen.add(ny*width+nx);q.push([nx,ny]);}
  }
  const list=[...ids];for(let i=1;i<list.length;i++)join(list[0],list[i]);
 }
 const groupAt=(x,y)=>{const r=world.roomAtTile(x,y);return r==null?null:find(r);};
 const rooms=new Map();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const id=groupAt(x,y);if(id==null)continue;
  let room=rooms.get(id);if(!room){room={id,minX:x,maxX:x,minY:y,maxY:y};rooms.set(id,room);}
  room.minX=Math.min(room.minX,x);room.maxX=Math.max(room.maxX,x);room.minY=Math.min(room.minY,y);room.maxY=Math.max(room.maxY,y);
 }
 // Actual flood-fill silhouette + one tile of its physical shell/door.
 // Neighboring room interiors are excluded even inside overlapping bounds.
 const visible=(id,x,y)=>{
  if(x<0||y<0||x>=width||y>=height)return false;
  const here=groupAt(x,y);if(here!==null)return here===id;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&groupAt(x+dx,y+dy)===id)return true;
  return false;
 };
 const runs=new Map();
 function getRoomRuns(id){
  if(runs.has(id))return runs.get(id);const r=rooms.get(id),out=[];if(!r)return out;
  for(let y=Math.max(0,r.minY-1);y<=Math.min(height-1,r.maxY+1);y++){
   let start=-1;
   for(let x=Math.max(0,r.minX-1);x<=Math.min(width,r.maxX+2);x++){
    const on=x<=r.maxX+1&&visible(id,x,y);
    if(on&&start<0)start=x;
    else if(!on&&start>=0){out.push({x:start*size,y:y*size,w:(x-start)*size,h:size});start=-1;}
   }
  }runs.set(id,out);return out;
 }
 // Actual door-neighbor pairings; do not fit across inaccessible air above
 // the ceiling, only across a genuine door opening.
 const doorAxes=new Map();
 const across=(x,y,dx,dy)=>{
  for(let i=1;i<=6;i++){
   const nx=x+i*dx,ny=y+i*dy;if(nx<0||ny<0||nx>=width||ny>=height)return null;
   if(world.getTile(nx,ny)!=='D')return groupAt(nx,ny);
  }return null;
 };
 const pair=(a,b)=>a<b?a+':'+b:b+':'+a;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(world.getTile(x,y)!=='D')continue;
  for(const [dx,dy,axis] of [[1,0,1],[0,1,2]]){
   const a=across(x,y,-dx,-dy),b=across(x,y,dx,dy);
   if(a==null||b==null||a===b)continue;
   const key=pair(a,b);doorAxes.set(key,(doorAxes.get(key)||0)|axis);
  }
 }
 const axisBetween=(a,b)=>doorAxes.get(pair(a,b))||0;
 const ownership=new WeakMap();
 const physicalProps=new Set((world.data?.frozenCoreCampaign?.foregroundProps||[]).map(p=>p.id));
 const preferredEntrance=new Set(['frozen-core-cave-entry-portal','frozen-core-tower-office-threshold','frozen-core-office-tower-foreshadow','frozen-core-core-snow-threshold','frozen-core-cave-exit-portal','frozen-core-cave-approach','frozen-core-cave-exit-foreshadow']);
 function placement(p){
  if(ownership.has(p))return ownership.get(p);
  const x=Number(p.x)||0,y=Number(p.y)||0,w=Math.max(1,Number(p.w)||1),h=Math.max(1,Number(p.h)||1),counts=new Map();
  if(physicalProps.has(p.id)){
   // Collision footprints are solids rather than room interiors. Attribute
   // furniture to the traversable room immediately above its fitted mesh;
   // never move the artwork away from its physical obstacle.
   const top=Math.floor(y/size)-1,cx=Math.floor((x+w*.5)/size),owner=groupAt(cx,top);
   if(owner!=null){const r={owner,placement:p};ownership.set(p,r);return r;}
  }
  for(let ty=Math.max(0,Math.floor(y/size));ty<Math.min(height,Math.ceil((y+h)/size));ty++)for(let tx=Math.max(0,Math.floor(x/size));tx<Math.min(width,Math.ceil((x+w)/size));tx++){
   const id=groupAt(tx,ty);if(id==null)continue;
   const area=Math.max(0,Math.min(x+w,(tx+1)*size)-Math.max(x,tx*size))*Math.max(0,Math.min(y+h,(ty+1)*size)-Math.max(y,ty*size));
   counts.set(id,(counts.get(id)||0)+area);
  }
  const anchorX=x+w*(preferredEntrance.has(p.id) ? .22 : .5);
  // Assign floor-mounted props to their floor. Keep one complete gantry in
  // its own room instead of reusing the other half in the neighboring set.
  let owner=null;
  for(let dy=0;dy<Math.min(h,3*size)&&owner==null;dy+=size*.5)owner=groupAt(Math.floor(anchorX/size),Math.floor((y+h-1-dy)/size));
  const sorted=[...counts].sort((a,b)=>b[1]-a[1]);
  if(owner==null)owner=sorted[0]?.[0]??null;
  if(owner==null){let distance=Infinity;for(const r of rooms.values()){
   const cx=anchorX/size,cy=(y+h)/size,d=Math.hypot(cx-clamp(cx,r.minX,r.maxX+1),cy-clamp(cy,r.minY,r.maxY+1));
   if(d<distance){distance=d;owner=r.id;}
  }}
  let fitted=p;const r=rooms.get(owner);
  const continuous=/Continuous service shaft|Glacial shaft lining/.test(p.model?.ref||'');
  if(r&&counts.size>1&&p.labTheme===true&&!continuous){
   const left=r.minX*size,right=(r.maxX+1)*size,top=r.minY*size,bottom=(r.maxY+1)*size;
   const others=[...counts.keys()].filter(id=>id!==owner);
   const crossX=others.some(id=>(axisBetween(owner,id)&1)!==0),crossY=others.some(id=>(axisBetween(owner,id)&2)!==0);
   let nx=x,ny=y,nw=crossX?Math.min(w,right-left):w,nh=crossY?Math.min(h,bottom-top):h;
   if(crossX&&nw<w&&!crossY){nh=h*nw/w;ny=y+h-nh;}
   if(crossY&&nh<h&&!crossX){nw=w*nh/h;nx=x+(w-nw)/2;}
   if(crossX)nx=clamp(nx,left,Math.max(left,right-nw));
   if(crossY)ny=clamp(ny,top,Math.max(top,bottom-nh));
   fitted={...p,x:nx,y:ny,w:nw,h:nh};
  }
  const result={owner,placement:fitted};ownership.set(p,result);return result;
 }
 const out={world,rooms,groupAt,groupOf:find,visible,getRoomRuns,placement,axisBetween};
 cache.set(topology,out);return out;
}
export function frozenRoomForGame(game){
 if(!game?.frozenCore||game.state==='editor')return null;
 const p=buildFrozenRoomPresentation(game.world),room=game.activeRoomIndex;
 if(!p||room==null||!game.world.rooms?.[room])return null;
 const nativeId=game.doorTransition?.presentationRoom!=null?game.doorTransition.presentationRoom:room;
 const id=p.groupOf(nativeId);
 return {...p,id,nativeId};
}
export function clipFrozenRoom(ctx,room,view){
 if(!room)return false;
 // All layers, even perspective-projected Three.js and 2-D fallback effects,
 // share the masked world context. HUD is drawn afterwards, unchanged.
 ctx.fillStyle='#05080c';ctx.fillRect(view.x-100,view.y-100,view.width+200,view.height+200);
 ctx.beginPath();for(const r of room.getRoomRuns(room.id))ctx.rect(r.x,r.y,r.w,r.h);
 ctx.clip();return true;
}
// One gameplay frame advances the shutter, movement and camera on the same
// simulation clock. On damage slow-motion, an unscaled camera otherwise
// reaches the next room while the old room is still visible.
export function advanceDoorPassageFrame(game,dt,timeScale){
 const step=dt*timeScale;
 game.updateDoorTransition(step);
 game.updateEffects(step);
 game.updateRoomCameraBounds();
 if(!game.followDoorCamera(game.frozenCore?step:dt)){
  game.camera.follow(game.player,dt,game.cameraBounds);
 }
 game.minimap.update(game.player);
 game.input.flush();
}
